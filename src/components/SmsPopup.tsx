import { MessageCircle, Bell, ChevronUp } from "lucide-react";
import mpesaIcon from "@/assets/mpesa-icon.png.asset.json";
import type { Transaction } from "@/lib/appData";
import { formatKsh } from "@/lib/appData";

export function SmsPopup({ tx, onClose }: { tx: Transaction; onClose: () => void }) {
  const account = (tx.reference || tx.code).slice(-4);
  const sent = tx.direction === "sent";

  return (
    <div>
      <div className="mx-auto max-w-md rounded-3xl bg-background p-4 shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-app-bg">
            <MessageCircle className="h-4 w-4 text-foreground" />
          </span>
          <span className="flex-1 truncate text-sm text-muted-foreground">
            Truecaller • SMS from MPESA • Now
          </span>
          <Bell className="h-4 w-4 text-foreground" />
          <button
            onClick={onClose}
            aria-label="Collapse"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-app-bg"
          >
            <ChevronUp className="h-4 w-4 text-foreground" />
          </button>
        </div>

        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf2fe]">
            <img src={mpesaIcon.url} alt="M-PESA" className="h-4 w-auto" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-medium text-foreground">
              {tx.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <img src={mpesaIcon.url} alt="" className="h-3 w-auto opacity-70" />
              <span>• Account xx{account}</span>
            </p>
          </div>
          <p
            className={`shrink-0 text-lg font-medium ${sent ? "text-brand-red" : "text-brand"}`}
          >
            {sent ? "-" : ""}KES {formatKsh(Number(tx.amount))}
          </p>
        </div>

        <div className="mt-3 flex justify-end gap-6 text-base font-semibold text-[#0f6fe0]">
          <button onClick={onClose}>MARK AS READ</button>
          <button onClick={onClose}>WHAT'S THIS?</button>
        </div>
      </div>
    </div>
  );
}
