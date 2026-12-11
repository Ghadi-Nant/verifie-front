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
import { Plus, Key, AlertCircle } from "lucide-react"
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
    formState: { errors, isSubmitting },
  } = useForm<keyData>({
    resolver: zodResolver(keySchema),
    defaultValues: {
      expiresInDays: 30,
    },
  })

  const onSubmit = async (data: keyData) => {
    //console.log(data)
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
              Générer une clé d'accès
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-400">
            Définissez les paramètres d'expiration pour la nouvelle clé d'activation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-2">
          <FieldSet>
            <FieldGroup>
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
              {isSubmitting ? "Génération..." : "Générer la clé"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default KeyModal