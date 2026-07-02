import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import {
  ShieldAlert,
  Activity,
  AlertTriangle,
} from "lucide-react";

import { useRuntime } from "@/hooks/useRuntime";

function severityColor(level: number) {
  switch (level) {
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

export default function ThreatDetection() {

  const {
    prediction,
    connected,
    loading,
  } = useRuntime();

  if (loading)
    return <div className="p-6">Loading...</div>;

  if (!prediction)
    return (
      <div className="p-6">
        Waiting for predictions...
      </div>
    );

  const missingFeatures = (prediction as { missing_features?: string[] }).missing_features ?? [];

  return (

    <div className="space-y-6">

      <div>

        <h1 className="text-2xl font-bold">

          Threat Detection

        </h1>

        <p className="text-gray-400">

          Live AI Threat Assessment

        </p>

      </div>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle className="flex items-center gap-2">

            <ShieldAlert className="text-red-500"/>

            Current Detection

          </CardTitle>

        </CardHeader>

        <CardContent className="grid md:grid-cols-2 gap-6">

          <div className="space-y-4">

            <div>

              <p className="text-sm text-gray-400">

                Attack

              </p>

              <p className="text-xl font-bold">

                {prediction.attack}

              </p>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Confidence

              </p>

              <p className="text-xl">

                {(prediction.confidence * 100).toFixed(2)}%

              </p>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Threat Level

              </p>

              <Badge
                className={severityColor(prediction.severity)}
              >
                {prediction.threat}
              </Badge>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Severity

              </p>

              <Badge
                className={severityColor(prediction.severity)}
              >
                {prediction.severity}
              </Badge>

            </div>

          </div>

          <div className="space-y-4">

            <div>

              <p className="text-sm text-gray-400">

                Status

              </p>

              <Badge
                className={
                  prediction.is_attack
                    ? "bg-red-700"
                    : "bg-green-700"
                }
              >

                {prediction.is_attack
                  ? "ATTACK DETECTED"
                  : "NORMAL"}

              </Badge>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Recommendation

              </p>

              <Card className="bg-[#11191d] border-[#1f2a2e]">

                <CardContent className="pt-4">

                  {prediction.recommended_action}

                </CardContent>

              </Card>

            </div>

            <div>

              <p className="text-sm text-gray-400">

                Backend

              </p>

              <Badge
                className={
                  connected
                    ? "bg-green-700"
                    : "bg-red-700"
                }
              >

                {connected
                  ? "CONNECTED"
                  : "DISCONNECTED"}

              </Badge>

            </div>

          </div>

        </CardContent>

      </Card>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle className="flex items-center gap-2">

            <Activity/>

            Class Probabilities

          </CardTitle>

        </CardHeader>

        <CardContent>

          <div className="space-y-4">

            {Object.entries(prediction.probabilities).map(
              ([name,value])=>{

                const percent=(Number(value)*100).toFixed(1);

                return(

                  <div key={name}>

                    <div className="flex justify-between text-sm">

                      <span>

                        {name}

                      </span>

                      <span>

                        {percent}%

                      </span>

                    </div>

                    <div className="w-full h-3 rounded bg-[#1f2a2e] overflow-hidden">

                      <div
                        className="h-full bg-cyan-500"
                        style={{
                          width:`${percent}%`
                        }}
                      />

                    </div>

                  </div>

                );

              }
            )}

          </div>

        </CardContent>

      </Card>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle className="flex items-center gap-2">

            <AlertTriangle/>

            Missing Features

          </CardTitle>

        </CardHeader>

        <CardContent>

          {missingFeatures.length===0 ? (

            <p className="text-green-500">

              None

            </p>

          ):(

            missingFeatures.map((item)=>(
              <Badge
                key={item}
                className="mr-2 mb-2"
              >
                {item}
              </Badge>
            ))

          )}

        </CardContent>

      </Card>

    </div>

  );

}