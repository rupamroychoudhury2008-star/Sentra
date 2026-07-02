// src/components/charts/AttackChart.tsx

import { useMemo, type ReactElement } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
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

export interface AttackChartDataPoint {
  timestamp: string;
  [attackType: string]: string | number;
}

export interface AttackChartProps {
  data: AttackChartDataPoint[];
  attackTypes: string[];
  height?: number;
  className?: string;
  title?: string;
}

const PALETTE = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

type AttackTooltipProps = TooltipProps<number, string> & {
  label?: string | number | null;
  payload?: Array<{
    dataKey?: string | number | null;
    value?: string | number | null;
    name?: string;
    color?: string;
  }>;
};

function AttackTooltip({
  active,
  payload,
  label,
}: AttackTooltipProps): ReactElement | null {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md">
      <p className="mb-1 text-xs text-muted-foreground">
        {label ? formatTimestamp(String(label)) : ""}
      </p>
      <div className="space-y-0.5">
        {payload.map((entry) => (
          <div key={entry.dataKey as string} className="flex items-center gap-2 text-xs">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-popover-foreground">
              {entry.name}: {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Displays a stacked breakdown of attack types detected over time.
 */
export function AttackChart({
  data,
  attackTypes,
  height = 300,
  className,
  title = "Attack Types Over Time",
}: AttackChartProps): ReactElement {
  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    attackTypes.forEach((type, index) => {
      map[type] = PALETTE[index % PALETTE.length];
    });
    return map;
  }, [attackTypes]);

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
              <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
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
                <Tooltip content={<AttackTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: "hsl(var(--muted-foreground))" }}
                />
                {attackTypes.map((type) => (
                  <Bar
                    key={type}
                    dataKey={type}
                    stackId="attacks"
                    fill={colorMap[type]}
                    isAnimationActive
                    animationDuration={500}
                    radius={[0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}