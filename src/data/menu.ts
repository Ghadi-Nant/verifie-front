import {
  type LucideIcon,
  LayoutDashboard,
  Key,
  ChartColumn,
  Users,
  Smartphone,
  ScrollText,
} from "lucide-react"

export interface MenuItem {
  icon: LucideIcon
  label: string
  path: string
}

export interface MenuSection {
  title: string
  items: MenuItem[]
}

export const MENU_SECTIONS: MenuSection[] = [
  {
    title: "Général",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "" },
    ],
  },
  {
    title: "Gestion",
    items: [
      { icon: Key, label: "Clés d'activation", path: "keys" },
      { icon: ChartColumn, label: "Analyses", path: "analyses" },
      { icon: Users, label: "Utilisateurs", path: "users" },
      /*{ icon: Smartphone, label: "Appareils", path: "devices" },*/
    ],
  },
  {
    title: "Audit & Suivi",
    items: [
      { icon: ScrollText, label: "Journal d'activité", path: "activity" },
    ],
  },
]