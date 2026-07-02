import { useQuery } from "@tanstack/react-query";
import { runtimeApi } from "@/api/runtime";
import { useWebSocket } from "./useWebSocket";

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

export interface RuntimePrediction {
  attack: string;
  confidence: number;
  is_attack: boolean;
  threat: string;
  severity: number;
  recommended_action: string;
  probabilities: Record<string, number>;
  timestamp: number;
}

export interface RuntimeAlert {
  attack: string;
  confidence: number;
  is_attack: boolean;
  threat: string;
  severity: number;
  recommended_action: string;
  timestamp: number;
}

export interface VehicleState {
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

export interface RuntimeHealth {
  status: RuntimeStatus;
  statistics: RuntimeStatistics;
  prediction: RuntimePrediction | null;
  alert: RuntimeAlert | null;
}

async function fetchRuntime(): Promise<RuntimeHealth> {
  return (await runtimeApi.health()) as RuntimeHealth;
}

export function useRuntime() {
  const ws = useWebSocket();

  const query = useQuery({
    queryKey: ["runtime"],
    queryFn: fetchRuntime,
    staleTime: Infinity,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    runtime:
      ws.runtime ??
      query.data?.status ??
      null,

    statistics:
      ws.statistics ??
      query.data?.statistics ??
      null,

    prediction:
      ws.prediction ??
      query.data?.prediction ??
      null,

    alert:
      ws.alert ??
      query.data?.alert ??
      null,

    vehicle:
      ws.vehicle ??
      null,

    frame:
      ws.frame ??
      null,

    connected: ws.connected,

    loading: query.isLoading,

    error: query.error,

    refetch: query.refetch,
  };
}