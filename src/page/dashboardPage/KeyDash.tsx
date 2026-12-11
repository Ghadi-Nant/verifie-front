import {
  CheckCircle2,
  Clock3,
  KeyRound,
  Smartphone,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Search,
  Loader2,
  AlertCircle,
  Ban,
  SlidersHorizontal,
  ShieldAlert,
  Clock,
  X,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import KeyModal from "@/components/dashboard/modals/KeyModal"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { api } from "@/lib/api"
import { useCallback, useEffect, useRef, useState } from "react"
import { formatDate } from "@/lib/formatDay"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

import {
  useTable,
  tableFeatures,
  rowPaginationFeature,
  columnVisibilityFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  createPaginatedRowModel,
  createFilteredRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table"

type KeyStatus = "ACTIVE" | "USED" | "EXPIRED" | "REVOKED"

interface Keys {
  id: string
  code: string
  status: KeyStatus | string
  device?: string | null
  createdAt: string
  expiresAt?: string | null
}

type StatType = "TOTAL" | "ACTIVE" | "USED" | "EXPIRED" | "REVOKED"

interface Progression {
  jobId: string | null
  status: string
  progress: number
  total: number
}

const STATS_CONFIG = {
  TOTAL: {
    title: "Total des clés",
    description: "Clés générées",
    icon: KeyRound,
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  ACTIVE: {
    title: "Clés actives",
    description: "Disponibles à l'activation",
    icon: CheckCircle2,
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  USED: {
    title: "Clés utilisées",
    description: "Associées à un appareil",
    icon: Smartphone,
    iconColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  EXPIRED: {
    title: "Clés expirées",
    description: "Non utilisables",
    icon: Clock3,
    iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  REVOKED: {
    title: "Clés révoquées",
    description: "Désactivées manuellement",
    icon: Ban,
    iconColor: "text-red-400 bg-red-500/10 border-red-500/20",
  },
}

const STATUS_OPTIONS: {
  value: KeyStatus
  label: string
  description: string
  icon: typeof CheckCircle2
  selectedClass: string
}[] = [
  {
    value: "ACTIVE",
    label: "Active",
    description: "Clé disponible et utilisable pour activer un compte",
    icon: CheckCircle2,
    selectedClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  },
  {
    value: "USED",
    label: "Utilisée",
    description: "Marquer manuellement la clé comme déjà consommée",
    icon: Smartphone,
    selectedClass: "border-blue-500/40 bg-blue-500/10 text-blue-400",
  },
  {
    value: "EXPIRED",
    label: "Expirée",
    description: "Clé arrivée au terme de sa validité",
    icon: Clock,
    selectedClass: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  },
  {
    value: "REVOKED",
    label: "Révoquée",
    description: "Bloquer définitivement cette clé (annulation / fraude)",
    icon: Ban,
    selectedClass: "border-red-500/40 bg-red-500/10 text-red-400",
  },
]

const getStatusClass = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    case "USED":
      return "border-blue-500/30 bg-blue-500/10 text-blue-400"
    case "EXPIRED":
      return "border-amber-500/30 bg-amber-500/10 text-amber-400"
    case "REVOKED":
      return "border-red-500/30 bg-red-500/10 text-red-400"
    default:
      return "border-slate-700 bg-slate-800/50 text-slate-400"
  }
}

const getStatusDot = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-400"
    case "USED":
      return "bg-blue-400"
    case "EXPIRED":
      return "bg-amber-400"
    case "REVOKED":
      return "bg-red-400"
    default:
      return "bg-slate-400"
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return "Active"
    case "USED":
      return "Utilisée"
    case "EXPIRED":
      return "Expirée"
    case "REVOKED":
      return "Révoquée"
    default:
      return status
  }
}

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  filteredRowModel: createFilteredRowModel(),
})

