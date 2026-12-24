import { useEffect } from "react";
import { Sparkles, X } from "lucide-react";
import mpesaMark from "@/assets/mpesa-mark.png.asset.json";
import type { Transaction } from "@/lib/appData";

export function ReceivedPopup({ tx, onClose }: { tx: Transaction; onClose: () => void }) {
  const time = new Date(tx.occurred_at)
    .toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit", hour12: true })
    .toLowerCase();

  const amount = Number(tx.amount).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const account = tx.reference || tx.code;
  const sent = tx.direction === "sent";

  useEffect(() => {
    if ("vibrate" in navigator) navigator.vibrate(90);
  }, []);

  return (
    <div className="animate-truecaller-pop mx-auto w-full max-w-[23rem] origin-top sm:max-w-[42rem]">
      <div className="overflow-hidden rounded-3xl bg-truecaller p-1 shadow-truecaller sm:rounded-[1.6rem] sm:p-[0.5rem]">
        <div className="flex h-9 items-center px-2 text-truecaller-foreground sm:h-11 sm:px-3">
          <span className="flex-1 text-base font-bold italic sm:text-[1.25rem]">truecaller</span>
          <span className="text-center text-[0.8rem] font-medium sm:text-[0.95rem]">SMS&nbsp; • &nbsp;{time}</span>
          <div className="flex flex-1 justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notification"
              className="live-tap grid h-7 w-7 place-items-center rounded-full sm:h-8 sm:w-8"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-background sm:rounded-[1.15rem]">
          <div className="px-3.5 pb-2.5 pt-3 sm:px-5 sm:pb-4 sm:pt-4">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <img src={mpesaMark.url} alt="M-PESA" className="h-3 w-auto sm:h-3.5" />
              <span className="text-[0.8rem] font-medium text-muted-foreground sm:text-[1.05rem]">MPESA</span>
            </div>

            <p className="mt-3 text-sm font-semibold leading-snug text-foreground sm:mt-4 sm:text-[1.2rem] sm:leading-[1.45]">
              {sent ? `${tx.code} Confirmed.` : `${tx.code} received`}
            </p>
            <p className="text-sm leading-snug text-foreground sm:text-[1.2rem] sm:leading-[1.45]">
              {sent
                ? `Ksh${amount} sent to ${tx.name}. ${account}.`
                : `Ksh${amount} from ${tx.name}. ${account}.`}
            </p>

            <div className="mt-1.5 flex items-center gap-1.5 text-[0.8rem] text-muted-foreground sm:text-[0.95rem]">
              <Sparkles className="h-3.5 w-3.5 fill-truecaller text-truecaller sm:h-4 sm:w-4" />
              <span>AI summary</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="live-tap w-full border-t border-truecaller-soft bg-truecaller-soft py-2.5 text-sm font-semibold text-truecaller sm:py-3.5 sm:text-[1rem]"
          >
            Mark as read
          </button>
        </div>
      </div>
    </div>
  );
}
