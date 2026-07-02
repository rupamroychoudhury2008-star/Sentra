import { NavLink, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Activity,
  Network,
  ShieldAlert,
  Siren,
  Cpu,
  BarChart3,
  Settings,
  ShieldCheck,
  Car,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "Monitoring",
    items: [
      {
        title: "Dashboard",
        url: "/",
        icon: LayoutDashboard,
      },
      {
        title: "Vehicle",
        url: "/vehicle",
        icon: Car,
      },
      {
        title: "Live Traffic",
        url: "/traffic",
        icon: Activity,
      },
      {
        title: "Network Topology",
        url: "/network",
        icon: Network,
      },
    ],
  },
  {
    label: "Detection",
    items: [
      {
        title: "Threat Detection",
        url: "/threats",
        icon: ShieldAlert,
      },
      {
        title: "Alerts",
        url: "/alerts",
        icon: Siren,
      },
      {
        title: "Detector Models",
        url: "/models",
        icon: Cpu,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "Analytics",
        url: "/analytics",
        icon: BarChart3,
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
      },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-[#1f2a2e] bg-[#0d1316]"
    >
      <SidebarHeader className="border-b border-[#1f2a2e] px-3 py-4">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#10231a]">
            <ShieldCheck className="h-5 w-5 text-[#39d97a]" />
          </div>

          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="font-mono text-sm font-semibold tracking-wide text-[#e6edf0]">
              SENTRA
            </span>

            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6b7d82]">
              CAN-BUS IDS
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-[#0d1316]">
        {NAV_SECTIONS.map((section, index) => (
          <SidebarGroup key={section.label}>
            {index > 0 && (
              <SidebarSeparator className="mx-0 mb-2 bg-[#1f2a2e]" />
            )}

            <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-[#6b7d82]">
              {section.label}
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const isActive = location.pathname === item.url;

                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.title}
                        className="font-medium text-[#9aa7ab] hover:bg-[#131a1e] hover:text-[#e6edf0] data-[active=true]:bg-[#10231a] data-[active=true]:text-[#39d97a]"
                      >
                        <NavLink
                          to={item.url}
                          end={item.url === "/"}
                        >
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-[#1f2a2e] px-3 py-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#39d97a] opacity-75"></span>

            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#39d97a]"></span>
          </span>

          <span className="truncate font-mono text-[10px] uppercase tracking-wider text-[#6b7d82] group-data-[collapsible=icon]:hidden">
            System Nominal — v2.4.1
          </span>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}