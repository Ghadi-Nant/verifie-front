import AppSidebar from "@/components/dashboard/AppSidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import HeaderDash from "@/components/dashboard/HeaderDash"
import { Outlet } from "react-router"

const Dashboard = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-dvh w-full bg-[#0b0f19] text-slate-100">
        <AppSidebar />

        <SidebarInset className="min-w-0 bg-[#0b0f19]">
          <HeaderDash />

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export default Dashboard