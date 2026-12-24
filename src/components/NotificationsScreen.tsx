import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import mpesaIcon from "@/assets/mpesa-icon.png.asset.json";
import type { Transaction } from "@/lib/appData";
import { formatKsh } from "@/lib/appData";

const tabs = ["Transaction", "Promotions", "System"];

export function NotificationsScreen({
  transactions,
  onBack,
}: {
  transactions: Transaction[];
  onBack: () => void;
}) {
  const [tab, setTab] = useState("Transaction");

  return (
    <div className="min-h-screen bg-app-bg pb-10 [zoom:var(--app-zoom)]">
      <header className="flex items-center bg-background px-4 pt-5 pb-2">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-background shadow-sm"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="flex-1 text-center text-xl font-bold text-foreground">Notifications</h1>
        <button className="text-base font-medium text-brand">Mark all as Read</button>
      </header>

      <div className="flex gap-3 bg-background px-4 pb-5 pt-3">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-6 py-2.5 text-base font-medium transition-colors ${
              tab === t ? "bg-brand text-brand-foreground" : "bg-app-bg text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Transaction" ? (
        <ul className="space-y-3 px-4 pt-4">
          {transactions.map((n) => (
            <li
              key={n.id}
              className="relative flex items-start gap-3 rounded-2xl bg-background p-4 shadow-sm"
            >
              <span className="absolute left-3 top-3 h-2.5 w-2.5 rounded-full bg-brand" />
              <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-app-bg">
                <img src={mpesaIcon.url} alt="M-PESA" className="h-4 w-auto" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className="text-base font-bold text-foreground">Payment Successful</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {new Date(n.occurred_at).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })}
                  </span>
                </span>
                <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                  #{n.code || n.reference} confirmed. Ksh {formatKsh(Number(n.amount))} has been{" "}
                  {n.direction === "received" ? "received" : "sent"} successfully
                </span>
              </span>
            </li>
          ))}
          {transactions.length === 0 && (
            <li className="py-10 text-center text-muted-foreground">No notifications yet</li>
          )}
        </ul>
      ) : (
        <p className="px-4 pt-10 text-center text-muted-foreground">Nothing here yet</p>
      )}
    </div>
  );
}
