import {
  ScrollText,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Loader2,
  KeyRound,
  Sparkles,
  ClockAlert,
  ShieldX,
  ScanSearch,
  LogIn,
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

type ActivityLogType =
  | 'KEY_GENERATED'
  | 'KEY_ACTIVATED'
  | 'KEY_EXPIRED'
  | 'KEY_REVOKED'
  | 'ANALYSIS'
  | 'ADMIN_LOGIN'

interface ActivityItem {
  id: string
  title: string
  type: ActivityLogType
  description: string
  createdAt: string
}

const getTypeLabel = (type: string) => {
  switch (type) {
    case 'KEY_GENERATED': return 'Clé générée'
    case 'KEY_ACTIVATED': return 'Clé activée'
    case 'KEY_EXPIRED': return 'Clé expirée'
    case 'KEY_REVOKED': return 'Clé révoquée'
    case 'ANALYSIS': return 'Analyse'
    case 'ADMIN_LOGIN': return 'Connexion admin'
    default: return type
  }
}

const getTypeBadgeClass = (type: string) => {
  switch (type) {
    case 'KEY_ACTIVATED':
    case 'KEY_GENERATED':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
    case 'KEY_EXPIRED':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-400'
    case 'KEY_REVOKED':
      return 'border-red-500/30 bg-red-500/10 text-red-400'
    case 'ANALYSIS':
      return 'border-sky-500/30 bg-sky-500/10 text-sky-400'
    case 'ADMIN_LOGIN':
      return 'border-slate-700 bg-slate-800/80 text-slate-300'
    default:
      return 'border-slate-700 bg-slate-800/50 text-slate-400'
  }
}

const renderTypeIcon = (type: string) => {
  switch (type) {
    case 'KEY_GENERATED': return <Sparkles className="size-3.5" />
    case 'KEY_ACTIVATED': return <KeyRound className="size-3.5" />
    case 'KEY_EXPIRED': return <ClockAlert className="size-3.5" />
    case 'KEY_REVOKED': return <ShieldX className="size-3.5" />
    case 'ANALYSIS': return <ScanSearch className="size-3.5" />
    case 'ADMIN_LOGIN': return <LogIn className="size-3.5" />
    default: return null
  }
}

const TYPE_OPTIONS: { value: ActivityLogType; label: string }[] = [
  { value: 'KEY_GENERATED', label: 'Clé générée' },
  { value: 'KEY_ACTIVATED', label: 'Clé activée' },
  { value: 'KEY_EXPIRED', label: 'Clé expirée' },
  { value: 'KEY_REVOKED', label: 'Clé révoquée' },
  { value: 'ANALYSIS', label: 'Analyse' },
  { value: 'ADMIN_LOGIN', label: 'Connexion admin' },
]

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

const columns: ColumnDef<typeof features, ActivityItem>[] = [
  {
    accessorKey: 'type',
    header: 'Événement',
    cell: ({ row }) => {
      const type = row.getValue('type') as string
      return (
        <div className="pl-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getTypeBadgeClass(type)}`}>
            {renderTypeIcon(type)}
            {getTypeLabel(type)}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'title',
    header: 'Titre',
    cell: ({ row }) => (
      <span className="text-sm font-medium text-slate-200">
        {row.getValue('title')}
      </span>
    ),
  },
  {
    accessorKey: 'description',
    header: 'Détails',
    cell: ({ row }) => (
      <p className="max-w-md truncate text-xs text-slate-400" title={row.getValue('description')}>
        {row.getValue('description')}
      </p>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: () => <div className="pr-4 text-right">Date</div>,
    cell: ({ row }) => (
      <div className="pr-4 text-right text-xs text-slate-400">
        {formatDate(row.getValue('createdAt'), 'full')}
      </div>
    ),
  },
]

const ActivityDash = () => {
  const [logs, setLogs] = useState<ActivityItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 50 })
  const [columnVisibility, setColumnVisibility] = useState({})
  const [typeFilter, setTypeFilter] = useState<string | null>(null)

  const requestId = useRef(0)

  const table = useTable({
    features,
    data: logs,
    columns,
    manualPagination: true,
    rowCount: total,
    state: { pagination, columnVisibility },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
  })

  const fetchLogs = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const { data } = await api.get('activity', {
        params: {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
          type: typeFilter || undefined,
        },
      })
      if (id !== requestId.current) return
      setLogs(data)
      setTotal(data.length)
      console.log(data)
    } catch (err) {
      console.error("Erreur lors de la récupération du journal d'activité", err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, typeFilter])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const toggleTypeFilter = (value: string) => {
    setTypeFilter((prev) => (prev === value ? null : value))
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Journal d'activité</h1>
        <p className="mt-1 text-sm text-slate-400">
          Traçabilité des clés, connexions et événements système
        </p>
      </div>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <ScrollText className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white">Événements enregistrés</CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">Historique chronologique des actions</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Filtre type d'événement */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <ListFilter className="size-4" />
                  {typeFilter ? getTypeLabel(typeFilter) : 'Événement'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-48 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par type</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {TYPE_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={typeFilter === opt.value}
                      onCheckedChange={() => toggleTypeFilter(opt.value)}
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
                      {column.id === 'type'
                        ? 'Événement'
                        : column.id === 'title'
                          ? 'Titre'
                          : column.id === 'description'
                            ? 'Détails'
                            : 'Date'}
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
                      Aucune activité enregistrée.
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
              sur <span className="font-medium text-slate-200">{total?.toLocaleString('fr-FR')}</span> événements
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

export default ActivityDash