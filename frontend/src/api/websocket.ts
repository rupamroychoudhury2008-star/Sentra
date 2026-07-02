// src/api/websocket.ts

/**
 * Generic, dependency-free WebSocket client for Sentra.
 *
 * Generic over an event map (`TEventMap`) rather than hardcoding
 * Sentra-specific message types, since payload shapes depend on the
 * FastAPI WebSocket contract. Define your event map once the backend
 * schema is finalized, e.g.:
 *
 *   interface SentraEventMap {
 *     prediction: { canId: string; isAttack: boolean; confidence: number };
 *     threat: { id: string; severity: "low" | "medium" | "high" | "critical" };
 *     alert: { id: string; message: string };
 *   }
 *
 *   const client = new SentraWebSocketClient<SentraEventMap>(
 *     "wss://your-host/ws"
 *   );
 *
 * Inbound and outbound frames are JSON text frames shaped as:
 *   { type: string; payload: unknown; timestamp: string }
 */

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "open"
  | "reconnecting"
  | "closed"
  | "error";

export interface WebSocketClientOptions {
  protocols?: string | string[];
  reconnect?: boolean;
  reconnectIntervalMs?: number;
  maxReconnectIntervalMs?: number;
  maxReconnectAttempts?: number;
  heartbeatIntervalMs?: number;
  heartbeatTimeoutMs?: number;
  heartbeatMessageType?: string;
}

interface ResolvedWebSocketClientOptions {
  protocols?: string | string[];
  reconnect: boolean;
  reconnectIntervalMs: number;
  maxReconnectIntervalMs: number;
  maxReconnectAttempts: number;
  heartbeatIntervalMs: number;
  heartbeatTimeoutMs: number;
  heartbeatMessageType: string;
}

const DEFAULT_OPTIONS: Omit<ResolvedWebSocketClientOptions, "protocols"> = {
  reconnect: true,
  reconnectIntervalMs: 2000,
  maxReconnectIntervalMs: 30000,
  maxReconnectAttempts: Infinity,
  heartbeatIntervalMs: 15000,
  heartbeatTimeoutMs: 5000,
  heartbeatMessageType: "ping",
};

type EventCallback<TPayload> = (payload: TPayload) => void;
type StatusCallback = (status: ConnectionStatus) => void;
type ErrorCallback = (error: Event | Error) => void;

interface InboundMessage<
  TType extends string = string,
  TPayload = unknown
> {
  type: TType;
  payload?: TPayload;
  timestamp?: number;
  [key: string]: unknown;
}

function isInboundMessage(value: unknown): value is InboundMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof (value as { type: unknown }).type === "string"
  );
}

export class SentraWebSocketClient<
  TEventMap extends Record<string, unknown> = Record<string, unknown>,
