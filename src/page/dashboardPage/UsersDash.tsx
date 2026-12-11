import {
  Users,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Shield,
  UserCheck,
  UserX,
  Mail,
  Phone,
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

interface UserItem {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  isActive: boolean
  userRole: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  createdAt: string
  analysesCount?: number
  keysCount?: number
}

const getRoleLabel = (role: string) => {
  switch (role) {
    case 'ADMIN': return 'Administrateur'
    case 'SUPER_ADMIN': return 'Administrateur'
    case 'USER': return 'Utilisateur'
    default: return role
  }
}

const getRoleBadgeClass = (role: string) => {
  switch (role) {
    case 'ADMIN':
    case 'SUPER_ADMIN':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
    default:
      return 'border-slate-700 bg-slate-800/70 text-slate-300'
  }
}

const getInitials = (name?: string | null, email?: string | null) => {
  const source = (name ?? email ?? '?').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

const columns: ColumnDef<typeof features, UserItem>[] = [
  {
    accessorKey: 'name',
    header: 'Utilisateur',
    cell: ({ row }) => {
      const u = row.original
      return (
        <div className="flex items-center gap-3 pl-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-xs font-semibold text-emerald-400">
            {getInitials(u.name, u.email)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-200">
              {u.name || 'Sans nom'}
            </p>
            <p className="font-mono text-[11px] text-slate-500">
              {u.id.slice(0, 8)}…
            </p>
          </div>
        </div>
      )
    },
  },
  {
    id: 'contact',
    header: 'Contact',
    cell: ({ row }) => {
      const { email, phone } = row.original
      return (
        <div className="space-y-1 text-xs text-slate-300">
          {email && (
            <div className="flex items-center gap-1.5">
              <Mail className="size-3.5 text-slate-500" />
              <span className="truncate">{email}</span>
            </div>
          )}
          {phone && (
            <div className="flex items-center gap-1.5 text-slate-400">
              <Phone className="size-3.5 text-slate-500" />
              <span>{phone}</span>
            </div>
          )}
          {!email && !phone && <span className="text-slate-500">—</span>}
        </div>
      )
    },
  },
  {
    accessorKey: 'userRole',
    header: 'Rôle',
    cell: ({ row }) => {
      const role = row.getValue('userRole') as string
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getRoleBadgeClass(role)}`}>
          {(role === 'ADMIN' || role === 'SUPER_ADMIN') && <Shield className="size-3" />}
          {getRoleLabel(role)}
        </span>
      )
    },
  },
  {
    accessorKey: 'isActive',
    header: 'Statut',
    cell: ({ row }) => {
      const active = row.getValue('isActive') as boolean
      return active ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
          <UserCheck className="size-3.5" />
          Actif
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-400">
          <UserX className="size-3.5" />
          Suspendu
        </span>
      )
    },
  },
  /*{
    accessorKey: 'analysesCount',
    header: 'Analyses',
    cell: ({ row }) => (
      <span className="text-sm font-medium text-slate-300">
        {(row.original.analysesCount ?? 0).toLocaleString('fr-FR')}
      </span>
    ),
  },*/
  {
    accessorKey: 'createdAt',
    header: () => <div className="pr-4 text-right">Inscription</div>,
    cell: ({ row }) => (
      <div className="pr-4 text-right text-xs text-slate-400">
        {formatDate(row.getValue('createdAt'), 'full')}
      </div>
    ),
  },
]

const ROLE_OPTIONS = [
  { value: 'USER', label: 'Utilisateur' },
  { value: 'ADMIN', label: 'Administrateur' },
]

const STATUS_OPTIONS = [
  { value: 'true', label: 'Actif' },
  { value: 'false', label: 'Suspendu' },
]

const UsersDash = () => {
  const [users, setUsers] = useState<UserItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 50 })
  const [columnVisibility, setColumnVisibility] = useState({})

  const [roleFilter, setRoleFilter] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  const requestId = useRef(0)

  const table = useTable({
    features,
    data: users,
    columns,
    manualPagination: true,
    rowCount: total,
    state: { pagination, columnVisibility },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
  })

  const fetchUsers = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const { data } = await api.get('users', {
        params: {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
          role: roleFilter || undefined,
          isActive: statusFilter ?? undefined,
        },
      })
      if (id !== requestId.current) return
      setUsers(data)
      setTotal(data.length)
      console.log(data)
    } catch (err) {
      console.error('Erreur lors de la récupération des utilisateurs', err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, roleFilter, statusFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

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
        <h1 className="text-2xl font-bold tracking-tight text-white">Utilisateurs</h1>
        <p className="mt-1 text-sm text-slate-400">
          Comptes enregistrés et accès sur VÉRIFIE
        </p>
      </div>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Users className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white">Liste des utilisateurs</CardTitle>
              <p className="mt-0.5 text-xs text-slate-400">Rôles, statuts de compte et activité</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Filtre rôle */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <Shield className="size-4" />
                  {roleFilter ? getRoleLabel(roleFilter) : 'Rôle'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-44 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par rôle</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {ROLE_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={roleFilter === opt.value}
                      onCheckedChange={() => toggleFilter(roleFilter, opt.value, setRoleFilter)}
                    >
                      {opt.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Filtre statut */}
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white">
                  <UserCheck className="size-4" />
                  {statusFilter === 'true' ? 'Actif' : statusFilter === 'false' ? 'Suspendu' : 'Statut'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-44 border-slate-800 bg-[#121827] text-slate-200">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-slate-400">Filtrer par statut</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-800" />
                  {STATUS_OPTIONS.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      className="cursor-pointer focus:bg-slate-800 focus:text-white"
                      checked={statusFilter === opt.value}
                      onCheckedChange={() => toggleFilter(statusFilter, opt.value, setStatusFilter)}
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
                      {column.id === 'name'
                        ? 'Utilisateur'
                        : column.id === 'contact'
                          ? 'Contact'
                          : column.id === 'userRole'
                            ? 'Rôle'
                            : column.id === 'isActive'
                              ? 'Statut'
                              : column.id === 'analysesCount'
                                ? 'Analyses'
                                : 'Inscription'}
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
                      Aucun utilisateur trouvé.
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
              sur <span className="font-medium text-slate-200">{total?.toLocaleString('fr-FR')}</span> utilisateurs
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

export default UsersDash