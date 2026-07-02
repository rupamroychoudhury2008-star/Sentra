// src/components/charts/ThreatChart.tsx

import React, { type JSX } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  type TooltipProps,
} from "recharts";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type ThreatSeverity = "low" | "medium" | "high" | "critical";

export interface ThreatDataPoint {
  severity: ThreatSeverity;
  count: number;
}

export interface ThreatChartProps {
  data: ThreatDataPoint[];
  height?: number;
  className?: string;
  title?: string;
}

const SEVERITY_COLORS: Record<ThreatSeverity, string> = {
  low: "#3b82f6",
  medium: "#eab308",
  high: "#f97316",
  critical: "#ef4444",
};

const SEVERITY_LABELS: Record<ThreatSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

function ThreatTooltip({
  active,
  payload,
}: TooltipProps<number, string> & {
  payload?: Array<{ payload?: ThreatDataPoint; value?: number }>;
}): React.ReactElement | null {
  if (!active || !payload || payload.length === 0) return null;

  const entry = payload[0];
  const severity = entry?.payload?.severity as ThreatSeverity | undefined;
  const count = entry?.value;

  if (!severity) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground">{SEVERITY_LABELS[severity]}</p>
      <p className="text-sm font-medium text-popover-foreground">
        {count} {Number(count) === 1 ? "threat" : "threats"}
      </p>
    </div>
  );
}

/**
 * Displays detected threat counts grouped by severity level.
 */
export function ThreatChart({
  data,
  height = 280,
  className,
  title = "Threats by Severity",
}: ThreatChartProps): JSX.Element {
  const total = data.reduce((acc, point) => acc + point.count, 0);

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
          <span className="text-xs text-muted-foreground">{total} total</span>
        </CardHeader>
        <CardContent>
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="severity"
                  tickFormatter={(value: ThreatSeverity) => SEVERITY_LABELS[value]}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={32}
                  allowDecimals={false}
                />
                <Tooltip content={<ThreatTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
                <Bar
                  dataKey="count"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive
                  animationDuration={500}
                >
                  {data.map((entry) => (
                    <Cell key={entry.severity} fill={SEVERITY_COLORS[entry.severity]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}