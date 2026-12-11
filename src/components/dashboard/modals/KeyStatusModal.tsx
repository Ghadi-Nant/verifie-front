import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { KeyRound, Loader2, ShieldAlert, CheckCircle2, Clock, Ban } from "lucide-react"
import { api } from "@/lib/api"

export type KeyStatus = "ACTIVE" | "USED" | "EXPIRED" | "REVOKED"

export interface ActivationKeyItem {
  id: string
  code: string
  status: KeyStatus
  activatedAt: string | null
  expiresAt: string | null
  activatedBy?: {
    name: string | null
    email: string | null
  } | null
}

interface KeyStatusModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  keyItem: ActivationKeyItem | null
  onSuccess: () => void
}

const STATUS_OPTIONS: {
  value: KeyStatus
  label: string
  description: string
  icon: typeof CheckCircle2
  activeClass: string
}[] = [
  {
    value: "ACTIVE",
    label: "Active",
    description: "Clé disponible et utilisable pour activer un compte",
    icon: CheckCircle2,
    activeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  },
  {
    value: "USED",
    label: "Utilisée",
    description: "Marquer manuellement la clé comme déjà consommée",
    icon: KeyRound,
    activeClass: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  },
  {
    value: "EXPIRED",
    label: "Expirée",
    description: "Clé arrivée au terme de sa validité de 30 jours",
    icon: Clock,
    activeClass: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  },
  {
    value: "REVOKED",
    label: "Révoquée",
    description: "Bloquer définitivement cette clé (annulation / fraude)",
    icon: Ban,
    activeClass: "border-red-500/40 bg-red-500/10 text-red-400",
  },
]

export function KeyStatusModal({
  open,
  onOpenChange,
  keyItem,
  onSuccess,
}: KeyStatusModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<KeyStatus>("ACTIVE")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (keyItem) {
      setSelectedStatus(keyItem.status)
      setError(null)
    }
  }, [keyItem])

  if (!keyItem) return null

  const isUnchanged = selectedStatus === keyItem.status

  const handleSave = async () => {
    if (isUnchanged || loading) return
    setLoading(true)
    setError(null)
    try {
      await api.patch(`keys/${keyItem.id}/status`, {
        status: selectedStatus,
      })
      onSuccess()
      onOpenChange(false)
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Impossible de mettre à jour le statut de la clé."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-slate-800 bg-[#121827] text-slate-100 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <KeyRound className="size-5 text-emerald-400" />
            Gérer le statut de la clé
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Code :{" "}
            <span className="font-mono font-semibold text-slate-200">
              {keyItem.code}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 py-2">
          {STATUS_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const isSelected = selectedStatus === opt.value

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedStatus(opt.value)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? opt.activeClass
                    : "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
                }`}
              >
                <Icon className="mt-0.5 size-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{opt.label}</span>
                    {keyItem.status === opt.value && (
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

          {selectedStatus === "REVOKED" && keyItem.status !== "REVOKED" && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-red-400" />
              <span>
                La révocation invalidera immédiatement l'accès premium associé à cette clé.
              </span>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isUnchanged || loading}
            className="bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}