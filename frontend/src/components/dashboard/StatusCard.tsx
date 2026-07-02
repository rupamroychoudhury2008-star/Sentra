import type { LucideIcon } from "lucide-react";
import { Activity } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type SystemStatus = "online" | "offline" | "degraded" | "warning";

interface StatusConfig {
  label: string;
  dot: string;
  text: string;
  badgeBorder: string;
  badgeBg: string;
}

const STATUS_CONFIG: Record<SystemStatus, StatusConfig> = {
  online: {
    label: "Online",
    dot: "bg-[#39d97a]",
    text: "text-[#39d97a]",
    badgeBorder: "border-[#1f3a2a]",
    badgeBg: "bg-[#0e1a14]",
  },
  degraded: {
    label: "Degraded",
    dot: "bg-[#f5a623]",
    text: "text-[#f5a623]",
    badgeBorder: "border-[#3a2f1a]",
    badgeBg: "bg-[#1a150e]",
  },
  warning: {
    label: "Warning",
    dot: "bg-[#fb923c]",
    text: "text-[#fb923c]",
    badgeBorder: "border-[#3a281a]",
    badgeBg: "bg-[#1a130e]",
  },
  offline: {
    label: "Offline",
    dot: "bg-[#ef4444]",
    text: "text-[#ef4444]",
    badgeBorder: "border-[#3a1a1a]",
    badgeBg: "bg-[#1a0e0e]",
  },
};

export interface StatusCardProps {
  label: string;
  status: SystemStatus;
  description?: string;
  icon?: LucideIcon;
  lastUpdated?: string;
}

export function StatusCard({
  label,
  status,
  description,
  icon: Icon = Activity,
  lastUpdated,
}: StatusCardProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#131a1e]">
            <Icon className="h-3.5 w-3.5 text-[#9aa7ab]" />
          </div>
          <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
            {label}
          </CardTitle>
        </div>
        <Badge
          className={`rounded-md border ${config.badgeBorder} ${config.badgeBg} font-mono text-[10px] uppercase tracking-wider ${config.text}`}
        >
          <span className="mr-1.5 flex h-1.5 w-1.5">
            <span className={`inline-flex h-1.5 w-1.5 rounded-full ${config.dot}`} />
          </span>
          {config.label}
        </Badge>
      </CardHeader>
      <CardContent>
        {description && (
          <CardDescription className="font-mono text-xs text-[#6b7d82]">
            {description}
          </CardDescription>
        )}
        {lastUpdated && (
          <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#4d5a5e]">
            Last updated {lastUpdated}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default StatusCard;