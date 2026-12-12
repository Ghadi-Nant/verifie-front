import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogContent,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Plus, Key, AlertCircle, Hash } from "lucide-react"
import { FieldSet, FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { keySchema, type keyData } from "@/schema/keySchema"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"

interface KeyModalProps {
  onGenerate: (data: keyData) => void
}

const KeyModal = ({ onGenerate }: KeyModalProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch, 
    formState: { errors, isSubmitting },
  } = useForm<keyData>({
    resolver: zodResolver(keySchema),
    defaultValues: {
      expiresInDays: 30,
      customAmount: false,
      quantity: undefined,
    },
  })

  // 👇 On écoute la valeur du champ "customAmount" en temps réel
  const isCustomAmount = watch("customAmount")

  const onSubmit = async (data: keyData) => {
    await onGenerate(data)
    reset()
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button className="gap-2 bg-emerald-500 font-medium text-slate-950 transition-colors hover:bg-emerald-400">
            <Plus className="size-4" />
            Générer des clés
          </Button>
        }
      />

      <DialogContent className="border-slate-800 bg-[#121827] text-slate-100 sm:max-w-md">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Key className="size-4" />
            </div>
            <DialogTitle className="text-lg font-semibold text-white">
              Générer des clés d'accès
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-400">
            Définissez le nombre de clés et leur durée de validité.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-2">
          <FieldSet>
            <FieldGroup className="space-y-5">
              
              {/* 🎯 LE TOGGLE */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-200">Nombre personnalisé</p>
                  <p className="text-xs text-slate-500">Par défaut : 20 clés</p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input 
                    type="checkbox" 
                    className="peer sr-only"
                    {...register("customAmount")} // 👈 Enregistré directement
                  />
                  <div className="peer h-6 w-11 rounded-full bg-slate-700 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-emerald-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                </label>
              </div>

              {/* CHAMP NOMBRE (Affiché uniquement si isCustomAmount est true) */}
              {isCustomAmount && (
                <Field className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <FieldLabel className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Hash className="size-3.5 text-emerald-400" />
                    Nombre de clés à générer
                  </FieldLabel>
                  <Input
                    type="number"
                    min="1"
                    max="500"
                    placeholder="Ex: 50"
                    className="border-slate-800 bg-slate-900/60 text-slate-100 placeholder:text-slate-600 focus-visible:ring-emerald-500/50"
                    {...register("quantity", { valueAsNumber: true })}
                  />
                  {errors.quantity && (
                    <p className="flex items-center gap-1.5 text-xs text-red-400">
                      <AlertCircle className="size-3.5" />
                      <span>{errors.quantity.message}</span>
                    </p>
                  )}
                </Field>
              )}

              {/* CHAMP DURÉE DE VALIDITÉ */}
              <Field className="space-y-2">
                <FieldLabel className="text-xs font-medium text-slate-300">
                  Durée de validité (en jours)
                </FieldLabel>
                <Input
                  type="number"
                  placeholder="30"
                  className="border-slate-800 bg-slate-900/60 text-slate-100 placeholder:text-slate-600 focus-visible:ring-emerald-500/50"
                  {...register("expiresInDays", { valueAsNumber: true })}
                />
                {errors.expiresInDays && (
                  <p className="flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="size-3.5" />
                    <span>{errors.expiresInDays.message}</span>
                  </p>
                )}
              </Field>

            </FieldGroup>
          </FieldSet>

          <DialogFooter className="flex-row justify-end gap-2 border-t border-slate-800/80 pt-4">
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="border border-slate-800 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                >
                  Annuler
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-500 font-medium text-slate-950 transition-colors hover:bg-emerald-400"
            >
              {isSubmitting ? "Génération..." : "Générer les clés"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default KeyModal