const KeyDash = () => {
  const [keys, setKeys] = useState<Keys[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [stats, setStats] = useState<any[]>([])

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 100 })
  const [columnVisibility, setColumnVisibility] = useState({})
  const [globalFilter, setGlobalFilter] = useState("")

  // États du modal de changement de statut
  const [selectedKey, setSelectedKey] = useState<Keys | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<KeyStatus>("ACTIVE")
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const [generation, setGeneration] = useState<Progression & { error?: string | null }>({
    jobId: null,
    status: "idle",
    progress: 0,
    total: 0,
  })

  const requestId = useRef(0)

  const openStatusModal = useCallback((keyItem: Keys) => {
    setSelectedKey(keyItem)
    setSelectedStatus((keyItem.status as KeyStatus) || "ACTIVE")
    setStatusError(null)
  }, [])

  const closeStatusModal = useCallback(() => {
    if (updatingStatus) return
    setSelectedKey(null)
    setStatusError(null)
  }, [updatingStatus])

  const columns: ColumnDef<typeof features, Keys>[] = [
    {
      accessorKey: "code",
      header: "Clé",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 pl-2">
          <KeyRound className="size-4 text-emerald-400" />
          <span className="font-mono font-semibold text-slate-200">
            {row.getValue("code")}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusClass(
              status
            )}`}
          >
            <span className={`size-1.5 rounded-full ${getStatusDot(status)}`} />
            {getStatusLabel(status)}
          </span>
        )
      },
    },
    {
      accessorKey: "device",
      header: "Appareil",
      cell: ({ row }) => (
        <span className="text-sm text-slate-300">
          {(row.getValue("device") as string) || "-"}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Créée le",
      cell: ({ row }) => {
        const createdAt = row.getValue("createdAt") as string | null | undefined
        return (
          <span className="text-xs text-slate-400">
            {createdAt ? formatDate(createdAt, "full") : "-"}
          </span>
        )
      },
    },
    {
      accessorKey: "expiresAt",
      header: "Expiration",
      cell: ({ row }) => {
        const expiresAt = row.getValue("expiresAt") as string | null | undefined
        return (
          <span className="text-xs text-slate-400">
            {expiresAt ? formatDate(expiresAt, "relative") : "Non activée"}
          </span>
        )
      },
    },
    {
      id: "actions",
      enableHiding: false,
      header: () => <div className="pr-4 text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="pr-4 text-right">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openStatusModal(row.original)}
            className="h-8 gap-1.5 border-slate-800 bg-slate-900/60 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <SlidersHorizontal className="size-3.5 text-emerald-400" />
            Statut
          </Button>
        </div>
      ),
    },
  ]

  const table = useTable({
    features,
    data: keys,
    manualPagination: true,
    manualFiltering: true,
    rowCount: total,
    columns,
    state: {
      pagination,
      columnVisibility,
      globalFilter,
    },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
  })

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(globalFilter)
      setPagination((p) => ({
        ...p,
        pageIndex: 0,
      }))
    }, 400)
    return () => clearTimeout(t)
  }, [globalFilter])

  const fetchKeys = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const { data } = await api.get("admin/keys", {
        params: {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
          search: debouncedSearch || undefined,
        },
      })
      if (id !== requestId.current) return
      setKeys(data.data ?? [])
      setTotal(Number(data.total ?? 0))
    } catch (err) {
      console.error("Erreur lors de la récupération des clés", err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, debouncedSearch])

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get("stats/keys")
      const formattedStats = response.data.map((item: { type: StatType; value: string }) => ({
        value: item.value,
        ...STATS_CONFIG[item.type],
      }))
      setStats(formattedStats)
    } catch (err) {
      console.error("Erreur lors de la récupération des statistiques.")
    }
  }, [])

  const handleUpdateKeyStatus = async () => {
    if (!selectedKey?.id || updatingStatus || selectedStatus === selectedKey.status) return
    console.log(selectedKey)

    setUpdatingStatus(true)
    setStatusError(null)
    try {
      await api.patch(`admin/keys/${selectedKey.id}/status`, {
        status: selectedStatus,
      })
      setSelectedKey(null)
      await Promise.all([fetchKeys(), fetchStats()])
    } catch (err: any) {
      setStatusError(
        err?.response?.data?.message ||
          "Impossible de mettre à jour le statut de la clé."
      )
    } finally {
      setUpdatingStatus(false)
    }
  }

  const onCreate = async (data: any) => {
    try {
      const response = await api.post("admin/keys", data)
      const { jobId, total } = response.data

      setGeneration({
        jobId,
        status: "waiting",
        progress: 0,
        total: Number(total ?? 0),
        error: null,
      })
    } catch (err) {
      console.error("Erreur lors de la génération des clés", err)
      setGeneration((prev) => ({
        ...prev,
        status: "failed",
        error: "Impossible de lancer la génération",
      }))
    }
  }

  useEffect(() => {
    fetchKeys()
  }, [fetchKeys])

  useEffect(() => {
    fetchStats()

    const jobId = generation.jobId
    if (!jobId) return

    let cancelled = false
    let timeout: ReturnType<typeof setTimeout>

    const poll = async () => {
      try {
        const { data: job } = await api.get(`admin/keys/generation/${jobId}`)
        if (cancelled) return

        const status = String(job.status).toLocaleLowerCase()
        const total = Number(job.data?.total ?? 0)

        if (status === "completed") {
          setGeneration({
            jobId,
            status,
            progress: 100,
            total,
            error: null,
          })
          await Promise.all([fetchKeys(), fetchStats()])
          return
        }

        if (status === "failed") {
          setGeneration({
            jobId,
            status,
            progress: Number(job.progress ?? 0),
            total,
            error: job.failedResason ?? "La génération a échoué",
          })
          return
        }

        setGeneration({
          jobId,
          status,
          progress: Number(job.progress ?? 0),
          total,
          error: null,
        })
        timeout = setTimeout(poll, 800)
      } catch (err) {
        if (cancelled) return
        console.error("Erreur lors du suivi de la génération", err)
        setGeneration((prev) => ({
          ...prev,
          status: "failed",
          error: "Connexion perdue pendant le suivi.",
        }))
      }
    }

    poll()

    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [generation.jobId, fetchKeys, fetchStats])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Clés d'activation
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Gérez et consultez les clés d'activation de VÉRIFIE
          </p>
        </div>

        <KeyModal onGenerate={onCreate} />
      </div>

      {/* Progression de la génération */}
      {generation.status !== "idle" && (() => {
        const isQueued = ["waiting", "delayed", "prioritized"].includes(generation.status)
        const isDone = generation.status === "completed"
        const isFailed = generation.status === "failed"

        const border = isFailed
          ? "border-red-500/30"
          : isDone
            ? "border-emerald-500/40"
            : "border-emerald-500/20"

        return (
          <Card className={`${border} bg-[#121827] text-slate-100 shadow-none`}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {isFailed ? (
                    <AlertCircle className="size-5 text-red-400" />
                  ) : isDone ? (
                    <CheckCircle2 className="size-5 text-emerald-400" />
                  ) : (
                    <Loader2 className="size-5 animate-spin text-emerald-400" />
                  )}

                  <div>
                    <p className="text-sm font-medium text-white">
                      {isFailed
                        ? "Échec de la génération"
                        : isDone
                          ? "Génération terminée"
                          : "Génération des clés"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {isFailed
                        ? generation.error
                        : isDone
                          ? `${generation.total.toLocaleString("fr-FR")} clés créées`
                          : isQueued
                            ? "En file d'attente..."
                            : "Génération en cours..."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {!isFailed && (
                    <span className="text-lg font-semibold text-emerald-400">
                      {Math.round(generation.progress)}%
                    </span>
                  )}
                  {(isDone || isFailed) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-slate-400 hover:bg-slate-800 hover:text-white"
                      onClick={() =>
                        setGeneration({ jobId: null, status: "idle", progress: 0, total: 0, error: null })
                      }
                    >
                      Fermer
                    </Button>
                  )}
                </div>
              </div>

              {!isFailed && (
                <>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${generation.progress}%` }}
                    />
                  </div>

                  {generation.total > 0 && !isDone && (
                    <p className="mt-2 text-right text-xs text-slate-500">
                      {Math.round((generation.progress / 100) * generation.total).toLocaleString("fr-FR")}
                      {" / "}
                      {generation.total.toLocaleString("fr-FR")} clés
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )
      })()}

      {/* Statistiques */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
        {stats.map((stat: any) => {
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
                      {stat.value ?? "0"}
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

      {/* Tableau avec fonctionnalités TanStack v9 */}
      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="size-5" />
            </div>

            <div>
              <CardTitle className="text-lg font-semibold text-white">
                Toutes les clés
              </CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">
                Visualisation des clés générées et de leur état actuel
              </p>
            </div>
          </div>

          {/* Barre d'outils : Champ de Recherche & Menu Colonnes */}
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input
                placeholder="Rechercher une clé, appareil..."
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="h-9 w-full border-slate-800 bg-slate-900/60 pl-9 text-xs text-slate-200 placeholder:text-slate-500 focus-visible:ring-emerald-500"
              />
            </div>

            {/* Menu de Masquage de Colonnes */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <Columns3 className="size-4" />
                    Colonnes
                  </Button>
                }
              />
              <DropdownMenuContent
                align="end"
                className="w-48 border-slate-800 bg-[#121827] text-slate-200"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">
                    Colonnes visibles
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="cursor-pointer capitalize focus:bg-slate-800 focus:text-white"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                      >
                        {column.id === "createdAt"
                          ? "Créée le"
                          : column.id === "expiresAt"
                            ? "Expiration"
                            : column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="relative p-0">
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#121827]/60">
              <Loader2 className="size-6 animate-spin text-emerald-400" />
            </div>
          )}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b border-slate-800 hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="text-xs text-slate-400">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-slate-500"
                    >
                      Aucune clé trouvée.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Barre de Pagination */}
          <div className="flex items-center justify-between border-t border-slate-800/80 px-6 py-4">
            <div className="text-xs text-slate-400">
              Affichage de{" "}
              <span className="font-medium text-slate-200">
                {total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1}
              </span>{" "}
              à{" "}
              <span className="font-medium text-slate-200">
                {Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)}
              </span>{" "}
              sur{" "}
              <span className="font-medium text-slate-200">
                {total.toLocaleString("fr-FR")}
              </span>{" "}
              clés
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="mr-1 size-4" />
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              >
                Suivant
                <ChevronRight className="ml-1 size-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal de modification du statut de la clé */}
      {selectedKey && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={closeStatusModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#121827] p-6 text-slate-100 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                  <KeyRound className="size-4 text-emerald-400" />
                  Modifier le statut de la clé
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Clé :{" "}
                  <span className="font-mono font-semibold text-slate-200">
                    {selectedKey.code}
                  </span>
                  {selectedKey.id && (
                    <span className="ml-2 font-mono text-[11px] text-slate-500">
                      ({selectedKey.id.slice(0, 8)}…)
                    </span>
                  )}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={closeStatusModal}
                disabled={updatingStatus}
                className="size-8 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="mt-4 space-y-2.5">
              {STATUS_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const isSelected = selectedStatus === opt.value
                const isCurrent = selectedKey.status === opt.value

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedStatus(opt.value)}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? opt.selectedClass
                        : "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon className="mt-0.5 size-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{opt.label}</span>
                        {isCurrent && (
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                            Actuel
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs opacity-80">{opt.description}</p>
                    </div>
                  </button>
                )
              })}

              {selectedStatus === "REVOKED" && selectedKey.status !== "REVOKED" && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-red-400" />
                  <span>
                    La révocation désactivera l'utilisation de cette clé.
                  </span>
                </div>
              )}

              {statusError && (
                <p className="text-xs text-red-400">{statusError}</p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-800/80 pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeStatusModal}
                disabled={updatingStatus}
                className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Annuler
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleUpdateKeyStatus}
                disabled={
                  updatingStatus ||
                  !selectedKey?.id ||
                  selectedStatus === selectedKey.status
                }
                className="bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                {updatingStatus && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                Enregistrer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default KeyDash