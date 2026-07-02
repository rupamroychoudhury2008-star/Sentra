import type { LucideIcon } from "lucide-react";
import { useRuntime } from "@/hooks/useRuntime";
import { useModel } from "@/hooks/useModel";
import {
  Activity,
  ArrowUpRight,
  Gauge,
  ShieldAlert,
  Siren,
  Power,
  Timer,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type ThreatLevel = "low" | "medium" | "high" | "critical";

interface ThreatLevelConfig {
  label: string;
  dot: string;
  text: string;
  border: string;
}

const THREAT_LEVEL_CONFIG: Record<ThreatLevel, ThreatLevelConfig> = {
  low: {
    label: "Low",
    dot: "bg-[#39d97a]",
    text: "text-[#39d97a]",
    border: "border-[#1f3a2a]",
  },
  medium: {
    label: "Medium",
    dot: "bg-[#f5a623]",
    text: "text-[#f5a623]",
    border: "border-[#3a2f1a]",
  },
  high: {
    label: "High",
    dot: "bg-[#fb923c]",
    text: "text-[#fb923c]",
    border: "border-[#3a281a]",
  },
  critical: {
    label: "Critical",
    dot: "bg-[#ef4444]",
    text: "text-[#ef4444]",
    border: "border-[#3a1a1a]",
  },
};

// ---- Backend shape (matches GET /runtime/health) ----
// NOTE: If useRuntime.ts already exports these types, delete these
// local interfaces and import the real ones instead — that is the
// correct long-term fix. These are defined here only so the file
// compiles independently of the hook's current (mismatched) types.

interface RuntimeStatus {
  status: string;
  running: boolean;
  paused: boolean;
  uptime: number;
}

interface RuntimeStatistics {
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

interface RuntimePrediction {
  attack: string;
  confidence: number;
  severity: string;
  threat: string;
  recommended_action: string;
  is_attack: boolean;
}

interface RuntimeAlert {
  attack: string;
  confidence: number;
  severity: number;
  threat: string;
  recommended_action: string;
  timestamp: number;
  message: string;
}

interface MetricCardShellProps {
  title: string;
  icon: LucideIcon;
  accentText: string;
  children: React.ReactNode;
}

function MetricCardShell({
  title,
  icon: Icon,
  accentText,
  children,
}: MetricCardShellProps) {
  return (
    <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${accentText}`} />
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function formatUptime(seconds: number): string {
  if (!seconds || seconds <= 0) return "0s";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function Dashboard() {
  const {
    runtime,
    statistics,
    prediction,
    alert,
    loading,
    error,
  } = useRuntime();

  const model = useModel();

  if (loading || model.isLoading || !runtime || !statistics) {
    return <div>Loading...</div>;
  }

  if (error || model.isError) {
    return <div>Backend Connection Failed</div>;
  }

  const status: RuntimeStatus = runtime;
  const stats: RuntimeStatistics = statistics;

  const latestPrediction = prediction as RuntimePrediction | null;
  const latestAlert = alert as RuntimeAlert | null;

  const framesProcessed = stats.frames_processed;
  const activeAlerts = stats.alerts_generated;
  const modelAccuracy: number | null = null; // Backend does not currently provide this
  const threatLevel: ThreatLevel =
    stats.attack_frames === 0
      ? "low"
      : stats.attack_frames < 10
      ? "medium"
      : stats.attack_frames < 50
      ? "high"
      : "critical";

  const threatConfig = THREAT_LEVEL_CONFIG[threatLevel];
  const hasAlerts = activeAlerts > 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-mono text-lg font-semibold tracking-wide text-[#e6edf0]">
          Overview
        </h2>
        <p className="mt-1 font-mono text-xs text-[#6b7d82]">
          Real-time CAN bus intrusion detection summary
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCardShell
          title="Frames Processed"
          icon={Activity}
          accentText="text-[#39d97a]"
        >
          <div className="font-mono text-2xl font-semibold tabular-nums text-[#e6edf0]">
            {framesProcessed.toLocaleString()}
          </div>
          <CardDescription className="mt-1 flex items-center gap-1 font-mono text-xs text-[#6b7d82]">
            <ArrowUpRight className="h-3 w-3 text-[#39d97a]" />
            <span className="text-[#39d97a]">
              {stats.fps.toFixed(2)} fps
            </span>
            FPS
          </CardDescription>
        </MetricCardShell>

        <MetricCardShell
          title="Threat Level"
          icon={ShieldAlert}
          accentText={threatConfig.text}
        >
          <div className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2 shrink-0`}>
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full ${threatConfig.dot} opacity-75`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${threatConfig.dot}`}
              />
            </span>
            <span
              className={`font-mono text-2xl font-semibold ${threatConfig.text}`}
            >
              {threatConfig.label}
            </span>
          </div>
          <CardDescription className="mt-2 font-mono text-xs text-[#6b7d82]">
            Aggregated across all monitored interfaces
          </CardDescription>
        </MetricCardShell>

        <MetricCardShell
          title="Alerts"
          icon={Siren}
          accentText={hasAlerts ? "text-[#f5a623]" : "text-[#6b7d82]"}
        >
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#e6edf0]">
              {activeAlerts}
            </span>
            <span className="font-mono text-xs text-[#6b7d82]">active</span>
          </div>
          <div className="mt-2">
            {stats.attack_frames > 0 ? (
              <Badge className="rounded-md border border-[#3a1a1a] bg-[#1a0e0e] font-mono text-[10px] uppercase tracking-wider text-[#ef4444]">
                {stats.attack_frames} attacks
              </Badge>
            ) : (
              <Badge className="rounded-md border border-[#1f3a2a] bg-[#0e1a14] font-mono text-[10px] uppercase tracking-wider text-[#39d97a]">
                No critical alerts
              </Badge>
            )}
          </div>
        </MetricCardShell>

        <MetricCardShell
          title="Model Accuracy"
          icon={Gauge}
          accentText="text-[#39d97a]"
        >
          <div className="font-mono text-2xl font-semibold tabular-nums text-[#e6edf0]">
            {modelAccuracy !== null ? `${(modelAccuracy as number).toFixed(1)}%` : "N/A"}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#131a1e]">
            <div
              className="h-full rounded-full bg-[#39d97a]"
              style={{
                width: `${
                  modelAccuracy !== null
                    ? Math.min(Math.max(modelAccuracy, 0), 100)
                    : 0
                }%`,
              }}
            />
          </div>
          <CardDescription className="mt-2 font-mono text-xs text-[#6b7d82]">
            Random Forest · validation set
          </CardDescription>
        </MetricCardShell>

        <MetricCardShell
          title="Latency"
          icon={Timer}
          accentText="text-[#39d97a]"
        >
          <div className="font-mono text-2xl font-semibold tabular-nums text-[#e6edf0]">
            {stats.average_latency_ms.toFixed(2)} ms
          </div>
          <CardDescription className="mt-1 font-mono text-xs text-[#6b7d82]">
            max {stats.max_latency_ms.toFixed(2)} ms
          </CardDescription>
        </MetricCardShell>

        <MetricCardShell
          title="Runtime"
          icon={Power}
          accentText={status.running ? "text-[#39d97a]" : "text-[#6b7d82]"}
        >
          <div className="font-mono text-2xl font-semibold text-[#e6edf0]">
            {status.status}
          </div>
          <CardDescription className="mt-1 flex items-center gap-2 font-mono text-xs text-[#6b7d82]">
            <span>{status.running ? "running" : "stopped"}</span>
            <span>·</span>
            <span>{status.paused ? "paused" : status.running ? "active" : "stopped"}</span>
            <span>·</span>
            <span>{formatUptime(status.uptime)}</span>
          </CardDescription>
        </MetricCardShell>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
              Prediction
            </CardTitle>
            <ShieldAlert className="h-4 w-4 text-[#39d97a]" />
          </CardHeader>
          <CardContent>
            {latestPrediction ? (
              <div className="flex flex-col gap-2 font-mono text-sm text-[#e6edf0]">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">Attack</span>
                  <span>{latestPrediction.attack}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">Confidence</span>
                  <span>{(latestPrediction.confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">Severity</span>
                  <span>{latestPrediction.severity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">
                    Recommended Action
                  </span>
                  <span>{latestPrediction.recommended_action}</span>
                </div>
              </div>
            ) : (
              <div className="font-mono text-xs text-[#6b7d82]">
                No prediction available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
              Alert
            </CardTitle>
            <Siren className="h-4 w-4 text-[#f5a623]" />
          </CardHeader>
          <CardContent>
            {latestAlert ? (
              <div className="flex flex-col gap-2 font-mono text-sm text-[#e6edf0]">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">Severity</span>
                  <span>{latestAlert.severity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6b7d82]">Timestamp</span>
                  <span>{latestAlert.timestamp}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-[#6b7d82]">Message</span>
                  <span>{latestAlert.message}</span>
                </div>
              </div>
            ) : (
              <div className="font-mono text-xs text-[#6b7d82]">
                No active alerts
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;