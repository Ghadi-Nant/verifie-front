import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { FieldSet, FieldGroup, FieldLabel, Field, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { forgotPasswordSchema, type forgotPasswordData } from "@/schema/auth.schema"
import { useNavigate } from "react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { api } from "@/lib/api"

/*
 * Motif décoratif de sécurité guilloché avec les teintes émeraude sombres
 */
const guillocheStyle = {
  backgroundImage: [
    "repeating-radial-gradient(circle at 18% 28%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
    "repeating-radial-gradient(circle at 82% 72%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
  ].join(", "),
}

const ForgotPassword = () => {

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<forgotPasswordData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: '',
        }
    })

    const navigate = useNavigate();

    const onSubmit = async (data: forgotPasswordData) => {
        console.log(data)
        try {
          await api.post('auth/forgot-password', { email: data.email, clientType: 'desktop' })
          reset()
          navigate('/')
        } catch (err) {
          console.error('Erreur est survenu')
        }
    }

  return (
    <div className="grid min-h-dvh bg-[#0b0f19] text-slate-100 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* PANNEAU DE MARQUE (Gauche) */}
      <aside
        className="relative hidden overflow-hidden border-r border-emerald-950/40 bg-[#080b12] lg:block"
        aria-hidden="true"
      >
        <div className="absolute inset-0" style={guillocheStyle} />
        <div className="absolute inset-0 bg-linear-to-t from-[#0b0f19] via-[#0b0f19]/60 to-transparent" />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-8 text-emerald-400" />
            <span className="text-xl font-bold tracking-wider text-white">VÉRIFIE</span>
          </div>

          <div className="space-y-3">
            <p className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-white">
              Retrouvez l'accès à votre compte.
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Nous vous envoyons un lien sécurisé pour choisir un nouveau mot de passe.
            </p>
          </div>
        </div>
      </aside>

      {/* FORMULAIRE (Droite) */}
      <main className="flex flex-col justify-center px-5 py-10 sm:px-10 bg-[#0b0f19]">
        <div className="mx-auto flex w-full max-w-md flex-col">
          <img
            src="/logo_verifie.png"
            className="mb-8 size-16 self-center object-contain lg:self-start"
            alt="Logo VÉRIFIE"
          />

          <Card className="border-0 bg-transparent p-0 shadow-none px-0 py-4">
            <CardHeader className="flex flex-col gap-1.5 px-0 text-center lg:text-left">
              <CardTitle className="text-2xl font-semibold tracking-tight text-white">
                Mot de passe oublié ?
              </CardTitle>
              <CardDescription className="text-base text-slate-400">
                Pas d'inquiétude. Entrez votre email et nous vous enverrons un lien de réinitialisation.
              </CardDescription>
            </CardHeader>

            <CardContent className="mt-6 flex flex-col px-0">
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <FieldSet>
                        <FieldGroup className="gap-5">
                            <Field>
                                <FieldLabel htmlFor="email" className="text-slate-300">
                                  Email
                                </FieldLabel>
                                <Input
                                    {...register('email')}
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                    aria-invalid={errors.email ? "true" : "false"}
                                    placeholder="votreemail@domaine.com"
                                />
                                {errors.email && (
                                  <FieldError 
                                    errors={[errors.email]}
                                    className="text-red-400"
                                  />
                                )}
                            </Field>
                        </FieldGroup>
                    </FieldSet>

                    <Button
                        className="mt-6 mb-6 h-11 w-full cursor-pointer bg-emerald-600 text-base font-medium text-white transition-colors hover:bg-emerald-500 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        Envoyer le lien
                    </Button>

                    <p className="text-center">
                        <Link
                            className="inline-flex items-center gap-1.5 rounded-sm text-sm text-slate-400 transition-colors hover:text-emerald-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                            to='/'
                        >
                            <ArrowLeft size={16} />
                            Retour à la connexion
                        </Link>
                    </p>
                </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default ForgotPassword