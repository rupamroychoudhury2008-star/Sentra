import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./Sidebar";
import { Navbar } from "./Navbar";

export function Layout() {
  return (
    <div className="dark">
      <SidebarProvider defaultOpen>
        <AppSidebar />
        <SidebarInset className="bg-[#0a0e0f]">
          <Navbar />
          <main className="flex-1 overflow-y-auto bg-[#0a0e0f] p-4 sm:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}