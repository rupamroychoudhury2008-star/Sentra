// src/components/charts/TimelineChart.tsx

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { JSX } from "react/jsx-runtime";

export type TimelineSeverity = "low" | "medium" | "high" | "critical";

export interface TimelineEvent {
  timestamp: string;
  value: number;
  severity?: TimelineSeverity;
}

export interface TimelineChartProps {
  data: TimelineEvent[];
  height?: number;
  className?: string;
  title?: string;
  /** Label for the value axis, e.g. "events" or "detections". */
  unitLabel?: string;
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

type TimelineTooltipProps = TooltipProps<number, string> & {
  payload?: Array<{ value?: number }>;
  label?: string | number;
  unitLabel?: string;
};

function TimelineTooltip({
  active,
  payload,
  label,
  unitLabel = "events",
}: TimelineTooltipProps): JSX.Element | null {
  if (!active || !payload || payload.length === 0) return null;

  const value = payload[0]?.value;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground">
        {label ? formatTimestamp(String(label)) : ""}
      </p>
      <p className="text-sm font-medium text-popover-foreground">
        {value} {unitLabel}
      </p>
    </div>
  );
}

/**
 * Displays a smoothed area timeline of event volume over time.
 */
export function TimelineChart({
  data,
  height = 260,
  className,
  title = "Event Timeline",
  unitLabel = "events",
}: TimelineChartProps): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={className}
    >
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-card-foreground">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="timelineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  width={32}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<TimelineTooltip unitLabel={unitLabel} />}
                  cursor={{ stroke: "hsl(var(--border))" }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#timelineFill)"
                  isAnimationActive
                  animationDuration={700}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}