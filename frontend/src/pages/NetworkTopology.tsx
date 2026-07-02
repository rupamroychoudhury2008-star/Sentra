import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRuntime } from "@/hooks/useRuntime";

interface ECUNodeProps {
  name: string;
  active: boolean;
  attack: boolean;
}

function ECUNode({ name, active, attack }: ECUNodeProps) {
  let color = "bg-slate-700";

  if (active) color = "bg-blue-600";

  if (attack) color = "bg-red-600 animate-pulse";

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center text-white font-semibold ${color}`}
      >
        ECU
      </div>

      <span className="text-sm">{name}</span>
    </div>
  );
}

export default function NetworkTopology() {
  const { frame, prediction } = useRuntime();

  const active = frame?.source_ecu ?? "";

  const attack =
    prediction?.is_attack === true
      ? frame?.source_ecu ?? ""
      : "";

  const ecus = [
    "Gateway",
    "Engine",
    "Transmission",
    "Brake",
    "Steering",
    "Dashboard",
    "Fuel",
    "Temperature",
  ];

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-bold">
        CAN Network Topology
      </h1>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>

            Live ECU Network

          </CardTitle>

        </CardHeader>

        <CardContent>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">

            {ecus.map((ecu) => (

              <ECUNode
                key={ecu}
                name={ecu}
                active={active === ecu}
                attack={attack === ecu}
              />

            ))}

          </div>

        </CardContent>

      </Card>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>

            Current Frame

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-2">

          <div className="flex justify-between">

            <span>Source ECU</span>

            <Badge>

              {frame?.source_ecu ?? "--"}

            </Badge>

          </div>

          <div className="flex justify-between">

            <span>Attack</span>

            <Badge
              className={
                prediction?.is_attack
                  ? "bg-red-600"
                  : "bg-green-600"
              }
            >

              {prediction?.attack ?? "Normal"}

            </Badge>

          </div>

          <div className="flex justify-between">

            <span>Threat</span>

            <Badge>

              {prediction?.threat ?? "LOW"}

            </Badge>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}