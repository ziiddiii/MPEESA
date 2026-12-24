import { useEffect, useState } from "react";
import { ChevronLeft, Search, Loader2, BadgeCheck, Upload, PieChart } from "lucide-react";
import { MySpendScreen } from "./MySpendScreen";
import type { AppUser, Transaction } from "@/lib/appData";
import { ExportStatementsScreen } from "./ExportStatementsScreen";
import { StatementDocument } from "./StatementDocument";

const tones = [
  "bg-brand-soft text-brand",
  "bg-[oklch(0.95_0.03_290)] text-[oklch(0.5_0.2_290)]",
  "bg-[oklch(0.95_0.04_45)] text-[oklch(0.6_0.2_40)]",
  "bg-[oklch(0.94_0.03_265)] text-[oklch(0.5_0.2_265)]",
  "bg-[oklch(0.95_0.04_350)] text-[oklch(0.58_0.22_350)]",
];

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
}

export function StatementsScreen({
  transactions,
  user,
  onBack,
  onSelect,
}: {
  transactions: Transaction[];
  user?: AppUser | null;
  onBack: () => void;
  onSelect?: (tx: Transaction) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "export" | "document" | "spend">("list");
  const [period, setPeriod] = useState({ start: "", end: "" });

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(t);
  }, []);


  const groups = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = new Date(tx.occurred_at).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    groups.set(key, [...(groups.get(key) ?? []), tx]);
  }

  if (view === "export")
    return (
      <ExportStatementsScreen
        user={user ?? null}
        transactions={transactions}
        onBack={() => setView("list")}
        onView={(p) => {
          setPeriod(p);
          setView("document");
        }}
      />
    );

  if (view === "spend")
    return <MySpendScreen transactions={transactions} onBack={() => setView("list")} />;

  if (view === "document")
    return (
      <StatementDocument
        user={user ?? null}
        transactions={transactions}
        period={period}
        onBack={() => setView("export")}
      />
    );

  return (
    <>
    <div className="relative min-h-screen bg-background pb-24 [zoom:var(--app-zoom)]">
      <header className="flex items-center px-4 pt-5">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-app-bg"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="flex-1 pr-11 text-center text-xl font-bold text-foreground">
          M-PESA Statements
        </h1>
      </header>

      <p className="mx-4 mt-6 text-base text-foreground">Statement Options</p>
      <div className="mx-4 mt-3 grid grid-cols-3 gap-3">
        {(
          [
            ["Export", "Statements", Upload, "text-brand", () => setView("export")],
            ["View", "My Spend", PieChart, "text-brand-red", () => setView("spend")],
            ["Statement", "Verification", BadgeCheck, "text-brand", () => {}],
          ] as const
        ).map(([a, b, Icon, tone, go]) => (
          <button
            key={b}
            onClick={go}
            className="live-tap flex flex-col items-center gap-2 rounded-2xl bg-background px-2 py-5 shadow-md"
          >
            <Icon className={`h-7 w-7 ${tone}`} />
            <span className="text-center text-sm leading-snug text-foreground">
              {a}
              <br />
              {b}
            </span>
          </button>
        ))}
      </div>

      <div className="mx-4 mt-6 flex items-center gap-3 rounded-xl border border-border px-4 py-3">
        <Search className="h-5 w-5 text-brand" />
        <span className="text-lg text-muted-foreground">Search</span>
      </div>

      {loading ? null : (
        <>
          <div className="mx-4 mt-5">
            <span className="inline-block rounded-full bg-brand px-6 py-2.5 text-base font-medium text-brand-foreground">
              {new Date().toLocaleDateString("en-GB", { month: "long" })}
            </span>
          </div>

          {[...groups.entries()].map(([date, items]) => (
            <section key={date} className="mt-6">
              <h2 className="px-4 text-base font-bold text-foreground">{date}</h2>
              <ul className="mt-3">
                {items.map((tx, i) => (
                  <li key={tx.id} className="px-0">
                    <button
                      onClick={() => onSelect?.(tx)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                          tones[i % tones.length]
                        }`}
                      >
                        {initialsOf(tx.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base text-foreground">{tx.name}</span>
                        <span className="block text-sm text-muted-foreground">
                          {tx.reference || tx.code}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-base text-foreground">
                          {tx.direction === "received" ? "+" : "-"}KSH.
                          {Number(tx.amount).toLocaleString("en-KE", { maximumFractionDigits: 2 })}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {new Date(tx.occurred_at).toLocaleTimeString("en-GB", {
                            hour: "numeric",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </span>
                      </span>
                    </button>
                  </li>

                ))}
              </ul>
            </section>
          ))}

          {transactions.length === 0 && (
            <p className="px-4 pt-10 text-center text-muted-foreground">No transactions yet</p>
          )}
        </>
      )}

      {loading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-foreground/35">
          <div className="flex h-32 w-48 flex-col items-center justify-center gap-3 rounded-2xl bg-[oklch(0.28_0.01_260)]">
            <Loader2 className="h-8 w-8 animate-spin text-background" />
            <span className="text-lg text-background">Loading...</span>
          </div>
        </div>
      )}

    </div>

    </>
  );
}
