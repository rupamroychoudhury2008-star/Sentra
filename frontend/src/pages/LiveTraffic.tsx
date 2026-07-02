import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRuntime } from "@/hooks/useRuntime";

interface CANFrame {
  timestamp: number;
  can_id: number;
  dlc: number;
  data: number[];
  source_ecu: string;
  malicious: boolean;
  attack_type: string;
}

export default function LiveTraffic() {
  const { frame, connected } = useRuntime();

  const [frames, setFrames] = useState<CANFrame[]>([]);

  useEffect(() => {
    if (!frame) return;

    setFrames((previous) => {
      const updated = [frame as unknown as CANFrame, ...previous];
      return updated.slice(0, 100);
    });
  }, [frame]);

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-2xl font-bold">
          Live CAN Traffic
        </h1>

        <p className="text-gray-400">
          Real-time CAN Bus Frames
        </p>

      </div>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>
            Frame Monitor
          </CardTitle>

        </CardHeader>

        <CardContent>

          <div className="mb-4 flex justify-between">

            <Badge>

              {connected ? "Connected" : "Disconnected"}

            </Badge>

            <Badge>

              Frames : {frames.length}

            </Badge>

          </div>

          <div className="overflow-auto max-h-[650px]">

            <table className="w-full text-sm">

              <thead>

                <tr className="border-b border-[#1f2a2e]">

                  <th className="text-left p-2">Time</th>

                  <th className="text-left p-2">CAN ID</th>

                  <th className="text-left p-2">ECU</th>

                  <th className="text-left p-2">DLC</th>

                  <th className="text-left p-2">Data</th>

                  <th className="text-left p-2">Attack</th>

                  <th className="text-left p-2">Status</th>

                </tr>

              </thead>

              <tbody>

                {frames.map((frame, index) => (

                  <tr
                    key={index}
                    className="border-b border-[#182126]"
                  >

                    <td className="p-2">

                      {new Date(
                        frame.timestamp * 1000
                      ).toLocaleTimeString()}

                    </td>

                    <td className="p-2">

                      {frame.can_id}

                    </td>

                    <td className="p-2">

                      {frame.source_ecu}

                    </td>

                    <td className="p-2">

                      {frame.dlc}

                    </td>

                    <td className="p-2 font-mono">

                      {frame.data.join(" ")}

                    </td>

                    <td className="p-2">

                      {frame.attack_type || "-"}

                    </td>

                    <td className="p-2">

                      {frame.malicious ? (

                        <Badge className="bg-red-600">

                          Attack

                        </Badge>

                      ) : (

                        <Badge className="bg-green-600">

                          Normal

                        </Badge>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}