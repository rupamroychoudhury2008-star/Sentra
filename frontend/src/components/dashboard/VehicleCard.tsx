import { Car, MapPin, ShieldAlert, Wifi, WifiOff } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type VehicleConnectionStatus = "online" | "offline";

export interface VehicleCardProps {
  vehicleId: string;
  model?: string;
  status: VehicleConnectionStatus;
  activeThreats: number;
  lastSeen: string;
  location?: string;
}

export function VehicleCard({
  vehicleId,
  model,
  status,
  activeThreats,
  lastSeen,
  location,
}: VehicleCardProps) {
  const isOnline = status === "online";
  const hasThreats = activeThreats > 0;

  return (
    <Card className="border-[#1f2a2e] bg-[#0d1316] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#131a1e]">
            <Car className="h-4 w-4 text-[#9aa7ab]" />
          </div>
          <div>
            <CardTitle className="font-mono text-sm font-medium text-[#e6edf0]">
              {vehicleId}
            </CardTitle>
            {model && (
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#6b7d82]">
                {model}
              </p>
            )}
          </div>
        </div>
        <Badge
          className={`rounded-md border font-mono text-[10px] uppercase tracking-wider ${
            isOnline
              ? "border-[#1f3a2a] bg-[#0e1a14] text-[#39d97a]"
              : "border-[#3a1a1a] bg-[#1a0e0e] text-[#ef4444]"
          }`}
        >
          {isOnline ? (
            <Wifi className="mr-1 h-3 w-3" />
          ) : (
            <WifiOff className="mr-1 h-3 w-3" />
          )}
          {isOnline ? "Online" : "Offline"}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between border-t border-[#1f2a2e] pt-3">
          <div className="flex items-center gap-1.5">
            <ShieldAlert
              className={`h-3.5 w-3.5 ${hasThreats ? "text-[#ef4444]" : "text-[#6b7d82]"}`}
            />
            <span
              className={`font-mono text-xs ${hasThreats ? "text-[#ef4444]" : "text-[#6b7d82]"}`}
            >
              {activeThreats} active {activeThreats === 1 ? "threat" : "threats"}
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#6b7d82]">
            {lastSeen}
          </span>
        </div>
        {location && (
          <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-[#6b7d82]">
            <MapPin className="h-3 w-3" />
            {location}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default VehicleCard;