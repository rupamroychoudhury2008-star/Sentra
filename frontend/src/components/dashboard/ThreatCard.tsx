import { Hash, Clock, ShieldAlert } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type ThreatSeverity = "low" | "medium" | "high" | "critical";
export type ThreatStatus = "active" | "investigating" | "resolved";

interface SeverityConfig {
  label: string;
  text: string;
  border: string;
  bg: string;
  accentBorder: string;
}

const SEVERITY_CONFIG: Record<ThreatSeverity, SeverityConfig> = {
  low: {
    label: "Low",
    text: "text-[#39d97a]",
    border: "border-[#1f3a2a]",
    bg: "bg-[#0e1a14]",
    accentBorder: "border-l-[#39d97a]",
  },
  medium: {
    label: "Medium",
    text: "text-[#f5a623]",
    border: "border-[#3a2f1a]",
    bg: "bg-[#1a150e]",
    accentBorder: "border-l-[#f5a623]",
  },
  high: {
    label: "High",
    text: "text-[#fb923c]",
    border: "border-[#3a281a]",
    bg: "bg-[#1a130e]",
    accentBorder: "border-l-[#fb923c]",
  },
  critical: {
    label: "Critical",
    text: "text-[#ef4444]",
    border: "border-[#3a1a1a]",
    bg: "bg-[#1a0e0e]",
    accentBorder: "border-l-[#ef4444]",
  },
};

const STATUS_LABEL: Record<ThreatStatus, string> = {
  active: "Active",
  investigating: "Investigating",
  resolved: "Resolved",
};

export interface ThreatCardProps {
  title: string;
  severity: ThreatSeverity;
  status: ThreatStatus;
  timestamp: string;
  sourceCanId?: string;
  description?: string;
}

export function ThreatCard({
  title,
  severity,
  status,
  timestamp,
  sourceCanId,
  description,
}: ThreatCardProps) {
  const config = SEVERITY_CONFIG[severity];

  return (
    <Card
      className={`border-[#1f2a2e] border-l-2 ${config.accentBorder} bg-[#0d1316] shadow-none`}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-start gap-2">
          <ShieldAlert className={`mt-0.5 h-4 w-4 shrink-0 ${config.text}`} />
          <div>
            <CardTitle className="font-mono text-sm font-medium text-[#e6edf0]">
              {title}
            </CardTitle>
            {description && (
              <CardDescription className="mt-1 font-mono text-xs text-[#6b7d82]">
                {description}
              </CardDescription>
            )}
          </div>
        </div>
        <Badge
          className={`shrink-0 rounded-md border ${config.border} ${config.bg} font-mono text-[10px] uppercase tracking-wider ${config.text}`}
        >
          {config.label}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f2a2e] pt-3">
          <div className="flex items-center gap-3 font-mono text-[10px] text-[#6b7d82]">
            {sourceCanId && (
              <span className="flex items-center gap-1">
                <Hash className="h-3 w-3" />
                {sourceCanId}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timestamp}
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#9aa7ab]">
            {STATUS_LABEL[status]}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default ThreatCard;