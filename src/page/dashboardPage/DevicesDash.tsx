import {
  Smartphone,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Ban,
  Fingerprint,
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

interface DeviceItem {
  id: string
  fingerprint: string
  isActive: boolean
  lastActiveAt: string
  createdAt: string
  analysesCount?: number
  user?: {
    id: string
    name: string | null
    email: string | null
  } | null
}

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

const columns: ColumnDef<typeof features, DeviceItem>[] = [
  {
    accessorKey: 'fingerprint',
    header: 'Empreinte appareil',
    cell: ({ row }) => {
      const fp = row.getValue('fingerprint') as string
      return (
        <div className="flex items-center gap-2.5 pl-2">
          <div className="flex size-7 items-center justify-center rounded-lg border border-slate-700/60 bg-slate-800 text-emerald-400">
            <Fingerprint className="size-4" />
          </div>
          <span className="font-mono text-xs text-slate-200" title={fp}>
            {fp.length > 16 ? `${fp.slice(0, 16)}…` : fp}
          </span>
        </div>
      )
    },
  },
  {
    id: 'owner',
    header: 'Compte lié',
    cell: ({ row }) => {
      const owner = row.original.user
      if (!owner) {
        return <span className="text-xs italic text-slate-500">Anonyme / Freemium</span>
      }
      return (
        <div className="text-xs">
          <p className="font-medium text-slate-200">{owner.name || 'Sans nom'}</p>
          {owner.email && <p className="text-slate-400">{owner.email}</p>}
        </div>
      )
    },
  },
  {
    accessorKey: 'isActive',
    header: 'État',
    cell: ({ row }) => {
      const active = row.getValue('isActive') as boolean
      return active ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="size-3.5" />
          Actif
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-400">
          <Ban className="size-3.5" />
          Bloqué
        </span>
      )
    },
  },
  {
    accessorKey: 'analysesCount',
    header: 'Analyses',
    cell: ({ row }) => (
      <span className="text-sm font-medium text-slate-300">
        {(row.original.analysesCount ?? 0).toLocaleString('fr-FR')}
      </span>
    ),
  },
  {
    accessorKey: 'lastActiveAt',
    header: () => <div className="pr-4 text-right">Dernière activité</div>,
    cell: ({ row }) => (
      <div className="pr-4 text-right text-xs text-slate-400">
        {formatDate(row.getValue('lastActiveAt'), 'full')}
      </div>
    ),
  },
]

const STATE_OPTIONS = [
  { value: 'true', label: 'Actif' },
  { value: 'false', label: 'Bloqué' },
]

const DevicesDash = () => {
  const [devices, setDevices] = useState<DeviceItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 50 })
  const [columnVisibility, setColumnVisibility] = useState({})
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  const requestId = useRef(0)

  const table = useTable({
    features,
    data: devices,
    columns,
    manualPagination: true,
    rowCount: total,
    state: { pagination, columnVisibility },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
  })

  const fetchDevices = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const { data } = await api.get('devices', {
        params: {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
          isActive: statusFilter ?? undefined,
        },
      })
      if (id !== requestId.current) return
      setDevices(data.data)
      setTotal(data.total)
    } catch (err) {
      console.error('Erreur lors de la récupération des appareils', err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, statusFilter])

  useEffect(() => { fetchDevices() }, [fetchDevices])

  const toggleStatusFilter = (value: string) => {
    setStatusFilter((prev) => (prev === value ? null : value))
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Appareils</h1>
        <p className="mt-1 text-sm text-slate-400">
          Terminaux mobiles identifiés et suivi des vérifications
        </p>
      </div>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Smartphone className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white">Appareils enregistrés</CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">Empreintes, comptes associés et activité</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Filtre état */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <CheckCircle2 className="size-4" />
                  {statusFilter === 'true' ? 'Actif' : statusFilter === 'false' ? 'Bloqué' : 'État'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-44 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par état</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {STATE_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={statusFilter === opt.value}
                      onCheckedChange={() => toggleStatusFilter(opt.value)}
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
                      {column.id === 'fingerprint'
                        ? 'Empreinte'
                        : column.id === 'owner'
                          ? 'Compte lié'
                          : column.id === 'isActive'
                            ? 'État'
                            : column.id === 'analysesCount'
                              ? 'Analyses'
                              : 'Dernière activité'}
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
                      Aucun appareil trouvé.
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
              sur <span className="font-medium text-slate-200">{total.toLocaleString('fr-FR')}</span> appareils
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

export default DevicesDash