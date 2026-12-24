import {
  ChevronLeft,
  Sun,
  Fingerprint,
  ShieldCheck,
  Lock,
  AlertTriangle,
  PieChart,
  CalendarDays,
  MessageSquare,
  CreditCard,
  Store,
  BarChart3,
  Moon,
  Check,
  X,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import type { AppUser } from "@/lib/appData";


const quickActions = [
  { icon: Sun, label: "Appearance" },
  { icon: Fingerprint, label: "Biometric Authentication" },
];

const quickCare = [
  { icon: ShieldCheck, label: "Security Center" },
  { icon: Lock, label: "Get PUK" },
  { icon: AlertTriangle, label: "Report Fraud" },
  { icon: PieChart, label: "Check My Usage" },
  { icon: CalendarDays, label: "My Subscriptions" },
  { icon: MessageSquare, label: "Get Help" },
  { icon: CreditCard, label: "Manage My Line" },
  { icon: Store, label: "Find a Safaricom Shop" },
  { icon: BarChart3, label: "Help Improve Your Network" },
];

export function ProfileScreen({
  user,
  onBack,
}: {
  user: AppUser | null;
  onBack: () => void;
}) {
  const initials = user
    ? `${user.first_name[0] ?? ""}${user.last_name[0] ?? ""}`.toUpperCase()
    : "";
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  return (
    <div className="min-h-screen bg-app-bg px-4 pb-16 pt-4 [zoom:var(--app-zoom)]">
      <div className="relative flex items-center justify-center py-2">
        <button
          onClick={onBack}
          aria-label="Back"
          className="absolute left-0 flex h-11 w-11 items-center justify-center rounded-full bg-background shadow-sm"
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Profile</h1>
      </div>

      <section className="mt-16 rounded-2xl bg-background p-5">
        <div className="flex items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-red/10 text-lg font-bold text-brand-red">
            {initials}
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-background">
              <Lock className="h-3.5 w-3.5 text-brand" />
            </span>
          </div>
          <p className="text-xl font-semibold text-foreground">
            {user ? `${user.first_name} ${user.last_name}` : ""}
          </p>
        </div>
        <div className="mt-5 grid grid-cols-3 text-center">
          {[
            ["Phone No.", user?.phone ?? ""],
            ["Status", "Active"],
            ["Tariff", "Prepaid"],
          ].map(([k, v], i) => (
            <div key={k} className={i === 0 ? "text-left" : ""}>
              <p className="text-sm text-muted-foreground">{k}</p>
              <p className="mt-1 text-foreground">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <h2 className="mt-7 text-lg font-bold text-foreground">Quick actions</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {quickActions.map(({ icon: Icon, label }) => (
          <button
            key={label}
            onClick={label === "Appearance" ? () => setAppearanceOpen(true) : undefined}
            className="rounded-2xl bg-background p-4 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-app-bg">
              <Icon className="h-5 w-5 text-brand" />
            </span>
            <p className="mt-8 text-foreground">{label}</p>
          </button>
        ))}
      </div>

      {appearanceOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-foreground/40"
          onClick={() => setAppearanceOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-background p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Appearance</h3>
              <button onClick={() => setAppearanceOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Choose how the app looks</p>
            <div className="mt-4 space-y-3">
              {([
                { key: "light" as const, label: "Light mode", icon: Sun },
                { key: "dark" as const, label: "Dark mode", icon: Moon },
              ]).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${
                    theme === key ? "border-brand bg-app-bg" : "border-border bg-background"
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-bg">
                    <Icon className="h-5 w-5 text-brand" />
                  </span>
                  <span className="flex-1 text-foreground">{label}</span>
                  {theme === key && <Check className="h-5 w-5 text-brand" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}


      <h2 className="mt-7 text-lg font-bold text-foreground">Quick Care</h2>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {quickCare.map(({ icon: Icon, label }) => (
          <button key={label} className="rounded-2xl bg-background p-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-bg">
              <Icon className="h-5 w-5 text-brand" />
            </span>
            <p className="mt-6 text-sm leading-tight text-foreground">{label}</p>
          </button>
        ))}
      </div>

      <h2 className="mt-7 text-lg font-bold text-foreground">Account and Settings</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {["My Account", "App Settings"].map((l) => (
          <button key={l} className="rounded-2xl bg-background p-5 text-left text-foreground">
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
