import {
  Activity,
  CheckCircle2,
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  Image as ImageIcon,
  MessageSquare,
  Link2,
  CreditCard
} from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Button } from "@/components/ui/button"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/formatDay"
import { useNavigate } from "react-router"
import AnalysesEvolutionChart from "@/components/AnalysesEvolutionChart"
import FinancialChart from "@/components/FinancialChart"

interface AnalysesType {
  id: string;
  type: string;
  risk: string;
  confidence: string;
  date: string;
}

interface ActivityType {
  id: string
  type:
    | "KEY_GENERATED"
    | "KEY_ACTIVATED"
    | "KEY_EXPIRED"
    | "KEY_REVOKED"
    | "ANALYSIS"
    | "ADMIN_LOGIN"
  title: string
  description: string
  time: string
}

type statsType = 'TOTAL_KEY' | 'USED_KEY' | 'ACTIVE_KEY' | 'TOTAL_ANALYSES'


const ACTIVITY_CONFIG = {
  KEY_GENERATED: {
    icon: KeyRound,
  },
  KEY_ACTIVATED: {
    icon: CheckCircle2,
  },
  KEY_EXPIRED: {
    icon: Activity,
  },
  KEY_REVOKED: {
    icon: Activity,
  },
  ANALYSIS: {
    icon: Search,
  },
  ADMIN_LOGIN: {
    icon: ShieldCheck,
  },
} as const