> {
  private readonly url: string;
  private readonly options: ResolvedWebSocketClientOptions;
  private socket: WebSocket | null = null;
  private status: ConnectionStatus = "idle";
  private reconnectAttempts = 0;
  private manuallyClosed = false;

  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private heartbeatTimeoutTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly messageListeners = new Map<
    keyof TEventMap,
    Set<EventCallback<TEventMap[keyof TEventMap]>>
  >();
  private readonly statusListeners = new Set<StatusCallback>();
  private readonly errorListeners = new Set<ErrorCallback>();

  public constructor(url: string, options: WebSocketClientOptions = {}) {
    this.url = url;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  public connect(): void {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.manuallyClosed = false;
    this.setStatus(this.reconnectAttempts > 0 ? "reconnecting" : "connecting");

    const socket = this.options.protocols
      ? new WebSocket(this.url, this.options.protocols)
      : new WebSocket(this.url);

    this.socket = socket;

    socket.onopen = (): void => {
      this.reconnectAttempts = 0;
      this.setStatus("open");
      this.startHeartbeat();
    };

    socket.onmessage = (event: MessageEvent<string>): void => {
      this.resetHeartbeatTimeout();
      this.handleIncomingMessage(event.data);
    };

    socket.onerror = (event: Event): void => {
      this.setStatus("error");
      this.emitError(event);
    };

    socket.onclose = (): void => {
      this.stopHeartbeat();
      this.socket = null;

      if (this.manuallyClosed) {
        this.setStatus("closed");
        return;
      }

      if (this.options.reconnect) {
        this.scheduleReconnect();
      } else {
        this.setStatus("closed");
      }
    };
  }

  public disconnect(): void {
    this.manuallyClosed = true;
    this.clearReconnectTimer();
    this.stopHeartbeat();
    this.socket?.close();
  }

  public destroy(): void {
    this.disconnect();
    this.messageListeners.clear();
    this.statusListeners.clear();
    this.errorListeners.clear();
  }

  public send<TType extends keyof TEventMap & string>(
    type: TType,
    payload: TEventMap[TType],
  ): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return;
    }

    const message: InboundMessage<TType, TEventMap[TType]> = {
      type,
      payload,
    };

    this.socket.send(JSON.stringify(message));
  }

  public on<TType extends keyof TEventMap & string>(
    type: TType,
    callback: EventCallback<TEventMap[TType]>,
  ): () => void {
    const listeners =
      this.messageListeners.get(type) ??
      new Set<EventCallback<TEventMap[keyof TEventMap]>>();

    listeners.add(callback as EventCallback<TEventMap[keyof TEventMap]>);
    this.messageListeners.set(type, listeners);

    return () => this.off(type, callback);
  }

  public off<TType extends keyof TEventMap & string>(
    type: TType,
    callback: EventCallback<TEventMap[TType]>,
  ): void {
    const listeners = this.messageListeners.get(type);
    listeners?.delete(callback as EventCallback<TEventMap[keyof TEventMap]>);
  }

  public onStatusChange(callback: StatusCallback): () => void {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  public onError(callback: ErrorCallback): () => void {
    this.errorListeners.add(callback);
    return () => this.errorListeners.delete(callback);
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  private setStatus(status: ConnectionStatus): void {
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  private emitError(error: Event | Error): void {
    this.errorListeners.forEach((listener) => listener(error));
  }

  private handleIncomingMessage(raw: string): void {
    let parsed: unknown;

    try {
      parsed = JSON.parse(raw);
    } catch {
      this.emitError(
        new Error(`Received malformed WebSocket message: ${raw}`),
      );
      return;
    }

    if (!isInboundMessage(parsed)) {
      this.emitError(
        new Error("Received WebSocket message without a valid 'type' field"),
      );
      return;
    }

    const { type, ...payload } = parsed as InboundMessage;
    const listeners = this.messageListeners.get(
      type as keyof TEventMap,
    );
    listeners?.forEach((listener) =>
      listener(payload as TEventMap[keyof TEventMap]),
    );
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      this.setStatus("closed");
      return;
    }

    this.setStatus("reconnecting");
    this.reconnectAttempts += 1;

    const backoff = Math.min(
      this.options.reconnectIntervalMs * 2 ** (this.reconnectAttempts - 1),
      this.options.maxReconnectIntervalMs,
    );

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, backoff);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();

    this.heartbeatTimer = setInterval(() => {
      if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
        return;
      }

      this.socket.send(
        JSON.stringify({
          type: this.options.heartbeatMessageType,
          payload: null,
          timestamp: new Date().toISOString(),
        }),
      );

      this.heartbeatTimeoutTimer = setTimeout(() => {
        this.socket?.close();
      }, this.options.heartbeatTimeoutMs);
    }, this.options.heartbeatIntervalMs);
  }

  private resetHeartbeatTimeout(): void {
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer);
      this.heartbeatTimeoutTimer = null;
    }
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    this.resetHeartbeatTimeout();
  }
}

export default SentraWebSocketClient;