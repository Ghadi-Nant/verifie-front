import { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { FieldSet, FieldGroup, FieldLabel, Field, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { registerSchema, type registerData } from "@/schema/auth.schema"
import { useNavigate } from "react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { Eye, EyeOff, ShieldCheck } from "lucide-react"

/*
 * Motif décoratif de sécurité guilloché avec les teintes émeraude sombres
 */
const guillocheStyle = {
  backgroundImage: [
    "repeating-radial-gradient(circle at 18% 28%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
    "repeating-radial-gradient(circle at 82% 72%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
  ].join(", "),
}

const toggleClass =
  "absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-500"

const Register = () => {

    const [pass, setPass] = useState(false);
    const [confPass, setConfPass] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        watch,
    } = useForm<registerData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        }
    })

    const pwd = watch('password');
    const confPwd = watch('confirmPassword');

    const navigate = useNavigate();

    const onSubmit = (data: registerData) => {
        const {confirmPassword, ...dataToSend} = data;
        console.log(dataToSend)
        reset()
        navigate('/')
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
              Créez votre accès administrateur.
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Quelques informations suffisent pour configurer votre compte de gestion.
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
                Inscription administrateur
              </CardTitle>
              <CardDescription className="text-base text-slate-400">
                Remplissez les champs pour créer votre compte.
              </CardDescription>
            </CardHeader>

            <CardContent className="mt-6 flex flex-col px-0">
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <FieldSet>
                        <FieldGroup className="gap-5">
                            {/* NOM */}
                            <Field>
                                <FieldLabel htmlFor="name" className="text-slate-300">
                                  Nom
                                </FieldLabel>
                                <Input
                                    {...register('name')}
                                    id="name"
                                    autoComplete="name"
                                    className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                    aria-invalid={errors.name ? "true" : "false"}
                                    placeholder="Votre nom complet"
                                />
                                {errors.name && (
                                  <FieldError 
                                    errors={[errors.name]}
                                    className="text-red-400"
                                  />
                                )}
                            </Field>

                            {/* EMAIL */}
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
                                <div className="relative">
                                    <Input
                                        type={pass ? 'text' : 'password'}
                                        {...register('password')}
                                        id="password"
                                        autoComplete="new-password"
                                        className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 pr-11 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                        placeholder="••••••••"
                                        aria-invalid={errors.password ? 'true' : 'false'}
                                    />
                                    {pwd?.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setPass((value) => !value)}
                                            className={toggleClass}
                                            aria-label={pass ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                                        >
                                            {pass ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    )}
                                </div>
                                {errors.password && (
                                  <FieldError 
                                    errors={[errors.password]}
                                    className="text-red-400"
                                  />
                                )}
                            </Field>

                            {/* CONFIRMATION MOT DE PASSE */}
                            <Field>
                                <FieldLabel htmlFor="confirmPassword" className="text-slate-300">
                                  Confirmer le mot de passe
                                </FieldLabel>
                                <div className="relative">
                                    <Input
                                        type={confPass ? 'text' : 'password'}
                                        {...register('confirmPassword')}
                                        id="confirmPassword"
                                        autoComplete="new-password"
                                        className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 pr-11 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                        placeholder="••••••••"
                                        aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                                    />
                                    {confPwd?.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setConfPass((value) => !value)}
                                            className={toggleClass}
                                            aria-label={confPass ? "Masquer la confirmation" : "Afficher la confirmation"}
                                        >
                                            {confPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    )}
                                </div>
                            </Field>

                            {/* MOT DE PASSE */}
                            <Field>
                                <FieldLabel htmlFor="password" className="text-slate-300">
                                  Mot de passe
                                </FieldLabel>
                                {errors.confirmPassword && (
                                  <FieldError 
                                    errors={[errors.confirmPassword]}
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
                        S'inscrire
                    </Button>

                    <p className="text-center text-sm text-slate-400">
                        Déjà un compte ?{" "}
                        <Link
                            className="rounded-sm font-medium text-emerald-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                            to='/'
                        >
                            Se connecter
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

export default Register