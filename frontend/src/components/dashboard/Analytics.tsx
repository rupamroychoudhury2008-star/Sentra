// src/components/dashboard/Analytics.tsx

import { useMemo, type JSX } from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import { motion } from "framer-motion";
import { Activity, Shield, Gauge, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { FPSChart, type FPSDataPoint } from "@/components/charts/FPSChart";
import { ThreatChart, type ThreatDataPoint } from "@/components/charts/ThreatChart";
import { AttackChart, type AttackChartDataPoint } from "@/components/charts/AttackChart";
import { TimelineChart, type TimelineEvent } from "@/components/charts/TimelineChart";

export interface InferenceTimeDataPoint {
  timestamp: string;
  inferenceMs: number;
}

export interface AnalyticsStats {
  totalFramesProcessed: number;
  totalThreatsDetected: number;
  averageInferenceMs: number;
  detectionAccuracyPercent: number;
}

export interface AnalyticsProps {
  stats: AnalyticsStats;
  fpsData: FPSDataPoint[];
  threatData: ThreatDataPoint[];
  attackData: AttackChartDataPoint[];
  attackTypes: string[];
  timelineData: TimelineEvent[];
  inferenceData: InferenceTimeDataPoint[];
  targetFps?: number;
  className?: string;
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

interface InferenceTooltipProps extends TooltipProps<number, string> {
  payload?: Array<{ value?: number | string }>;
  label?: string | number;
}

function InferenceTooltip({
  active,
  payload,
  label,
}: InferenceTooltipProps): JSX.Element | null {
  if (!active || !payload || payload.length === 0) return null;

  const value = payload[0]?.value;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground">
        {label ? formatTimestamp(String(label)) : ""}
      </p>
      <p className="text-sm font-medium text-popover-foreground">
        {typeof value === "number" ? value.toFixed(2) : value} ms
      </p>
    </div>
  );
}

interface InferenceTimeChartProps {
  data: InferenceTimeDataPoint[];
  height?: number;
}

function InferenceTimeChart({
  data,
  height = 260,
}: InferenceTimeChartProps): JSX.Element {
  const averageMs = useMemo(() => {
    if (data.length === 0) return 0;
    return data.reduce((acc, point) => acc + point.inferenceMs, 0) / data.length;
  }, [data]);

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-card-foreground">
          Inference Latency
        </CardTitle>
        <span className="text-xs text-muted-foreground">
          avg {averageMs.toFixed(2)} ms
        </span>
      </CardHeader>
      <CardContent>
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                vertical={false}
              />
              <XAxis
                dataKey="timestamp"
                tickFormatter={formatTimestamp}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
                minTickGap={32}
              />
              <YAxis
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip content={<InferenceTooltip />} cursor={{ stroke: "hsl(var(--border))" }} />
              <Line
                type="monotone"
                dataKey="inferenceMs"
                stroke="hsl(var(--chart-5))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive
                animationDuration={600}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
}

function StatCard({ label, value, icon, accent }: StatCardProps): JSX.Element {
  return (
    <Card className="border-border bg-card">
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
          <span className="text-2xl font-semibold tabular-nums text-foreground">
            {value}
          </span>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            accent
          )}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact" }).format(value);
}

/**
 * Top-level analytics dashboard combining summary statistics with
 * runtime, threat, attack, and inference-latency visualizations.
 *
 * This component is purely presentational — wire it to live data via
 * `useRuntime` / `useWebSocket` at the call site.
 */
export function Analytics({
  stats,
  fpsData,
  threatData,
  attackData,
  attackTypes,
  timelineData,
  inferenceData,
  targetFps,
  className,
}: AnalyticsProps): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Frames Processed"
          value={formatCompactNumber(stats.totalFramesProcessed)}
          icon={<Activity className="h-5 w-5 text-blue-400" />}
          accent="bg-blue-500/10"
        />
        <StatCard
          label="Threats Detected"
          value={formatCompactNumber(stats.totalThreatsDetected)}
          icon={<Shield className="h-5 w-5 text-red-400" />}
          accent="bg-red-500/10"
        />
        <StatCard
          label="Avg Inference"
          value={`${stats.averageInferenceMs.toFixed(2)} ms`}
          icon={<Gauge className="h-5 w-5 text-amber-400" />}
          accent="bg-amber-500/10"
        />
        <StatCard
          label="Detection Accuracy"
          value={`${stats.detectionAccuracyPercent.toFixed(1)}%`}
          icon={<TrendingUp className="h-5 w-5 text-emerald-400" />}
          accent="bg-emerald-500/10"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FPSChart data={fpsData} targetFps={targetFps} />
        <InferenceTimeChart data={inferenceData} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ThreatChart data={threatData} />
        <AttackChart data={attackData} attackTypes={attackTypes} />
      </div>

      <TimelineChart data={timelineData} unitLabel="threats" title="Threat Detection Timeline" />
    </motion.div>
  );
}