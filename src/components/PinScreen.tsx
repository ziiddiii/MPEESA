import { useState } from "react";
import { Info, Delete } from "lucide-react";
import type { AppUser } from "@/lib/appData";

export function PinScreen({ user, onComplete }: { user: AppUser | null; onComplete: () => void }) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fullName = user ? `${user.first_name} ${user.last_name}` : "";
  const initials = user ? `${user.first_name[0] ?? ""}${user.last_name[0] ?? ""}`.toUpperCase() : "";
  const maskedPhone = user?.phone ? `${user.phone.slice(0, 3)}*****${user.phone.slice(-2)}` : "";

  const press = (digit: string) => {
    if (pin.length >= 4 || loading) return;
    const next = pin + digit;
    setPin(next);
    setError(false);
    if (next.length === 4) {
      if (user && next !== user.pin) {
        setTimeout(() => {
          setError(true);
          setPin("");
        }, 250);
        return;
      }
      setTimeout(() => setLoading(true), 250);
      setTimeout(onComplete, 3250);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 pb-10 pt-8 [zoom:var(--app-zoom)]">
      <p className="text-center text-lg text-muted-foreground">Enter your M-PESA PIN</p>

      <div className="mt-10 flex flex-col items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-brand">
          {initials}
        </div>
        <p className="text-lg text-foreground">{fullName}</p>
        <p className="text-sm text-muted-foreground">{maskedPhone}</p>
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-xl bg-brand-soft px-4 py-3">
        <Info className="h-5 w-5 shrink-0 text-brand" />
        <p className="text-sm font-medium text-foreground">
          This app will not use any of your data bundles
        </p>
      </div>

      <div className="mt-10 flex justify-center gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex h-12 w-12 items-center justify-center rounded-lg border ${
              error ? "border-brand-red" : "border-border"
            }`}
          >
            {pin.length > i ? (
              <span
                className={`h-4.5 w-4.5 rounded-full bg-brand ring-2 ring-brand ${
                  loading ? "animate-bounce" : ""
                }`}
                style={loading ? { animationDelay: `${i * 0.12}s` } : undefined}
              />
            ) : null}
          </div>
        ))}
      </div>
      {error && <p className="mt-3 text-center text-sm text-brand-red">Wrong PIN. Try again.</p>}

      <div className="mt-auto grid grid-cols-3 gap-y-8 pt-12 text-3xl text-foreground">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => press(d)} className="py-2 active:opacity-50">
            {d}
          </button>
        ))}
        <span />
        <button onClick={() => press("0")} className="py-2 active:opacity-50">
          0
        </button>
        <button
          onClick={() => setPin((p) => p.slice(0, -1))}
          className="flex items-center justify-center py-2 active:opacity-50"
          aria-label="Delete"
        >
          <Delete className="h-7 w-7 text-brand" />
        </button>
      </div>
    </div>
  );
}
