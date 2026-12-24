import { useState } from "react";
import { Calendar, Check, ChevronLeft, Loader2 } from "lucide-react";
import type { AppUser, Transaction } from "@/lib/appData";
import { DateWheelSheet } from "./DateWheelSheet";

function toInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function toDisplay(v: string) {
  const [y, m, d] = v.split("-");
  return `${d}/${m}/${y}`;
}

export function ExportStatementsScreen({
  user,
  transactions = [],
  onBack,
  onView,
}: {
  user: AppUser | null;
  transactions?: Transaction[];
  onBack: () => void;
  onView: (period: { start: string; end: string }) => void;
}) {
  const today = new Date();
  const monthAgo = new Date(today.getTime() - 31 * 86400000);
  const [start, setStart] = useState(toInput(monthAgo));
  const [end, setEnd] = useState(toInput(today));
  const [picking, setPicking] = useState<"start" | "end" | null>(null);
  const [mode, setMode] = useState<"app" | "email">("app");
  const [phase, setPhase] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState("");

  const dates = transactions.map((t) => toInput(new Date(t.occurred_at))).sort();
  const earliest = dates[0];
  const latest = toInput(today);

  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase()
    : "--";

  const generate = () => {
    if (start > end) return setError("Start date cannot be after the end date.");
    if (end > latest) return setError("End date cannot be in the future.");
    const inRange = transactions.some((t) => {
      const d = toInput(new Date(t.occurred_at));
      return d >= start && d <= end;
    });
    if (!inRange)
      return setError(
        earliest
          ? "No transactions were recorded in the selected period."
          : "This account has no transaction history yet.",
      );
    setError("");
    setPhase("loading");
    setTimeout(() => setPhase("success"), 3000);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background pb-24 [zoom:var(--app-zoom)]">
      <header className="flex items-center px-4 pt-5">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-app-bg"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="flex-1 pr-11 text-center text-xl font-bold text-foreground">
          Export Statements
        </h1>
      </header>

      <div className="mt-6 flex flex-col items-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-soft text-2xl font-bold text-brand">
          {initials}
        </span>
        <p className="mt-4 text-lg font-bold text-foreground">
          {user ? `${user.first_name} ${user.last_name}`.toLowerCase() : "—"}
        </p>
        <p className="mt-1 text-base text-foreground">
          Phone Number <span className="font-bold">{user?.phone ?? "—"}</span>
        </p>
      </div>

      <div className="mx-4 mt-6 rounded-lg border border-dashed border-brand px-4 py-4">
        <p className="text-center text-sm text-brand">
          Please note that for periods over 6 months, your statement will be shared via email.
        </p>
      </div>

      {(
        [
          ["Start Date", start, "start"],
          ["End Date", end, "end"],
        ] as const
      ).map(([label, value, key]) => (
        <div key={key} className="mx-4 mt-5">
          <span className="text-base text-foreground">{label}</span>
          <button
            onClick={() => setPicking(key)}
            className="mt-2 flex w-full items-center justify-between rounded-lg border border-border px-4 py-3"
          >
            <span className="text-base text-foreground">{toDisplay(value)}</span>
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      ))}

      {error && <p className="mx-4 mt-3 text-sm text-brand-red">{error}</p>}

      <div className="mx-4 mt-7 flex items-center gap-8">
        {(
          [
            ["app", "View in app"],
            ["email", "Send via E-mail"],
          ] as const
        ).map(([key, label]) => (
          <button key={key} onClick={() => setMode(key)} className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-brand">
              {mode === key && <span className="h-3 w-3 rounded-full bg-brand" />}
            </span>
            <span className="text-base text-foreground">{label}</span>
          </button>
        ))}
      </div>

      <button
        onClick={generate}
        className="mx-4 mt-10 block w-[calc(100%-2rem)] rounded-lg bg-brand py-4 text-lg font-medium text-brand-foreground"
      >
        Generate Statement
      </button>

      {picking && (
        <DateWheelSheet
          value={picking === "start" ? start : end}
          min={picking === "end" ? start : undefined}
          max={picking === "start" ? end : latest}
          onCancel={() => setPicking(null)}
          onConfirm={(v) => {
            setError("");
            if (picking === "start") setStart(v);
            else setEnd(v);
            setPicking(null);
          }}
        />
      )}

      {phase === "loading" && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-foreground/25 px-4 pb-[max(4rem,env(safe-area-inset-bottom))]">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background shadow-lg">
            <Loader2 className="h-9 w-9 animate-spin text-brand" />
          </span>
        </div>
      )}

      {phase === "success" && (
        <div className="fixed inset-0 z-40 flex items-end bg-foreground/40">
          <div className="max-h-full w-full animate-fade-in overflow-y-auto rounded-t-3xl bg-background px-6 pb-8 pt-3">
            <span className="mx-auto block h-1.5 w-12 rounded-full bg-border" />
            <div className="relative mt-6 flex items-center">
              <button
                onClick={() => setPhase("idle")}
                aria-label="Back"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background shadow-md"
              >
                <ChevronLeft className="h-6 w-6 text-foreground" />
              </button>
              <h2 className="flex-1 pr-11 text-center text-lg font-bold text-foreground">Success</h2>
            </div>
            <div className="mt-8 flex justify-center">
              <span className="flex h-24 w-24 animate-scale-in items-center justify-center rounded-[42%] bg-brand">
                <Check className="h-12 w-12 text-brand-foreground" strokeWidth={3} />
              </span>
            </div>
            <p className="mt-6 text-center text-base text-foreground">
              The statements have been downloaded successfully
            </p>
            <button
              onClick={() => onView({ start, end })}
              className="mt-6 w-full rounded-lg bg-brand py-4 text-lg font-medium text-brand-foreground"
            >
              View Statements
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
