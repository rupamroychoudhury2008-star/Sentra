// src/components/charts/FPSChart.tsx

import { useMemo, type ReactElement } from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface FPSDataPoint {
  timestamp: string;
  fps: number;
}

export interface FPSChartProps {
  data: FPSDataPoint[];
  targetFps?: number;
  height?: number;
  className?: string;
  title?: string;
}

interface FPSTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string | number;
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function FPSTooltip({
  active,
  payload,
  label,
}: FPSTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const value = payload[0]?.value;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground">
        {label ? formatTimestamp(String(label)) : ""}
      </p>
      <p className="text-sm font-medium text-popover-foreground">
        {typeof value === "number" ? value.toFixed(1) : value} FPS
      </p>
    </div>
  );
}

/**
 * Displays processing throughput (frames/packets per second) over time.
 */
export function FPSChart({
  data,
  targetFps,
  height = 280,
  className,
  title = "Processing Throughput",
}: FPSChartProps): ReactElement {
  const averageFps = useMemo(() => {
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, point) => acc + point.fps, 0);
    return sum / data.length;
  }, [data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={className}
    >
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-card-foreground">
            {title}
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            avg {averageFps.toFixed(1)} fps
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
                <Tooltip content={<FPSTooltip />} cursor={{ stroke: "hsl(var(--border))" }} />
                {typeof targetFps === "number" && (
                  <ReferenceLine
                    y={targetFps}
                    stroke="hsl(var(--chart-2))"
                    strokeDasharray="4 4"
                    label={{
                      value: "target",
                      position: "right",
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 10,
                    }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="fps"
                  stroke="hsl(var(--chart-1))"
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
    </motion.div>
  );
}