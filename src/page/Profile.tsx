import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  UserRound,
  ShieldCheck,
  LockKeyhole,
  Save,
  Loader2,
  KeyRound,
  CalendarDays,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Admin {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt?: string;
}

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom complet doit contenir au moins 2 caractères."),
  email: z.email("Veuillez saisir une adresse e-mail valide."),
  phone: z.string().trim().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Veuillez saisir votre mot de passe actuel."),
    newPassword: z
      .string()
      .min(4, "Le nouveau mot de passe doit contenir au moins 8 caractères."),
    confirmPassword: z
      .string()
      .min(4, "La confirmation doit contenir au moins 8 caractères."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les deux nouveaux mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

const inputClass =
  "w-full max-w-md border-slate-700 bg-slate-900/60 text-slate-200 placeholder:text-slate-500 focus-visible:ring-emerald-500";

const Profile = () => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { user, updateUser } = useAuth()

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const initials = (() => {
    const name = admin?.name?.trim();
    if (name) {
      const parts = name.split(/\s+/);
      return parts.length > 1
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    }
    return admin?.email?.slice(0, 2).toUpperCase() ?? "AD";
  })();

  const onSaveProfile = async (values: ProfileFormValues) => {
    setMessage("");
    setError("");
    console.log(values)
    try {
      const payload = {
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
      };
      const { data } = await api.patch("users", payload);
      setAdmin((prev) => (prev ? { ...prev, ...data } : data));
      updateUser({
        name: data.name ?? payload.name,
        email: data.email ?? payload.email,
        phone: data.phone ?? payload.phone ?? "",
      });
      setMessage("Informations mises à jour avec succès.");
    } catch {
      setError("La mise à jour du profil a échoué.");
    }
  };

  const onSavePassword = async (values: PasswordFormValues) => {
    setMessage("");
    setError("");
    const {confirmPassword, ...dataToSend} = values
    console.log(dataToSend)
    try {
      const reponse = await api.patch("users/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      //setMessage("Mot de passe modifié avec succès.");
      setMessage(reponse.data.message);
    } catch {
      setError(
        "Impossible de modifier le mot de passe. Vérifie le mot de passe actuel."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="size-7 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-slate-100">
      <div>
        <h1 className="text-2xl font-semibold text-white">Mon profil</h1>
        <p className="mt-1 text-sm text-slate-400">
          Gérez vos informations personnelles et la sécurité de votre compte.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <Card className="border-slate-800 bg-[#121827] shadow-none">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-xl font-bold text-emerald-400">
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white">
              {admin?.name || "Administrateur"}
            </h2>
            <p className="text-sm text-slate-400">{admin?.email}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-400">
              <ShieldCheck className="size-3.5" />
              {admin?.role || "ADMIN"}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="border-b border-slate-800/80">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <UserRound className="size-4 text-emerald-400" />
            Informations personnelles
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            className="space-y-5"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-slate-300">Nom complet</Label>
                <Input
                  {...profileForm.register("name")}
                  placeholder="Votre nom complet"
                  className={inputClass}
                />
                {profileForm.formState.errors.name && (
                  <p className="text-xs text-red-400">
                    {profileForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Adresse e-mail</Label>
                <Input
                  type="email"
                  {...profileForm.register("email")}
                  placeholder="admin@exemple.com"
                  className={inputClass}
                />
                {profileForm.formState.errors.email && (
                  <p className="text-xs text-red-400">
                    {profileForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label className="text-slate-300">Téléphone</Label>
                <Input
                  {...profileForm.register("phone")}
                  placeholder="+261 ..."
                  className={inputClass}
                />
                {profileForm.formState.errors.phone && (
                  <p className="text-xs text-red-400">
                    {profileForm.formState.errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800 pt-5">
              <Button
                type="submit"
                disabled={profileForm.formState.isSubmitting}
                className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500"
              >
                {profileForm.formState.isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="border-b border-slate-800/80">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <LockKeyhole className="size-4 text-emerald-400" />
            Modifier le mot de passe
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form
            onSubmit={passwordForm.handleSubmit(onSavePassword)}
            className="space-y-5"
            noValidate
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Mot de passe actuel</Label>
                <Input
                  type="password"
                  {...passwordForm.register("currentPassword")}
                  className={inputClass}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-xs text-red-400">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-slate-300">Nouveau mot de passe</Label>
                  <Input
                    type="password"
                    {...passwordForm.register("newPassword")}
                    className={inputClass}
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-red-400">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">
                    Confirmer le mot de passe
                  </Label>
                  <Input
                    type="password"
                    {...passwordForm.register("confirmPassword")}
                    className={inputClass}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-red-400">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800 pt-5">
              <Button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
                variant="outline"
                className="gap-2 border-slate-700 bg-slate-900/60 text-slate-200 hover:bg-slate-800"
              >
                {passwordForm.formState.isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <KeyRound className="size-4" />
                )}
                Modifier le mot de passe
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;