const STATS_CONFIG = {
  TOTAL_KEY: {
    title: "Total des clés générées",
    description: "Depuis le lancement",
    icon: KeyRound,
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  USED_KEY: {
    title: "Clés utilisées",
    description: "Clés associées à un appareil",
    icon: CheckCircle2,
    iconColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  ACTIVE_KEY: {
    title: "Clés disponibles",
    description: "Encore disponibles",
    icon: ShieldCheck,
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  TOTAL_ANALYSES: {
    title: "Analyses effectuées",
    description: "Toutes les vérifications",
    icon: Activity,
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
}

const getRiskClass = (risk: string) => {
  switch (risk) {
    case "LOW":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    case "MEDIUM":
      return "border-amber-500/30 bg-amber-500/10 text-amber-400"
    case "HIGH":
      return "border-red-500/30 bg-red-500/10 text-red-400"
    default:
      return "border-slate-700 bg-slate-800/50 text-slate-400"
  }
}

const getRiskDot = (risk: string) => {
  switch (risk) {
    case "LOW":
      return "bg-emerald-400"
    case "MEDIUM":
      return "bg-amber-400"
    case "HIGH":
      return "bg-red-400"
    default:
      return "bg-slate-400"
  }
}

const getRiskLabel = (risk: string) => {
  switch (risk) {
    case "LOW":
      return "Risque faible"
    case "MEDIUM":
      return "Prudence"
    case "HIGH":
      return "Risque important"
    default:
      return risk
  }
}

const getConfidenceLabel = (confidence: string) => {
  switch (confidence) {
    case "LOW":
      return "Faible"
    case "MEDIUM":
      return "Moyenne"
    case "HIGH":
      return "Élevée"
    default:
      return confidence
  }
}

const renderTypeIcon = (type: string) => {
  const iconClasses = "size-4 text-emerald-400"
  switch (type) {
    case "IMAGE":
      return <ImageIcon className={iconClasses} />
    case "MESSAGE":
      return <MessageSquare className={iconClasses} />
    case "LINK":
      return <Link2 className={iconClasses} />
    case "PAY_CHECK":
      return <CreditCard className={iconClasses} />
    default:
      return <Search className={iconClasses} />
  }
}

const HomeDash = () => {

  const [recentAnalyses, setRecentAnalyses] = useState<AnalysesType[]>([])
  const [stats, setStats] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<ActivityType[]>([])
  const [activityLoading, setActivityLoading] = useState(true)

  const navigate = useNavigate();

  const fetchRecentAnalyses = async () => {
    try {
      const response = await api.get('stats/recent-analyses')
      console.log(response.data)
      setRecentAnalyses(response.data)
    } catch (err) {
      console.error(`Erreur lors de la recuperation des analyses recentes`)
    }
  }

  const fetchRecentActivity = async () => {
    try {
      setActivityLoading(true)

      const response = await api.get('activity/recent')
      setRecentActivity(response.data ?? [])
    } catch (err) {
      console.error("Erreur lors de la récupération des activités récentes",err)
      setRecentActivity([])
    } finally {
      setActivityLoading(false)
    }
  }

  const fetchGlobalStats = async () => {
    try {
      const response = await api.get('stats/global')
      const formattedData = response.data.map((r : {value: string; type: statsType }) => ({
        value: r.value,
        ...STATS_CONFIG[r.type],
      }));
      setStats(formattedData)
    } catch (err) {
      console.error(`Erreur lors de la recuperation des statistiques gloables`)
    }
  }

  useEffect(() => {
    fetchRecentAnalyses()
    fetchRecentActivity()
    fetchGlobalStats()
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Vue d'ensemble de l'activité de VÉRIFIE
          </p>
        </div>

        <Button 
          className="gap-2 bg-emerald-500 font-medium text-slate-950 transition-colors hover:bg-emerald-400"
          onClick={() => navigate('keys')}
        >
          <Plus className="size-4" />
          Créer une clé
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <Card
              key={stat.title}
              className="border-slate-800 bg-[#121827] text-slate-100 shadow-none"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-400">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-semibold tracking-tight text-white">
                      {stat.value}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {stat.description}
                    </p>
                  </div>

                  <div className={`flex size-10 items-center justify-center rounded-xl border ${stat.iconColor}`}>
                    <Icon className="size-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AnalysesEvolutionChart />
        <FinancialChart />
      </div>

      {/* Analyses + Activité */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Dernières analyses */}
        <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <CardTitle className="text-lg font-semibold text-white">
                Dernières analyses
              </CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">
                Les dernières vérifications effectuées
              </p>
            </div>

            <div className="flex size-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Search className="size-4" />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-slate-800 hover:bg-transparent">
                    <TableHead className="pl-6 text-xs text-slate-400">
                      Type
                    </TableHead>
                    <TableHead className="text-xs text-slate-400">
                      Risque
                    </TableHead>
                    <TableHead className="text-xs text-slate-400">
                      Confiance
                    </TableHead>
                    <TableHead className="pr-6 text-right text-xs text-slate-400">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {recentAnalyses.map((analysis) => (
                    <TableRow 
                      key={analysis.id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <TableCell className="pl-6 font-medium">
                        <div className="flex items-center gap-2">
                          <div className="flex size-7 items-center justify-center rounded-lg bg-slate-800 border border-slate-700/60">
                            {renderTypeIcon(analysis.type)}
                          </div>
                          <span className="text-sm text-slate-200">
                            {analysis.type}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getRiskClass(
                            analysis.risk
                          )}`}
                        >
                          <span className={`size-1.5 rounded-full ${getRiskDot(analysis.risk)}`} />
                          {getRiskLabel(analysis.risk)}
                        </span>
                      </TableCell>

                      <TableCell className="text-sm text-slate-300">
                        {getConfidenceLabel(analysis.confidence)}
                      </TableCell>

                      <TableCell className="pr-6 text-right text-xs text-slate-400">
                        {formatDate(analysis.date, 'relative')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Activité récente */}
        <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
          <CardHeader className="border-b border-slate-800/80 pb-4">
            <CardTitle className="text-lg font-semibold text-white">
              Activité récente
            </CardTitle>
            <p className="mt-0.5 text-xs text-slate-400">
              Les dernières actions du système
            </p>
          </CardHeader>

          <CardContent className="pt-6">
            { activityLoading ? (
              <div className="flex min-h-55 items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="size-6 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400">
                    <p className="text-xs text-slate-500"> Chargement des activités... </p>
                  </div>
                </div>
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="flex min-h-55 flex-col items-center justify-center text-center">
                <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-slate-700/60 bg-slate-800">
                  <Activity className="size-5 text-slate-500" />
                </div>

                <p className="text-sm font-medium text-slate-300"> Aucune activité récente </p>
                <p className="mt-1 max-w-55 text-xs text-slate-500"> Les dernières actions du système apparaîtront ici. </p>
              </div>
            ) : (

            <div className="space-y-6">
              {recentActivity.map((activity, index) => {
                const Icon = ACTIVITY_CONFIG[activity.type]?.icon ?? Activity

                return (
                  <div
                    key={activity.id}
                    className="relative flex gap-3"
                  >
                    {/* Ligne verticale */}
                    {index !== recentActivity.length - 1 && (
                      <div className="absolute left-3.75 top-8 h-[calc(100%+8px)] w-px bg-slate-800" />
                    )}

                    {/* Icône */}
                    <div className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-700/60 bg-slate-800 text-emerald-400">
                      <Icon className="size-3.5" />
                    </div>

                    {/* Contenu */}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-200">
                        {activity.title}
                      </p>

                      <p className="mt-0.5 truncate font-mono text-xs text-slate-400">
                        {activity.description}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatDate(activity.time, "relative")}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
            )
          }
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default HomeDash