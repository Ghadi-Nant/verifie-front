import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { MENU_SECTIONS } from "@/data/menu"
import { NavLink, useNavigate } from "react-router"
import { useAuth } from "@/context/AuthContext"
import { useState } from "react"
import { LogOut, Loader2, ShieldCheck } from "lucide-react"

const guillocheStyle = {
  backgroundImage: [
    "repeating-radial-gradient(circle at 20% 100%, transparent 0 13px, rgba(16,185,129,0.06) 13px 14px)",
    "repeating-radial-gradient(circle at 85% 120%, transparent 0 13px, rgba(16,185,129,0.06) 13px 14px)",
  ].join(", "),
}

const AppSidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { state } = useSidebar()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await logout()
      navigate("/", { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const getInitials = (name?: string | null) => {
    const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "?"
    return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase()
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-800 bg-[#080b12] text-slate-200">
      {/* HEADER SIDEBAR */}
      <SidebarHeader
        className={`h-16 flex-row items-center gap-3 border-b border-slate-800/80 bg-[#080b12] ${
          state === "collapsed" ? "px-1 justify-center" : "px-4"
        }`}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-950/80 text-emerald-400">
          <ShieldCheck className="size-5" />
        </div>
        {state !== "collapsed" && (
          <span className="text-base font-bold tracking-wider text-white">
            VÉRIFIE
          </span>
        )}
      </SidebarHeader>

      {/* CONTENU NAVIGATION PAR SECTIONS */}
      <SidebarContent className="bg-[#080b12] text-slate-300 py-2">
        {MENU_SECTIONS.map((section, index) => (
          <div key={section.title}>
            <SidebarGroup className="px-2 py-2">
              {state !== "collapsed" && (
                <SidebarGroupLabel className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {section.title}
                </SidebarGroupLabel>
              )}

              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {section.items.map((item) => {
                    const Icon = item.icon

                    return (
                      <SidebarMenuItem key={item.path}>
                        <NavLink
                          to={item.path}
                          end={item.path === ""}
                          className="block w-full no-underline"
                        >
                          {({ isActive }) => (
                            <SidebarMenuButton
                              tooltip={item.label}
                              data-active={isActive}
                              className="relative h-10 w-full text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-white data-[active=true]:bg-emerald-500/10 data-[active=true]:font-medium data-[active=true]:text-emerald-400 data-[active=true]:before:absolute data-[active=true]:before:inset-y-2 data-[active=true]:before:left-0 data-[active=true]:before:w-1 data-[active=true]:before:rounded-r-full data-[active=true]:before:bg-emerald-500"
                              render={
                                <div className="flex h-full w-full items-center gap-3 px-3">
                                  <Icon className="size-5 shrink-0" />
                                  {state !== "collapsed" && <span>{item.label}</span>}
                                </div>
                              }
                            />
                          )}
                        </NavLink>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {/* Séparateur discret entre sections quand la sidebar est repliée */}
            {state === "collapsed" && index < MENU_SECTIONS.length - 1 && (
              <SidebarSeparator className="mx-auto my-1 w-6 bg-slate-800/80" />
            )}
          </div>
        ))}
      </SidebarContent>

      {/* FOOTER SIDEBAR */}
      <SidebarFooter className="relative border-t border-slate-800 bg-[#080b12] p-2">
        <div
          className="pointer-events-none absolute inset-0"
          style={guillocheStyle}
          aria-hidden="true"
        />

        <SidebarMenu>
          <SidebarMenuItem className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/20 text-xs font-semibold text-emerald-400">
                {getInitials(user?.name ?? "Admin")}
              </div>

              {state !== "collapsed" && (
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-medium text-white">
                    {user?.name ?? "Administrateur"}
                  </span>
                  <span className="truncate text-[11px] text-slate-400">
                    {user?.email}
                  </span>
                </div>
              )}
            </div>

            <SidebarMenuButton
              onClick={handleLogout}
              disabled={isLoggingOut}
              tooltip="Se déconnecter"
              className="size-9 shrink-0 cursor-pointer justify-center text-slate-400 hover:bg-red-500/10 hover:text-red-400 focus-visible:ring-1 focus-visible:ring-red-500/50"
              render={
                <div className="flex items-center justify-center">
                  {isLoggingOut ? (
                    <Loader2 className="size-4 animate-spin text-red-400" />
                  ) : (
                    <LogOut className="size-4" />
                  )}
                </div>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar