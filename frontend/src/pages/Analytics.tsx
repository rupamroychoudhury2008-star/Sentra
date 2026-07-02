import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Activity,
  ShieldAlert,
  Gauge,
  Clock,
  Bell,
  Cpu,
} from "lucide-react";

import { useRuntime } from "@/hooks/useRuntime";

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card className="bg-[#0d1316] border-[#1f2a2e]">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm text-gray-400">
          {title}
        </CardTitle>

        <div className={color}>
          {icon}
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-3xl font-bold">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export default function Analytics() {

  const {
    statistics,
    connected,
    loading,
  } = useRuntime();

  if (loading)
    return <div className="p-6">Loading analytics...</div>;

  return (

    <div className="space-y-6">

      <div>

        <h1 className="text-2xl font-bold">

          Runtime Analytics

        </h1>

        <p className="text-gray-400">

          Live IDS Performance Metrics

        </p>

      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

        <StatCard
          title="Frames Processed"
          value={statistics?.frames_processed ?? 0}
          icon={<Activity size={20} />}
          color="text-cyan-500"
        />

        <StatCard
          title="Attack Frames"
          value={statistics?.attack_frames ?? 0}
          icon={<ShieldAlert size={20} />}
          color="text-red-500"
        />

        <StatCard
          title="Alerts Generated"
          value={statistics?.alerts_generated ?? 0}
          icon={<Bell size={20} />}
          color="text-yellow-500"
        />

        <StatCard
          title="FPS"
          value={(statistics?.fps ?? 0).toFixed(2)}
          icon={<Gauge size={20} />}
          color="text-green-500"
        />

        <StatCard
          title="Average Latency"
          value={`${(statistics?.average_latency_ms ?? 0).toFixed(2)} ms`}
          icon={<Clock size={20} />}
          color="text-orange-500"
        />

        <StatCard
          title="Max Latency"
          value={`${(statistics?.max_latency_ms ?? 0).toFixed(2)} ms`}
          icon={<Cpu size={20} />}
          color="text-purple-500"
        />

      </div>

      <Card className="bg-[#0d1316] border-[#1f2a2e]">

        <CardHeader>

          <CardTitle>

            Runtime Summary

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-3">

          <div className="flex justify-between">

            <span>Backend</span>

            <span className={connected ? "text-green-500" : "text-red-500"}>

              {connected ? "Connected" : "Disconnected"}

            </span>

          </div>

          <div className="flex justify-between">

            <span>Uptime</span>

            <span>

              {(statistics?.uptime_seconds ?? 0).toFixed(1)} s

            </span>

          </div>

          <div className="flex justify-between">

            <span>Normal Frames</span>

            <span>

              {statistics?.normal_frames ?? 0}

            </span>

          </div>

          <div className="flex justify-between">

            <span>Attack Frames</span>

            <span className="text-red-400">

              {statistics?.attack_frames ?? 0}

            </span>

          </div>

        </CardContent>

      </Card>

    </div>

  );

}