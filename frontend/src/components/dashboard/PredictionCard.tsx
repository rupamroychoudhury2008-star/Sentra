import { Hash, Timer, Brain } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface PredictionCardProps {
  predictedClass: string;
  confidence: number;
  isAttack: boolean;
  canId?: string;
  latencyMs?: number;
  timestamp?: string;
}

export function PredictionCard({
  predictedClass,
  confidence,
  isAttack,
  canId,
  latencyMs,
  timestamp,
}: PredictionCardProps) {
  const clampedConfidence = Math.min(Math.max(confidence, 0), 100);
  const accentText = isAttack ? "text-[#ef4444]" : "text-[#39d97a]";
  const accentBar = isAttack ? "bg-[#ef4444]" : "bg-[#39d97a]";
  const badgeBorder = isAttack ? "border-[#3a1a1a]" : "border-[#1f3a2a]";
  const badgeBg = isAttack ? "bg-[#1a0e0e]" : "bg-[#0e1a14]";

  return (
    <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#131a1e]">
            <Brain className="h-3.5 w-3.5 text-[#9aa7ab]" />
          </div>
          <CardTitle className="font-mono text-xs font-medium uppercase tracking-wider text-[#6b7d82]">
            Prediction
          </CardTitle>
        </div>
        <Badge
          className={`rounded-md border ${badgeBorder} ${badgeBg} font-mono text-[10px] uppercase tracking-wider ${accentText}`}
        >
          {isAttack ? "Attack" : "Normal"}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className={`font-mono text-xl font-semibold ${accentText}`}>
          {predictedClass}
        </div>

        <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#6b7d82]">
          <span>Confidence</span>
          <span className="tabular-nums text-[#e6edf0]">
            {clampedConfidence.toFixed(1)}%
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#131a1e]">
          <div
            className={`h-full rounded-full ${accentBar}`}
            style={{ width: `${clampedConfidence}%` }}
          />
        </div>

        {(canId || latencyMs !== undefined || timestamp) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#1f2a2e] pt-3 font-mono text-[10px] text-[#6b7d82]">
            {canId && (
              <span className="flex items-center gap-1">
                <Hash className="h-3 w-3" />
                {canId}
              </span>
            )}
            {latencyMs !== undefined && (
              <span className="flex items-center gap-1">
                <Timer className="h-3 w-3" />
                {latencyMs.toFixed(1)}ms
              </span>
            )}
            {timestamp && <span>{timestamp}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default PredictionCard;