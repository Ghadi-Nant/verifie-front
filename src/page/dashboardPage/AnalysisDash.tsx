import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  ShieldAlert,
  Image as ImageIcon,
  MessageSquare,
  Link2,
  CreditCard,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ListFilter,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

import { useCallback, useEffect, useRef, useState } from "react"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/formatDay"

import {
  useTable, tableFeatures, rowPaginationFeature, columnVisibilityFeature,
  createPaginatedRowModel, flexRender, type ColumnDef,
} from '@tanstack/react-table'

type StatType = 'TOTAL' | 'LOW' | 'MEDIUM' | 'HIGH'

interface AnalysesType {
  id: string
  type: string
  risk: string
  confidence: string 
  date: string
}

const STATS_CONFIG = {
  TOTAL: { title: "Total des analyses", description: "Toutes les vérifications", icon: Activity, iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  LOW: { title: "Risque faible", description: "Analyses classées faibles", icon: CheckCircle2, iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  MEDIUM: { title: "Prudence", description: "Analyses nécessitant une vigilance", icon: AlertTriangle, iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  HIGH: { title: "Risque important", description: "Analyses présentant des signaux", icon: ShieldAlert, iconColor: "text-red-400 bg-red-500/10 border-red-500/20" },
}

const getRiskClass = (risk: string) => {
  switch (risk) {
    case "LOW": return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    case "MEDIUM": return "border-amber-500/30 bg-amber-500/10 text-amber-400"
    case "HIGH": return "border-red-500/30 bg-red-500/10 text-red-400"
    default: return "border-slate-700 bg-slate-800/50 text-slate-400"
  }
}
const getRiskDot = (risk: string) => {
  switch (risk) {
    case "LOW": return "bg-emerald-400"
    case "MEDIUM": return "bg-amber-400"
    case "HIGH": return "bg-red-400"
    default: return "bg-slate-400"
  }
}
const getRiskLabel = (risk: string) => {
  switch (risk) {
    case "LOW": return "Risque faible"
    case "MEDIUM": return "Prudence"
    case "HIGH": return "Risque important"
    default: return risk
  }
}
const getConfidenceLabel = (confidence: string) => {
  switch (confidence) {
    case "LOW": return "Faible"
    case "MEDIUM": return "Moyenne"
    case "HIGH": return "Élevée"
    default: return confidence
  }
}
const getTypeLabel = (type: string) => {
  switch (type) {
    case "IMAGE": return "Image"
    case "MESSAGE": return "Message"
    case "LINK": return "Lien"
    case "PAY_CHECK": return "Paiement"
    default: return type
  }
}
const renderTypeIcon = (type: string) => {
  const c = "size-4 text-emerald-400"
  switch (type) {
    case "IMAGE": return <ImageIcon className={c} />
    case "MESSAGE": return <MessageSquare className={c} />
    case "LINK": return <Link2 className={c} />
    case "PAY_CHECK": return <CreditCard className={c} />
    default: return null
  }
}

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

const columns: ColumnDef<typeof features, AnalysesType>[] = [
  {
    accessorKey: 'id',
    header: 'Référence',
    cell: ({ row }) => (
      <span className="pl-2 font-mono text-xs text-slate-400">
        {(row.getValue('id') as string).slice(0, 8)}… 
      </span>
    ),
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
      const type = row.getValue('type') as string
      return (
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg border border-slate-700/60 bg-slate-800">
            {renderTypeIcon(type)}
          </div>
          <span className="text-sm font-medium text-slate-200">{getTypeLabel(type)}</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'risk',
    header: 'Niveau de risque',
    cell: ({ row }) => {
      const risk = row.getValue('risk') as string
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getRiskClass(risk)}`}>
          <span className={`size-1.5 rounded-full ${getRiskDot(risk)}`} />
          {getRiskLabel(risk)}
        </span>
      )
    },
  },
  {
    accessorKey: 'confidence',
    header: 'Confiance',
    cell: ({ row }) => (
      <span className="text-sm text-slate-300">{getConfidenceLabel(row.getValue('confidence'))}</span>
    ),
  },
  {
    accessorKey: 'date',
    header: () => <div className="pr-4 text-right">Date</div>,
    cell: ({ row }) => (
      <div className="pr-4 text-right text-xs text-slate-400">
        {formatDate(row.getValue('date'), 'full')}
      </div>
    ),
  },
]

const TYPE_OPTIONS = [
  { value: 'IMAGE', label: 'Image' },
  { value: 'LINK', label: 'Lien' },
  { value: 'MESSAGE', label: 'Message' },
  { value: 'PAY_CHECK', label: 'Paiement' },
]
const RISK_OPTIONS = [
  { value: 'LOW', label: 'Risque faible' },
  { value: 'MEDIUM', label: 'Prudence' },
  { value: 'HIGH', label: 'Risque important' },
]

const AnalysisDash = () => {
  const [analyses, setAnalyses] = useState<AnalysesType[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any[]>([])

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 100 })
  const [columnVisibility, setColumnVisibility] = useState({})

  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [riskFilter, setRiskFilter] = useState<string | null>(null)

  const requestId = useRef(0)

  const table = useTable({
    features,
    data: analyses,
    columns,
    manualPagination: true,
    rowCount: total,
    state: { pagination, columnVisibility },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
  })

  const fetchAnalyses = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const { data } = await api.get('history', {
        params: {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
          type: typeFilter || undefined,
          risk: riskFilter || undefined,
        },
      })
      if (id !== requestId.current) return
      setAnalyses(data.data)
      setTotal(data.total)
    } catch (err) {
      console.error("Erreur lors de la récupération des historiques d'analyses", err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, typeFilter, riskFilter])

  const fetchStats = async () => {
    try {
      const response = await api.get('stats/analyses')
      const formattedData = response.data.map((r: { type: StatType; value: string }) => ({
        value: r.value,
        ...STATS_CONFIG[r.type],
      }))
      setStats(formattedData)
    } catch (err) {
      console.error('Erreur lors de la récupération des statistiques.')
    }
  }

  useEffect(() => { fetchAnalyses() }, [fetchAnalyses])
  useEffect(() => { fetchStats() }, [])

  const toggleFilter = (
    current: string | null,
    value: string,
    setter: (v: string | null) => void,
  ) => {
    setter(current === value ? null : value)
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Analyses</h1>
        <p className="mt-1 text-sm text-slate-400">
          Vue d'ensemble des vérifications effectuées sur VÉRIFIE
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-400">{stat.title}</p>
                    <p className="text-3xl font-semibold tracking-tight text-white">{stat.value ?? '0'}</p>
                    <p className="text-[11px] text-slate-500">{stat.description}</p>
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

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <FileSearch className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white">Historique des analyses</CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">Liste des vérifications réalisées</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Filtre type */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <ListFilter className="size-4" />
                  {typeFilter ? getTypeLabel(typeFilter) : 'Type'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-44 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par type</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {TYPE_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={typeFilter === opt.value}
                      onCheckedChange={() => toggleFilter(typeFilter, opt.value, setTypeFilter)}
                    >
                      {opt.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Filtre risque */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <ShieldAlert className="size-4" />
                  {riskFilter ? getRiskLabel(riskFilter) : 'Risque'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-44 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par risque</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {RISK_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={riskFilter === opt.value}
                      onCheckedChange={() => toggleFilter(riskFilter, opt.value, setRiskFilter)}
                    >
                      {opt.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Colonnes */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <Columns3 className="size-4" />
                  Colonnes
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-48 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Colonnes visibles</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {table.getAllColumns().filter((c) => c.getCanHide()).map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="cursor-pointer capitalize focus:bg-slate-800 focus:text-white"
                      checked={column.getIsVisible()}
                      onCheckedChange={(v) => column.toggleVisibility(!!v)}
                    >
                      {column.id === 'id' ? 'Référence' : column.id === 'date' ? 'Date' : column.id}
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

          <div className={`overflow-x-auto transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-b border-slate-800 hover:bg-transparent">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="text-xs text-slate-400">
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30">
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center text-slate-500">
                      Aucune analyse trouvée.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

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
              sur <span className="font-medium text-slate-200">{total.toLocaleString('fr-FR')}</span> analyses
            </div>

            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}
                className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40">
                <ChevronLeft className="mr-1 size-4" /> Précédent
              </Button>
              <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}
                className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40">
                Suivant <ChevronRight className="ml-1 size-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AnalysisDash