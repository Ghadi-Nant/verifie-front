import { SidebarTrigger } from "../ui/sidebar"
import { User, LogOut, ChevronDown, ChevronRight, Home, Bell, Check, CheckCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/context/AuthContext"
import { useNavigate, useLocation, Link } from "react-router"
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import "dayjs/locale/fr"

// Activation des plugins Day.js
dayjs.extend(relativeTime)
dayjs.locale("fr")

// Dictionnaire pour traduire les segments d'URL en labels propres
const routeLabels: Record<string, string> = {
  dashboard: "Tableau de bord",
  profile: "Mon profil",
  settings: "Paramètres",
  keys: "Clé",
  activity: "Activité",
  users: "Utilisateurs",
  products: "Produits",
  orders: "Commandes",
  edit: "Modifier",
  create: "Nouveau",
}

// Type pour les notifications
interface AdminNotification {
  id: string
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

function HeaderDash() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // États pour les notifications
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [isNotifOpen, setIsNotifOpen] = useState(false)

  // Récupération des notifications (toutes les 30 secondes)
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get("/admin/notifications")
        setNotifications(data || [])
      } catch (error) {
        console.error("Erreur lors de la récupération des notifications", error)
      }
    }

    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Calcul du nombre de non-lus
  const unreadCount = notifications.filter((n) => !n.isRead).length

  // Marquer une notification comme lue
  const handleMarkAsRead = async (id: string) => {
    try {
      await api.patch(`/admin/notifications/${id}/read`)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      )
    } catch (error) {
      console.error("Erreur lors du marquage", error)
    }
  }

  // Tout marquer comme lu
  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/admin/notifications/read-all")
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    } catch (error) {
      console.error("Erreur lors du marquage global", error)
    }
  }

  // Génère les initiales dynamiquement
  const getInitials = (name?: string) => {
    if (!name) return "AD"
    return name
      .split(" ")
      .map((n) => n)
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  // Date du jour formatée proprement
  const formattedDate = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date())

  // Découpe l'URL pour construire le breadcrumb
  const pathSegments = location.pathname.split("/").filter(Boolean)

  const formatSegment = (segment: string) => {
    if (routeLabels[segment.toLowerCase()]) {
      return routeLabels[segment.toLowerCase()]
    }
    if (/^[0-9a-fA-F-]{8,}$/.test(segment) || /^\d+$/.test(segment)) {
      return "Détails"
    }
    return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ")
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-[#0b0f19]/85 px-4 backdrop-blur-xl sm:px-6">
      {/* Partie Gauche : Trigger + Bienvenue + Date */}
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white" />

        <div className="hidden h-5 w-px bg-slate-800 sm:block" aria-hidden="true" />

        <div className="flex flex-col">
          <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
            Bonjour,{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              {user?.name?.split(" ")[0] ?? "Admin"}
            </span>
          </h2>
          <p className="hidden text-xs capitalize text-slate-400 md:block">
            {formattedDate}
          </p>
        </div>
      </div>

      {/* Partie Centrale : Breadcrumb dynamique */}
      <nav
        aria-label="Fil d'Ariane"
        className="hidden items-center rounded-full border border-slate-800/80 bg-slate-900/50 px-3.5 py-1.5 lg:flex"
      >
        <ol className="flex items-center gap-1.5 text-xs">
          <li>
            <Link
              to="/dashboard"
              className="flex items-center text-slate-400 transition-colors hover:text-emerald-400"
              title="Accueil"
            >
              <Home className="size-3.5" />
            </Link>
          </li>

          {pathSegments.map((segment, index) => {
            const path = `/${pathSegments.slice(0, index + 1).join("/")}`
            const isLast = index === pathSegments.length - 1
            const label = formatSegment(segment)

            return (
              <li key={path} className="flex items-center gap-1.5">
                <ChevronRight className="size-3 text-slate-600" />
                {isLast ? (
                  <span className="font-medium text-emerald-400">{label}</span>
                ) : (
                  <Link
                    to={path}
                    className="font-medium text-slate-400 transition-colors hover:text-white"
                  >
                    {label}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Partie Droite : Cloche + Profil */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* 🔔 LA CLOCHE DE NOTIFICATION */}
        <DropdownMenu open={isNotifOpen} onOpenChange={setIsNotifOpen}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="relative size-10 rounded-full border border-slate-800/90 bg-slate-900/50 text-slate-300 hover:bg-slate-800/80 hover:text-white"
              >
                <Bell className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-[#0b0f19]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Button>
            }
          />

          <DropdownMenuContent
            align="end"
            className="w-80 border-slate-800 bg-[#121827]/95 p-0 text-slate-200 shadow-xl backdrop-blur-lg"
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  className="h-7 gap-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                >
                  <CheckCheck className="size-3.5" />
                  Tout marquer lu
                </Button>
              )}
            </div>

            <div className="max-h-[300px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                  <Bell className="mb-2 size-8 text-slate-600" />
                  <p className="text-sm text-slate-400">Aucune notification</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`flex gap-3 border-b border-slate-800/50 px-4 py-3 transition-colors hover:bg-slate-800/30 ${
                      !notif.isRead ? "bg-emerald-500/5" : ""
                    }`}
                  >
                    {/* Point de non-lu */}
                    <div className="mt-1 shrink-0">
                      <span
                        className={`block size-2 rounded-full ${
                          !notif.isRead ? "bg-emerald-400" : "bg-transparent"
                        }`}
                      />
                    </div>

                    <div className="flex-1 overflow-hidden">
                      <p className="truncate text-sm font-medium text-white">
                        {notif.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">
                        {notif.message}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {dayjs(notif.createdAt).fromNow()}
                      </p>
                    </div>

                    {!notif.isRead && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6 shrink-0 text-slate-500 hover:bg-slate-800 hover:text-emerald-400"
                        onClick={() => handleMarkAsRead(notif.id)}
                        title="Marquer comme lu"
                      >
                        <Check className="size-3.5" />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="hidden h-5 w-px bg-slate-800 sm:block" aria-hidden="true" />

        {/* Menu Profil */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="flex h-10 items-center gap-2.5 rounded-full border border-slate-800/90 bg-slate-900/50 pl-1.5 pr-3 text-left transition-all hover:border-slate-700 hover:bg-slate-800/80"
              >
                <div className="flex size-7 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 text-xs font-bold text-slate-950 shadow-sm">
                  {getInitials(user?.name)}
                </div>

                <div className="hidden flex-col md:flex">
                  <span className="text-xs font-medium leading-none text-slate-200">
                    {user?.name ?? "Administrateur"}
                  </span>
                  <span className="mt-0.5 text-[10px] leading-none text-slate-400">
                    Espace Admin
                  </span>
                </div>

                <ChevronDown className="size-3.5 text-slate-400" />
              </Button>
            }
          />

          <DropdownMenuContent
            align="end"
            className="w-60 border-slate-800 bg-[#121827]/95 p-1.5 text-slate-200 shadow-xl backdrop-blur-lg"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-sm font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
                    {getInitials(user?.name)}
                  </div>
                  <div className="flex flex-col space-y-1 overflow-hidden">
                    <p className="truncate text-sm font-medium leading-none text-white">
                      {user?.name ?? "Administrateur"}
                    </p>
                    <p className="truncate text-xs leading-none text-slate-400">
                      {user?.email ?? "admin@domaine.com"}
                    </p>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-slate-800/80" />

              <DropdownMenuItem
                className="cursor-pointer rounded-md py-2 focus:bg-slate-800 focus:text-white"
                onClick={() => navigate("profile")}
              >
                <User className="mr-2.5 size-4 text-emerald-400" />
                <span>Mon profil</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-slate-800/80" />

              <DropdownMenuItem
                className="cursor-pointer rounded-md py-2 text-red-400 focus:bg-red-500/10 focus:text-red-300"
                onClick={() => logout()}
              >
                <LogOut className="mr-2.5 size-4" />
                <span>Déconnexion</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export default HeaderDash