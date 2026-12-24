import { ChevronLeft } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { AppUser, Transaction } from "@/lib/appData";
import { displayName, formatKsh } from "@/lib/appData";

function fmtTime(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`;
}

function longDate(d: Date) {
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  return `${day}${suffix} ${d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
}

function shortDate(v: string) {
  const d = new Date(`${v}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function verificationCode(seed: string) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 100000;
  return Array.from({ length: 9 }, (_, i) => letters[(h * (i + 3)) % 26]).join("");
}

export function StatementDocument({
  user,
  transactions,
  period,
  onBack,
}: {
  user: AppUser | null;
  transactions: Transaction[];
  period: { start: string; end: string };
  onBack: () => void;
}) {
  const rows = transactions
    .filter((t) => {
      const d = new Date(t.occurred_at);
      return d >= new Date(`${period.start}T00:00:00`) && d <= new Date(`${period.end}T23:59:59`);
    })
    .sort((a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime());

  const paidIn = rows
    .filter((t) => t.direction === "received")
    .reduce((s, t) => s + Number(t.amount), 0);
  const paidOut = rows
    .filter((t) => t.direction !== "received")
    .reduce((s, t) => s + Number(t.amount), 0);

  const summary: [string, number, number][] = [
    ["SEND MONEY:", 0, paidOut],
    ["RECEIVED MONEY:", paidIn, 0],
    ["AGENT DEPOSIT:", 0, 0],
    ["AGENT WITHDRAWAL:", 0, 0],
    ["LIPA NA M-PESA (PAYBILL):", 0, 0],
    ["LIPA NA M-PESA (BUY GOODS):", 0, 0],
    ["OTHERS:", 0, 0],
  ];

  const today = new Date();
  const email = user
    ? `${user.first_name}${user.last_name}`.toLowerCase().replace(/\s+/g, "") + "@gmail.com"
    : "—";
  const periodLabel = `${shortDate(period.start)} - ${shortDate(period.end)}`;
  const code = verificationCode(`${user?.phone ?? ""}${period.start}${period.end}`);

  let running = Number(user?.balance ?? 0);
  const cell =
    "border border-brand px-1 py-[3px] align-top text-[6px] font-semibold text-doc-ink";

  return (
    <div className="min-h-screen bg-background pb-16 [zoom:var(--app-zoom)]">
      <header className="flex items-center px-4 pt-5">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="min-w-0 flex-1 truncate pr-11 text-center text-base text-foreground">
          MPESA_Statement_{period.start}
        </h1>
      </header>

      <div className="mx-3 mt-4 rounded-sm bg-doc-bg px-3 py-4 shadow-md">
        <h2 className="text-center text-base font-bold text-brand">M-PESA STATEMENT</h2>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-[8px]">
            <dt className="text-brand">Customer Name:</dt>
            <dd className="truncate text-doc-ink">
              {user ? `${user.first_name} ${user.last_name}`.toLowerCase() : "—"}
            </dd>
            <dt className="text-brand">Mobile Number:</dt>
            <dd className="text-doc-ink">{user?.phone ?? "—"}</dd>
            <dt className="text-brand">Email Address:</dt>
            <dd className="truncate text-doc-ink">{email}</dd>
            <dt className="text-brand">Statement Period:</dt>
            <dd className="text-doc-ink">{periodLabel}</dd>
            <dt className="text-brand">Request Date:</dt>
            <dd className="text-doc-ink">{shortDate(period.end)}</dd>
          </dl>

          <div className="flex shrink-0 items-start gap-2">
            <div className="w-[104px] rounded-[2px] border-2 border-doc-stamp px-1 py-1 text-center text-[5.5px] leading-[1.35] text-doc-stamp">
              <p className="text-[6.5px] font-bold">Approved - {longDate(today)}</p>
              <p className="tracking-wide">SAFARICOM CUSTOMER CARE</p>
              <p>M-PESA Statement Period:</p>
              <p>{periodLabel}</p>
              <p>P.O BOX 66827 - 00800, NAIROBI</p>
              <p>www.safaricom.co.ke</p>
              <p className="mt-0.5 whitespace-nowrap text-[4.6px] font-bold">
                <span className="text-brand">Simple · Transparent · Honest</span>{" "}
                <span className="text-brand-red">FOR YOU</span>
              </p>
            </div>
            <QRCodeSVG
              value={`https://www.safaricom.co.ke/statement/verify/${code}`}
              size={72}
              level="M"
              bgColor="transparent"
              fgColor="#111111"
            />
          </div>
        </div>

        <h3 className="mt-5 text-center text-[11px] font-bold text-brand">SUMMARY</h3>
        <table className="mt-1 w-full border-collapse text-[7px]">
          <thead>
            <tr className="bg-brand text-brand-foreground">
              <th className="border border-brand px-1 py-[3px] text-left font-normal">
                TRANSACTION TYPE
              </th>
              <th className="border border-brand px-1 py-[3px] text-right font-normal">
                PAID IN
              </th>
              <th className="border border-brand px-1 py-[3px] text-right font-normal">
                PAID OUT
              </th>
            </tr>
          </thead>
          <tbody>
            {summary.map(([label, i, o]) => (
              <tr key={label}>
                <td className={cell}>{label}</td>
                <td className={`${cell} text-right`}>{formatKsh(i)}</td>
                <td className={`${cell} text-right`}>{formatKsh(o)}</td>
              </tr>
            ))}
            <tr className="font-bold">
              <td className={cell}>TOTAL:</td>
              <td className={`${cell} text-right`}>{formatKsh(paidIn)}</td>
              <td className={`${cell} text-right`}>{formatKsh(paidOut)}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="mt-5 text-center text-[11px] font-bold text-brand">DETAILED STATEMENT</h3>
        <div className="mt-1 overflow-x-auto">
          <table className="w-full border-collapse text-[7px] leading-tight">
            <thead>
              <tr className="bg-brand text-brand-foreground">
                {[
                  "Receipt No.",
                  "Completion Time",
                  "Details",
                  "Transaction Status",
                  "Paid In",
                  "Withdrawn",
                  "Balance",
                ].map((h) => (
                  <th key={h} className="border border-brand px-1 py-[3px] font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((tx) => {
                const amt = Number(tx.amount);
                const received = tx.direction === "received";
                const balance = running;
                running = received ? running - amt : running + amt;
                return (
                  <tr key={tx.id}>
                    <td className={cell}>{tx.code}</td>
                    <td className={cell}>{fmtTime(tx.occurred_at)}</td>
                    <td className={cell}>
                      {received ? "Funds received from" : "Customer Transfer to"} {tx.reference} -{" "}
                      {displayName(tx.name)}
                    </td>
                    <td className={cell}>Completed</td>
                    <td className={`${cell} text-right`}>{received ? formatKsh(amt) : "0.00"}</td>
                    <td className={`${cell} text-right`}>
                      {received ? "0.00" : `-${formatKsh(amt)}`}
                    </td>
                    <td className={`${cell} text-right`}>{formatKsh(balance)}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td className={`${cell} text-center`} colSpan={7}>
                    No transactions in this period
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[6.5px] leading-snug text-doc-muted">
          Disclaimer: Any personal information shared with you should be handled in accordance with
          the Data Protection Act and only used for the purpose for which it was provided
        </p>

        <div className="mt-2 border-t-2 border-brand bg-app-bg px-2 py-2">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
            <div>
              <p className="text-[6.5px] text-doc-muted">Statement Verification Code</p>
              <p className="text-[13px] font-bold text-brand">{code}</p>
            </div>
            <p className="text-[6.5px] leading-snug text-doc-muted">
              To verify the validity of this M-PESA statement dial *334#, select My account and
              follow the prompts to enter the code.
            </p>
          </div>
          <div className="mt-1 flex justify-end">
            <span className="text-base font-bold text-brand">
              <span className="text-brand-red">(</span>Safaricom
            </span>
          </div>
        </div>

        <p className="mt-2 text-center text-[6.5px] text-doc-muted">
          For self-help dial *234# | Web: www.safaricom.co.ke | Twitter: @SafaricomPLC |
          @safaricom_care | Facebook: Safaricom PLC | Terms and conditions apply
        </p>
      </div>
    </div>
  );
}
