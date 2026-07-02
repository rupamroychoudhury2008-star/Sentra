import { useEffect, useState } from "react";
import { Bell, ChevronDown, CircleUserRound, LogOut, UserCog } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type RuntimeStatus = "online" | "degraded" | "offline";

interface RuntimeIndicatorProps {
  status?: RuntimeStatus;
}

const STATUS_CONFIG: Record<
  RuntimeStatus,
  { label: string; dot: string; text: string }
> = {
  online: { label: "Runtime Active", dot: "bg-[#39d97a]", text: "text-[#39d97a]" },
  degraded: { label: "Runtime Degraded", dot: "bg-[#f5a623]", text: "text-[#f5a623]" },
  offline: { label: "Runtime Offline", dot: "bg-[#ef4444]", text: "text-[#ef4444]" },
};

function formatUptime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number): string => value.toString().padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function RuntimeIndicator({ status = "online" }: RuntimeIndicatorProps) {
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const config = STATUS_CONFIG[status];

  useEffect(() => {
    const interval = setInterval(() => {
      setUptimeSeconds((previous) => previous + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 rounded-md border border-[#1f2a2e] bg-[#0d1316] px-3 py-1.5">
      <span className="relative flex h-2 w-2 shrink-0">
        {status === "online" && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full ${config.dot} opacity-75`}
          />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${config.dot}`} />
      </span>
      <span className={`hidden font-mono text-xs uppercase tracking-wider sm:inline ${config.text}`}>
        {config.label}
      </span>
      <Separator orientation="vertical" className="hidden h-3 bg-[#1f2a2e] sm:block" />
      <span className="font-mono text-xs tabular-nums text-[#6b7d82]">
        {formatUptime(uptimeSeconds)}
      </span>
    </div>
  );
}

interface NavbarProps {
  title?: string;
  notificationCount?: number;
}

export function Navbar({
  title = "Security Operations Console",
  notificationCount = 0,
}: NavbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#1f2a2e] bg-[#0d1316] px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="text-[#9aa7ab] hover:bg-[#131a1e] hover:text-[#e6edf0]" />
        <Separator orientation="vertical" className="h-5 bg-[#1f2a2e]" />
        <h1 className="truncate font-mono text-sm font-medium tracking-wide text-[#e6edf0]">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <RuntimeIndicator status="online" />

        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 text-[#9aa7ab] hover:bg-[#131a1e] hover:text-[#e6edf0]"
        >
          <Bell className="h-4.5 w-4.5" />
          {notificationCount > 0 && (
            <Badge className="absolute -right-1 -top-1 h-4 min-w-4 justify-center rounded-full border-none bg-[#ef4444] px-1 text-[10px] text-white">
              {notificationCount > 9 ? "9+" : notificationCount}
            </Badge>
          )}
        </Button>

        <Separator orientation="vertical" className="h-5 bg-[#1f2a2e]" />

        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button
              variant="ghost"
              className="flex h-9 items-center gap-2 px-2 text-[#9aa7ab] hover:bg-[#131a1e] hover:text-[#e6edf0]"
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-[#10231a] font-mono text-[10px] text-[#39d97a]">
                  SA
                </AvatarFallback>
              </Avatar>
              <span className="hidden font-mono text-xs md:inline">
                SOC Analyst
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 md:inline" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 border-[#1f2a2e] bg-[#0d1316] text-[#e6edf0]"
          >
            <DropdownMenuLabel className="font-mono text-xs text-[#6b7d82]">
              Signed in
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#1f2a2e]" />
            <DropdownMenuItem className="gap-2 focus:bg-[#131a1e] focus:text-[#e6edf0]">
              <CircleUserRound className="h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 focus:bg-[#131a1e] focus:text-[#e6edf0]">
              <UserCog className="h-4 w-4" />
              Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#1f2a2e]" />
            <DropdownMenuItem className="gap-2 text-[#ef4444] focus:bg-[#131a1e] focus:text-[#ef4444]">
              <LogOut className="h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}