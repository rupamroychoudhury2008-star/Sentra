import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Power, Pause, Play, Square } from "lucide-react";

import { useRuntime } from "@/hooks/useRuntime";
import { useRuntimeControl } from "@/hooks/useRuntimeControl";

export default function Settings() {

  const {
    runtime,
    statistics,
    connected,
    loading,
  } = useRuntime();

  const control = useRuntimeControl();

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-bold">
        Runtime Control
      </h1>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>

            Runtime Status

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-6">

          <div className="flex gap-3">

            <Badge
              className={
                runtime?.running
                  ? "bg-green-700"
                  : "bg-red-700"
              }
            >
              {runtime?.status ?? "UNKNOWN"}
            </Badge>

            <Badge
              className={
                connected
                  ? "bg-blue-700"
                  : "bg-gray-700"
              }
            >
              {connected
                ? "WebSocket Connected"
                : "Disconnected"}
            </Badge>

          </div>

          <div className="grid grid-cols-2 gap-4">

            <div>

              <p className="text-sm text-gray-400">

                Frames

              </p>

              <p className="text-xl">

                {statistics?.frames_processed ?? 0}

              </p>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Attack Frames

              </p>

              <p className="text-xl">

                {statistics?.attack_frames ?? 0}

              </p>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Alerts

              </p>

              <p className="text-xl">

                {statistics?.alerts_generated ?? 0}

              </p>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                FPS

              </p>

              <p className="text-xl">

                {statistics?.fps.toFixed(2)}

              </p>

            </div>

          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            <Button
              onClick={control.start}
            >
              <Power className="mr-2 h-4 w-4"/>
              Start
            </Button>

            <Button
              variant="secondary"
              onClick={control.pause}
            >
              <Pause className="mr-2 h-4 w-4"/>
              Pause
            </Button>

            <Button
              variant="secondary"
              onClick={control.resume}
            >
              <Play className="mr-2 h-4 w-4"/>
              Resume
            </Button>

            <Button
              variant="destructive"
              onClick={control.stop}
            >
              <Square className="mr-2 h-4 w-4"/>
              Stop
            </Button>

          </div>

        </CardContent>

      </Card>

    </div>
  );

}