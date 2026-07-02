import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import {
  ShieldAlert,
  TriangleAlert,
  Clock,
} from "lucide-react";

import { useRuntime } from "@/hooks/useRuntime";

interface Prediction {
  attack?: string;
  confidence?: number;
  severity?: number;
  threat?: string;
  is_attack?: boolean;
  recommended_action?: string;
  timestamp?: number;
}

function severityColor(severity: number) {
  switch (severity) {
    case 4:
      return "bg-red-700";
    case 3:
      return "bg-orange-600";
    case 2:
      return "bg-yellow-600";
    default:
      return "bg-green-700";
  }
}

export default function Alerts() {
  const runtime = useRuntime();
  const alert = Boolean(runtime?.alert);
  const prediction = runtime?.prediction as Prediction | null;
  const connected = runtime?.connected;
  const loading = runtime?.loading;

  if (loading) {
    return <div className="p-6">Loading alerts...</div>;
  }

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-2xl font-bold">
          Alert Center
        </h1>

        <p className="text-gray-400">
          Live Automotive IDS Alerts
        </p>

      </div>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle className="flex items-center gap-2">

            <ShieldAlert className="text-red-500"/>

            Latest Threat

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-5">

          <div className="flex justify-between">

            <span>Attack Type</span>

            <span className="font-semibold">
              {prediction?.attack ?? "Normal"}
            </span>

          </div>

          <div className="flex justify-between">

            <span>Confidence</span>

            <span>
              {prediction?.confidence != null
                ? `${(prediction.confidence * 100).toFixed(2)} %`
                : "--"}
            </span>

          </div>

          <div className="flex justify-between">

            <span>Severity</span>

            <Badge
              className={
                severityColor(
                  prediction?.severity ?? 1
                )
              }
            >
              {prediction?.severity ?? 1}
            </Badge>

          </div>

          <div className="flex justify-between">

            <span>Threat Level</span>

            <span>
              {prediction?.threat ?? "LOW"}
            </span>

          </div>

          <div className="flex justify-between">

            <span>Status</span>

            <span
              className={
                prediction?.is_attack
                  ? "text-red-500"
                  : "text-green-500"
              }
            >
              {prediction?.is_attack
                ? "ATTACK DETECTED"
                : "NORMAL"}
            </span>

          </div>

          <div>

            <p className="text-gray-400 mb-2">
              Recommended Action
            </p>

            <Card className="bg-[#11191d] border-[#1f2a2e]">

              <CardContent className="pt-4">

                {prediction?.recommended_action ??
                  "No action required."}

              </CardContent>

            </Card>

          </div>

        </CardContent>

      </Card>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle className="flex items-center gap-2">

            <TriangleAlert className="text-yellow-500"/>

            System Status

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-3">

          <div className="flex justify-between">

            <span>Backend</span>

            <span
              className={
                connected
                  ? "text-green-500"
                  : "text-red-500"
              }
            >
              {connected
                ? "Connected"
                : "Disconnected"}
            </span>

          </div>

          <div className="flex justify-between">

            <span>Alert Active</span>

            <span>
              {alert ? "YES" : "NO"}
            </span>

          </div>

          <div className="flex justify-between">

            <span>Timestamp</span>

            <span className="flex items-center gap-2">

              <Clock size={16}/>

              {prediction?.timestamp
                ? new Date(
                    prediction.timestamp * 1000
                  ).toLocaleTimeString()
                : "--"}

            </span>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}