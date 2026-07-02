import { useEffect, useState } from "react";
import SentraWebSocketClient from "@/api/websocket";

export interface RuntimeStatus {
  status: string;
  running: boolean;
  paused: boolean;
  uptime: number;
}

export interface RuntimeStatistics {
  frames_processed: number;
  normal_frames: number;
  attack_frames: number;
  alerts_generated: number;
  uptime_seconds: number;
  fps: number;
  average_latency_ms: number;
  max_latency_ms: number;
  last_prediction_time: number;
}

export interface Prediction {
  attack: string;
  confidence: number;
  is_attack: boolean;
  threat: string;
  severity: number;
  recommended_action: string;
  probabilities: Record<string, number>;
  missing_features: string[];
  timestamp: number;
}

export interface Alert {
  attack: string;
  confidence: number;
  is_attack: boolean;
  threat: string;
  severity: number;
  recommended_action: string;
  timestamp: number;
}

export interface Vehicle {
  speed: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  steering: number;
  fuel_level: number;
  engine_temperature: number;
}

export interface CANFrame {
  timestamp: number;
  can_id: number;
  dlc: number;
  data: number[];
  source_ecu: string;
  malicious: boolean;
  attack_type: string;
}

const ws = new SentraWebSocketClient(
  "ws://127.0.0.1:8000/ws"
);

let initialized = false;

export function useWebSocket() {
  const [runtime, setRuntime] = useState<RuntimeStatus | null>(null);

  const [statistics, setStatistics] =
    useState<RuntimeStatistics | null>(null);

  const [prediction, setPrediction] =
    useState<Prediction | null>(null);

  const [alert, setAlert] =
    useState<Alert | null>(null);

  const [vehicle, setVehicle] =
    useState<Vehicle | null>(null);

  const [frame, setFrame] =
    useState<CANFrame | null>(null);

  const [connected, setConnected] =
    useState(false);

  useEffect(() => {

    if (!initialized) {
      ws.connect();
      initialized = true;
    }

    const offStatus = ws.onStatusChange((status) => {
      setConnected(status === "open");
    });

    const offRuntime = ws.on(
      "runtime",
      (data) => setRuntime(data as RuntimeStatus)
    );

    const offStatistics = ws.on(
      "statistics",
      (data) => setStatistics(data as RuntimeStatistics)
    );

    const offPrediction = ws.on(
      "prediction",
      (data) => setPrediction(data as Prediction)
    );

    const offAlert = ws.on(
      "alert",
      (data) => setAlert(data as Alert)
    );

    const offVehicle = ws.on(
      "vehicle",
      (data) => setVehicle(data as Vehicle)
    );

    const offFrame = ws.on(
      "frame",
      (data) => setFrame(data as CANFrame)
    );

    return () => {

      offRuntime();

      offStatistics();

      offPrediction();

      offAlert();

      offVehicle();

      offFrame();

      offStatus();

      // DO NOT disconnect the singleton websocket here.
      // Keep it alive while the application is running.
    };

  }, []);

  return {
    runtime,
    statistics,
    prediction,
    alert,
    vehicle,
    frame,
    connected,
  };
}