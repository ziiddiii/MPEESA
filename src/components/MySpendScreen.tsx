import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Pin } from "lucide-react";
import type { Transaction } from "@/lib/appData";
import { formatKsh } from "@/lib/appData";

function category(tx: Transaction) {
  const ref = (tx.reference || "").replace(/\s|\*/g, "");
  if (/^(07|01|2547|2541)\d{6,}/.test(ref) || /\*\*\*/.test(tx.reference || "")) return "Send Money";
  if (/airtime/i.test(tx.name)) return "Airtime";
  if (/^\d{5,7}$/.test(ref)) return "Pay Bill";
  return "Buy Goods";
}

/** Donut arc from angle a0 to a1 (degrees, 0 = top), thick rounded ring segment. */
function arcPath(a0: number, a1: number, r: number, w: number, c: number) {
  const rad = (a: number) => ((a - 90) * Math.PI) / 180;
  const ro = r + w / 2;
  const ri = r - w / 2;
  const p = (rr: number, a: number) => `${c + rr * Math.cos(rad(a))} ${c + rr * Math.sin(rad(a))}`;
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${p(ro, a0)} A ${ro} ${ro} 0 ${large} 1 ${p(ro, a1)} L ${p(ri, a1)} A ${ri} ${ri} 0 ${large} 0 ${p(ri, a0)} Z`;
}

export function MySpendScreen({
  transactions,
  onBack,
}: {
  transactions: Transaction[];
  onBack: () => void;
}) {
  const now = new Date();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const isCurrent = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();

  const stats = useMemo(() => {
    const list = transactions.filter((t) => {
      const d = new Date(t.occurred_at);
      return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
    });
    let inn = 0;
    let out = 0;
    const cats = new Map<string, number>();
    for (const t of list) {
      const a = Number(t.amount) || 0;
      if (t.direction === "received") inn += a;
      else {
        out += a;
        const c = category(t);
        cats.set(c, (cats.get(c) ?? 0) + a);
      }
    }
    const top = [...cats.entries()].sort((a, b) => b[1] - a[1])[0];
    return { inn, out, top };
  }, [transactions, month]);

  const total = stats.inn + stats.out;
  const inPct = total ? (stats.inn / total) * 100 : 0;
  const outPct = total ? (stats.out / total) * 100 : 0;
  const net = stats.inn - stats.out;

  const gap = 6;
  const inDeg = (inPct / 100) * 360;
  const C = 110;
  const R = 82;
  const W = 34;

  const label = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-background pb-16 [zoom:var(--app-zoom)]">
      <header className="flex items-center px-4 pt-5">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-background shadow-md"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="flex-1 pr-11 text-center text-lg font-semibold text-foreground">My Spend</h1>
      </header>

      <div className="mx-4 mt-6 flex items-center justify-between rounded-full bg-background px-5 py-3.5 shadow-md">
        <button
          aria-label="Previous month"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </button>
        <span className="flex items-center gap-2 text-base text-foreground">
          {label} <ChevronDown className="h-4 w-4" />
        </span>
        <button
          aria-label="Next month"
          disabled={isCurrent}
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          className="disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5 text-foreground" />
        </button>
      </div>

      <section className="mx-4 mt-5 rounded-2xl bg-background px-5 pb-6 pt-8 shadow-md">
        <div className="mx-auto w-56 animate-scale-in rounded-full shadow-[0_0_24px_-6px_var(--color-border)]">
          <svg viewBox="0 0 220 220" className="block h-56 w-56">
            {total === 0 ? (
              <circle cx={C} cy={C} r={R} fill="none" strokeWidth={W} className="stroke-border" />
            ) : inPct === 0 || outPct === 0 ? (
              <circle
                cx={C}
                cy={C}
                r={R}
                fill="none"
                strokeWidth={W}
                className={inPct ? "stroke-spend-in" : "stroke-spend-out"}
              />
            ) : (
              <>
                <path
                  d={arcPath(gap / 2, inDeg - gap / 2, R, W, C)}
                  className="fill-spend-in stroke-spend-in"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path
                  d={arcPath(inDeg + gap / 2, 360 - gap / 2, R, W, C)}
                  className="fill-spend-out stroke-spend-out"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
              </>
            )}
            <text x={C} y={C - 10} textAnchor="middle" className="fill-muted-foreground text-[13px]">
              Net
            </text>
            <text x={C} y={C + 16} textAnchor="middle" className="fill-foreground text-[17px] font-semibold">
              {net < 0 ? "- " : ""}Ksh {Math.round(Math.abs(net)).toLocaleString("en-KE")}
            </text>
          </svg>
        </div>

        {(
          [
            ["Money In", inPct, stats.inn, "bg-spend-in"],
            ["Money Out", outPct, stats.out, "bg-spend-out"],
          ] as const
        ).map(([name, pct, amt, color]) => (
          <div key={name} className="mt-6 flex items-start gap-3">
            <span className={`mt-0.5 h-5 w-5 shrink-0 rounded ${color}`} />
            <div className="flex-1">
              <p className="text-base text-foreground">{name}</p>
              <p className="text-sm text-muted-foreground">{pct.toFixed(2)}%</p>
            </div>
            <span className="text-base text-foreground">Ksh. {formatKsh(amt)}</span>
            <ChevronRight className="h-5 w-5 text-foreground" />
          </div>
        ))}
      </section>

      <h2 className="mx-4 mt-7 text-base font-semibold text-foreground">Highlights</h2>
      <div className="mx-4 mt-3 flex items-center gap-4 rounded-lg bg-background px-5 py-4 shadow-md">
        <Pin className="h-8 w-8 shrink-0 rotate-45 fill-brand-red text-brand-red" aria-hidden />
        <div>
          <p className="text-base font-medium text-foreground">Biggest spend</p>
          <p className="text-sm text-muted-foreground">
            {stats.top
              ? `Your highest spend was on ${stats.top[0]} at Ksh. ${Math.round(stats.top[1]).toLocaleString("en-KE")}`
              : "No spending recorded this month"}
          </p>
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-border" />
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
      </div>
    </div>
  );
}
