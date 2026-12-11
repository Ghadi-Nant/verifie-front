 import { useState } from "react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../components/ui/card";

import {
  Field,
  FieldSet,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "../components/ui/field";

import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

import { loginSchema, type loginData } from "@/schema/auth.schema";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuth } from "@/context/AuthContext";

import axios from "axios";

/*
 * Motif décoratif de sécurité guilloché avec les teintes émeraude sombres
 */
const guillocheStyle = {
  backgroundImage: [
    "repeating-radial-gradient(circle at 18% 28%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
    "repeating-radial-gradient(circle at 82% 72%, transparent 0 13px, rgba(16,185,129,0.08) 13px 14px)",
  ].join(", "),
};

const Login = () => {
  const [text, setText] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<loginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const password = watch("password");

  const onSubmit = async (data: loginData) => {
    setServerError(null);

    try {
      await login(data.email, data.password);

      const from =
        (location.state as { from?: string } | null)?.from ??
        "/dashboard";

      navigate(from, {
        replace: true,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        if (Array.isArray(message)) {
          setServerError(message.join(" "));
        } else if (typeof message === "string") {
          setServerError(message);
        } else {
          setServerError(
            "Impossible de se connecter. Vérifiez vos identifiants.",
          );
        }
      } else {
        setServerError(
          "Une erreur est survenue. Veuillez réessayer.",
        );
      }
    }
  };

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
              Espace réservé aux administrateurs.
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Connectez-vous pour générer, gérer et contrôler les clés d'activation.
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
                Connexion administrateur
              </CardTitle>

              <CardDescription className="text-base text-slate-400">
                Entrez vos identifiants pour accéder au tableau de bord.
              </CardDescription>
            </CardHeader>

            <CardContent className="mt-6 flex flex-col px-0">
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FieldSet>
                  <FieldGroup className="gap-5">

                    {/* EMAIL */}
                    <Field>
                      <FieldLabel htmlFor="email" className="text-slate-300">
                        Email
                      </FieldLabel>

                      <Input
                        {...register("email")}
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="votreemail@domaine.com"
                        className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                        aria-invalid={
                          errors.email ? "true" : "false"
                        }
                      />

                      {errors.email && (
                        <FieldError
                          errors={[errors.email]}
                          className="text-red-400"
                        />
                      )}
                    </Field>

                    {/* PASSWORD */}
                    <Field>
                      <div className="flex items-center justify-between">
                        <FieldLabel htmlFor="password" className="text-slate-300">
                          Mot de passe
                        </FieldLabel>

                        <Link
                          className="rounded-sm text-sm text-emerald-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                          to="/forgot-password"
                        >
                          Mot de passe oublié ?
                        </Link>
                      </div>

                      <div className="relative">
                        <Input
                          {...register("password")}
                          id="password"
                          type={text ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="••••••••"
                          className="h-11 border-slate-800 bg-[#121827] text-white placeholder:text-slate-500 pr-11 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                          aria-invalid={
                            errors.password ? "true" : "false"
                          }
                        />

                        {password?.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setText((value) => !value)
                            }
                            className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-500"
                            aria-label={
                              text
                                ? "Masquer le mot de passe"
                                : "Afficher le mot de passe"
                            }
                          >
                            {text ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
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

                  </FieldGroup>
                </FieldSet>

                {/* ERREUR SERVEUR */}
                {serverError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                  >
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0"
                    />
                    <span>{serverError}</span>
                  </div>
                )}

                {/* SUBMIT */}
                <Button
                  className="mt-6 mb-6 h-11 w-full cursor-pointer bg-emerald-600 text-base font-medium text-white transition-colors hover:bg-emerald-500 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin mr-2" />
                      Connexion...
                    </>
                  ) : (
                    "Se connecter"
                  )}
                </Button>

                {/* <p className="text-center text-sm text-slate-400">
                  Pas de compte ?{" "}
                  <Link
                    className="rounded-sm font-medium text-emerald-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                    to="/register"
                  >
                    S'inscrire
                  </Link>
                </p> */}
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Login;