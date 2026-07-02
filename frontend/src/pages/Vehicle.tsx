import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useRuntime } from "@/hooks/useRuntime";

function Metric({
  title,
  value,
  unit,
}: {
  title: string;
  value: number | string;
  unit?: string;
}) {
  return (
    <Card className="bg-[#0d1316] border-[#1f2a2e]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-gray-400">
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <p className="text-3xl font-bold">
          {value}
          {unit && (
            <span className="ml-1 text-lg text-gray-400">
              {unit}
            </span>
          )}
        </p>
      </CardContent>
    </Card>
  );
}

export default function Vehicle() {
  const { vehicle, connected, loading } = useRuntime();

  if (loading) {
    return <div className="p-6">Loading Vehicle...</div>;
  }

  if (!connected) {
    return (
      <div className="p-6 text-red-500">
        Vehicle Telemetry Offline
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-2xl font-bold">
          Vehicle Telemetry
        </h1>

        <p className="text-gray-400">
          Live CAN Bus Vehicle State
        </p>

      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

        <Metric
          title="Speed"
          value={vehicle?.speed ?? 0}
          unit="km/h"
        />

        <Metric
          title="RPM"
          value={vehicle?.rpm ?? 0}
          unit="rpm"
        />

        <Metric
          title="Gear"
          value={vehicle?.gear ?? 0}
        />

        <Metric
          title="Throttle"
          value={vehicle?.throttle ?? 0}
          unit="%"
        />

        <Metric
          title="Brake"
          value={vehicle?.brake ?? 0}
          unit="%"
        />

        <Metric
          title="Steering"
          value={vehicle?.steering ?? 0}
          unit="°"
        />

        <Metric
          title="Fuel"
          value={vehicle?.fuel_level ?? 0}
          unit="%"
        />

        <Metric
          title="Temperature"
          value={vehicle?.engine_temperature ?? 0}
          unit="°C"
        />

      </div>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>

            Live Vehicle Status

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-2">

          <div className="flex justify-between">

            <span>Connection</span>

            <span className="text-green-500">
              Connected
            </span>

          </div>

          <div className="flex justify-between">

            <span>CAN Bus</span>

            <span className="text-green-500">
              Active
            </span>

          </div>

          <div className="flex justify-between">

            <span>Telemetry</span>

            <span className="text-green-500">
              Streaming
            </span>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}