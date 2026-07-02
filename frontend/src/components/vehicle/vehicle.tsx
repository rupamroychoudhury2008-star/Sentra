// src/components/vehicle/Vehicle.tsx

import { useMemo, type ReactElement } from "react";
import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface VehicleTelemetry {
  speedKph: number;
  rpm: number;
  throttlePercent: number;
  brakePercent: number;
  fuelPercent: number;
  coolantTempC: number;
  gear: string;
  steeringAngleDeg: number;
}

export interface VehicleProps {
  telemetry: VehicleTelemetry;
  className?: string;
  maxSpeedKph?: number;
  maxRpm?: number;
  maxTempC?: number;
}

interface GaugeCardProps {
  title: string;
  value: number;
  max: number;
  unit: string;
  color: string;
  warningThreshold?: number;
  dangerThreshold?: number;
  precision?: number;
}

function getGaugeColor(
  value: number,
  warningThreshold: number | undefined,
  dangerThreshold: number | undefined,
  defaultColor: string
): string {
  if (dangerThreshold !== undefined && value >= dangerThreshold) {
    return "#ef4444";
  }
  if (warningThreshold !== undefined && value >= warningThreshold) {
    return "#eab308";
  }
  return defaultColor;
}

function GaugeCard({
  title,
  value,
  max,
  unit,
  color,
  warningThreshold,
  dangerThreshold,
  precision = 0,
}: GaugeCardProps): ReactElement {
  const clampedValue = Math.min(Math.max(value, 0), max);
  const resolvedColor = getGaugeColor(
    value,
    warningThreshold,
    dangerThreshold,
    color
  );

  const chartData = useMemo(
    () => [{ name: title, value: clampedValue, fill: resolvedColor }],
    [title, clampedValue, resolvedColor]
  );

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-1">
        <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center pt-0">
        <div className="relative h-32 w-32">
          <RadialBarChart
            width={128}
            height={128}
            cx={64}
            cy={64}
            innerRadius={48}
            outerRadius={62}
            barSize={10}
            data={chartData}
            startAngle={225}
            endAngle={-45}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, max]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background={{ fill: "hsl(var(--muted))" }}
              dataKey="value"
              cornerRadius={6}
              isAnimationActive
              animationDuration={500}
            />
          </RadialBarChart>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-semibold tabular-nums text-foreground">
              {value.toFixed(precision)}
            </span>
            <span className="text-[10px] text-muted-foreground">{unit}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface PedalBarProps {
  label: string;
  value: number;
  color: string;
}

function PedalBar({ label, value, color }: PedalBarProps): ReactElement {
  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <span className="tabular-nums text-foreground">
          {clamped.toFixed(0)}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function SteeringIndicator({ angleDeg }: { angleDeg: number }): ReactElement {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-border">
        <motion.div
          className="absolute h-[2px] w-12 rounded-full bg-foreground/70"
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ rotate: angleDeg }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        />
        <div className="h-2 w-2 rounded-full bg-foreground/70" />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">
        {angleDeg > 0 ? "+" : ""}
        {angleDeg.toFixed(0)}°
      </span>
    </div>
  );
}

/**
 * Displays live vehicle telemetry — speed, RPM, throttle, brake, fuel,
 * coolant temperature, gear, and steering angle — as a responsive
 * dashboard of cards and gauges.
 */
export function Vehicle({
  telemetry,
  className,
  maxSpeedKph = 240,
  maxRpm = 8000,
  maxTempC = 130,
}: VehicleProps): ReactElement {
  const {
    speedKph,
    rpm,
    throttlePercent,
    brakePercent,
    fuelPercent,
    coolantTempC,
    gear,
    steeringAngleDeg,
  } = telemetry;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <GaugeCard
          title="Speed"
          value={speedKph}
          max={maxSpeedKph}
          unit="km/h"
          color="hsl(var(--chart-1))"
        />
        <GaugeCard
          title="RPM"
          value={rpm}
          max={maxRpm}
          unit="rpm"
          color="hsl(var(--chart-2))"
          warningThreshold={maxRpm * 0.75}
          dangerThreshold={maxRpm * 0.9}
        />
        <GaugeCard
          title="Fuel"
          value={fuelPercent}
          max={100}
          unit="%"
          color="hsl(var(--chart-3))"
          warningThreshold={25}
          dangerThreshold={10}
        />
        <GaugeCard
          title="Coolant Temp"
          value={coolantTempC}
          max={maxTempC}
          unit="°C"
          color="hsl(var(--chart-4))"
          warningThreshold={maxTempC * 0.8}
          dangerThreshold={maxTempC * 0.92}
          precision={0}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Pedals
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-1">
            <PedalBar label="Throttle" value={throttlePercent} color="#22c55e" />
            <PedalBar label="Brake" value={brakePercent} color="#ef4444" />
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Gear
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 items-center justify-center pt-1">
            <span className="text-4xl font-bold tabular-nums text-foreground">
              {gear}
            </span>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Steering
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 items-center justify-center pt-1">
            <SteeringIndicator angleDeg={steeringAngleDeg} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}