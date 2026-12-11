
import { useEffect, useState } from "react";
import {
  Settings2, Bell, ShieldCheck, Monitor, Save, RotateCcw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Preferences {
  securityAlerts: boolean;
  keyNotifications: boolean;
  activityNotifications: boolean;
}

const DEFAULT_PREFERENCES: Preferences = {
  securityAlerts: true,
  keyNotifications: true,
  activityNotifications: false,
};

const Settings = () => {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("verifie-admin-settings");
      if (stored) {
        setPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(stored) });
      }
    } catch {
      // On conserve les préférences par défaut.
    }
  }, []);

  const toggle = (key: keyof Preferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem("verifie-admin-settings", JSON.stringify(preferences));
    setSaved(true);
  };

  const handleReset = () => {
    setPreferences(DEFAULT_PREFERENCES);
    localStorage.setItem("verifie-admin-settings", JSON.stringify(DEFAULT_PREFERENCES));
    setSaved(true);
  };

  const options: {
    key: keyof Preferences;
    title: string;
    description: string;
  }[] = [
    {
      key: "securityAlerts",
      title: "Alertes de sécurité",
      description: "Être informé des événements importants liés à la sécurité du compte.",
    },
    {
      key: "keyNotifications",
      title: "Activations de clés",
      description: "Recevoir une notification lorsqu'une clé est activée ou expire.",
    },
    {
      key: "activityNotifications",
      title: "Activité de la plateforme",
      description: "Être informé des nouvelles analyses et des activités importantes.",
    },
  ];

  return (
    <div className="space-y-6 text-slate-100">
      <div>
        <h1 className="text-2xl font-semibold text-white">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-400">
          Personnalisez les préférences de votre espace administrateur.
        </p>
      </div>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="border-b border-slate-800/80">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <Bell className="size-4 text-emerald-400" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-slate-800 p-0">
          {options.map((option) => (
            <div key={option.key} className="flex items-center justify-between gap-4 p-5">
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-200">{option.title}</p>
                <p className="max-w-xl text-xs leading-relaxed text-slate-500">
                  {option.description}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences[option.key]}
                onClick={() => toggle(option.key)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  preferences[option.key] ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <span
                  className={`absolute top-1 size-4 rounded-full bg-white transition-transform ${
                    preferences[option.key] ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="border-b border-slate-800/80">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <ShieldCheck className="size-4 text-emerald-400" />
            Sécurité du compte
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="size-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">Compte protégé</p>
              <p className="mt-1 text-xs text-slate-500">
                Pensez à utiliser un mot de passe robuste et à ne jamais partager vos identifiants.
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
            <p className="text-xs leading-relaxed text-slate-400">
              Pour modifier votre mot de passe, rendez-vous dans la rubrique
              <span className="font-medium text-emerald-400"> Mon profil</span>.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-[#121827] text-slate-100 shadow-none">
        <CardHeader className="border-b border-slate-800/80">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <Monitor className="size-4 text-emerald-400" />
            Apparence et application
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-200">Thème de l'application</p>
              <p className="mt-1 text-xs text-slate-500">
                L'interface utilise actuellement le thème sombre.
              </p>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
              Sombre
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-slate-800 pt-4">
            <div>
              <p className="text-sm font-medium text-slate-200">VÉRIFIE Administration</p>
              <p className="mt-1 text-xs text-slate-500">Espace de gestion et de supervision.</p>
            </div>
            <span className="text-xs text-slate-500">Version 1.0.0</span>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          onClick={handleReset}
          className="gap-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <RotateCcw className="size-4" />
          Réinitialiser
        </Button>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-emerald-400">Préférences enregistrées</span>}
          <Button onClick={handleSave} className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500">
            <Save className="size-4" />
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
