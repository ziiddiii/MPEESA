import { X, Star, RotateCcw, FileText, Share } from "lucide-react";
import type { Transaction } from "@/lib/appData";
import { formatKsh, displayName } from "@/lib/appData";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
}

const actions = [
  { icon: Star, label: ["Add to", "favourites"], tone: "text-brand" },
  { icon: RotateCcw, label: ["Reverse", "transaction"], tone: "text-brand" },
  { icon: FileText, label: ["Download", "receipt"], tone: "text-brand" },
  { icon: Share, label: ["Share", "details"], tone: "text-brand-red" },
];

export function TransactionDetailScreen({
  tx,
  onClose,
}: {
  tx: Transaction;
  onClose: () => void;
}) {
  const name = displayName(tx.name);
  const date = new Date(tx.occurred_at);
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const stamp = `${day}${suffix} ${date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  })} | ${date
    .toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true })
    .toLowerCase()}`;

  return (
    <div className="min-h-screen bg-background pb-10 [zoom:var(--app-zoom)]">
      <header className="flex items-center px-5 pt-6">
        <button onClick={onClose} aria-label="Close">
          <X className="h-7 w-7 text-brand-red" />
        </button>
        <span className="flex-1 pr-7 text-center text-lg text-muted-foreground">{stamp}</span>
      </header>

      <div className="relative mx-4 mt-16">
        <span className="absolute -top-11 left-1/2 z-10 flex h-22 w-22 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-[oklch(0.97_0.02_60)]">
          <span className="text-2xl font-medium text-brand-red">{initialsOf(name)}</span>
        </span>

        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#1e90ff] via-brand to-brand" />
          <div className="px-5 pb-8 pt-14 text-center">
            <span className="inline-block rounded-full border border-border px-5 py-1.5 text-base text-foreground">
              {tx.direction === "received" ? "Send Money" : "Send Money"}
            </span>
            <p className="mt-4 text-xl uppercase tracking-wide text-foreground">{name}</p>
            <p className="mt-3 text-2xl font-bold text-foreground">
              {tx.direction === "received" ? "+" : "-"}KSH.{formatKsh(Number(tx.amount))}
            </p>
          </div>

          <div className="px-5 pb-6 text-left">
            <p className="text-sm text-muted-foreground">Phone Number</p>
            <p className="mt-1 text-lg text-foreground">{tx.reference || "254712***601"}</p>
            <div className="my-4 h-px bg-border" />
            <p className="text-sm text-muted-foreground">Transaction ID</p>
            <div className="mt-1 flex items-center gap-3">
              <p className="text-lg text-foreground">{tx.code || tx.reference}</p>
              <button
                onClick={() => navigator.clipboard?.writeText(tx.code || tx.reference)}
                className="flex items-center gap-1.5 rounded-lg bg-app-bg px-3 py-1.5 text-sm text-muted-foreground"
              >
                <FileText className="h-4 w-4" /> Copy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-4 gap-2 px-4">
        {actions.map((a) => (
          <div key={a.label.join()} className="flex flex-col items-center gap-2">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-app-bg">
              <a.icon className={`h-6 w-6 ${a.tone}`} />
            </span>
            <span className="text-center text-sm leading-tight text-foreground">
              {a.label[0]}
              <br />
              {a.label[1]}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={onClose}
        className="mx-4 mt-12 block w-[calc(100%-2rem)] rounded-full bg-brand py-4 text-lg text-brand-foreground"
      >
        Done
      </button>
    </div>
  );
}
