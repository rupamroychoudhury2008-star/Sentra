import type { LucideIcon } from "lucide-react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type StatisticsAccent = "green" | "amber" | "red" | "neutral";
export type TrendDirection = "up" | "down" | "neutral";

interface AccentConfig {
  text: string;
  iconBg: string;
}

const ACCENT_CONFIG: Record<StatisticsAccent, AccentConfig> = {
  green: { text: "text-[#39d97a]", iconBg: "bg-[#0e1a14]" },
  amber: { text: "text-[#f5a623]", iconBg: "bg-[#1a150e]" },
  red: { text: "text-[#ef4444]", iconBg: "bg-[#1a0e0e]" },
  neutral: { text: "text-[#9aa7ab]", iconBg: "bg-[#131a1e]" },
};

export interface StatisticsTrend {
  direction: TrendDirection;
  value: string;
}

export interface StatisticsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: StatisticsAccent;
  trend?: StatisticsTrend;
  footer?: string;
}

function TrendIndicator({ trend }: { trend: StatisticsTrend }) {
  const trendColor =
    trend.direction === "up"
      ? "text-[#39d97a]"
      : trend.direction === "down"
        ? "text-[#ef4444]"
        : "text-[#6b7d82]";

  const TrendIcon =
    trend.direction === "up"
      ? TrendingUp
      : trend.direction === "down"
        ? TrendingDown
        : Minus;

  return (
    <span className={`flex items-center gap-1 font-mono text-xs ${trendColor}`}>
      <TrendIcon className="h-3 w-3" />
      {trend.value}
    </span>
  );
}

export function StatisticsCard({
  label,
  value,
  icon: Icon,
  accent = "green",
  trend,
  footer,
}: StatisticsCardProps) {
  const config = ACCENT_CONFIG[accent];

  return (
    <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
          {label}
        </CardTitle>
        <div className={`flex h-7 w-7 items-center justify-center rounded-md ${config.iconBg}`}>
          <Icon className={`h-3.5 w-3.5 ${config.text}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="font-mono text-2xl font-semibold tabular-nums text-[#e6edf0]">
          {value}
        </div>
        {(trend || footer) && (
          <CardDescription className="mt-1 flex items-center gap-2 font-mono text-xs text-[#6b7d82]">
            {trend && <TrendIndicator trend={trend} />}
            {footer && <span>{footer}</span>}
          </CardDescription>
        )}
      </CardContent>
    </Card>
  );
}

export default StatisticsCard;