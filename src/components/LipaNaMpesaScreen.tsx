import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  X,
  Share2,
  Star,
  Undo2,
  CalendarClock,
  FileText,
  Copy,
  Delete,
  Loader2,
  Fingerprint,
  Contact,
  Check,
} from "lucide-react";
import finZiidi from "@/assets/fin-ziidi.png.asset.json";
import smMpesa from "@/assets/sm-mpesa.png.asset.json";
import smMany from "@/assets/sm-many.png.asset.json";
import smRequest from "@/assets/sm-request.png.asset.json";
import smZiidi from "@/assets/sm-ziidi.png.asset.json";
import { supabase } from "@/lib/unavailable-data";
import { formatKsh, loadCodePrefix, receiptCode, refreshAppData, useTills, type AppUser } from "@/lib/appData";

const tabs = ["Buy Goods", "Paybill", "Pochi la Bia..."];
const sendTabs = ["Mobile number", "Pochi la Biashara"];

function maskPhone(p: string) {
  return p.length >= 7 ? `${p.slice(0, 4)}***${p.slice(-3)}` : p;
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

/** Safaricom paybill tariff bands (KSh). */
const PAYBILL_BANDS: [number, number][] = [
  [100, 0],
  [500, 3],
  [1000, 5],
  [1500, 8],
  [2500, 10],
  [3500, 13],
  [5000, 17],
  [7500, 21],
  [10000, 24],
  [15000, 29],
  [20000, 31],
  [25000, 34],
  [30000, 36],
  [35000, 42],
  [40000, 50],
  [45000, 52],
  [250000, 54],
];

export function paybillCharge(amount: number) {
  for (const [max, charge] of PAYBILL_BANDS) if (amount <= max) return charge;
  return 54;
}

type Step = "form" | "confirm" | "pin" | "done";

export function LipaNaMpesaScreen({
  user,
  onBack,
  mode = "lipa",
}: {
  user: AppUser | null;
  onBack: () => void;
  mode?: "lipa" | "send";
}) {
  const isSend = mode === "send";
  const [tab, setTab] = useState(isSend ? sendTabs[0] : tabs[0]);
  const [till, setTill] = useState("");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("mpesa");
  const [step, setStep] = useState<Step>("form");
  const [loading, setLoading] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [paidAt, setPaidAt] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);
  const [autoInvest, setAutoInvest] = useState(false);
  const tills = useTills();

  const isPaybill = !isSend && tab === "Paybill";
  const ready = isSend
    ? till.length >= 10 && Number(amount) > 0
    : till.trim().length > 0 && Number(amount) > 0 && (!isPaybill || account.trim().length > 0);
  const fieldLabel = isPaybill ? "Enter paybill" : "Enter till number";
  const name = useMemo(
    () =>
      tills.find((t) => (isSend ? t.kind === "mobile" : t.kind !== "mobile") && t.till_number === till)
        ?.name ?? (isSend && till.length >= 10 ? till : ""),
    [tills, till, isSend],
  );
  const [shownName, setShownName] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  useEffect(() => {
    setShownName("");
    if (!till || !name || name === till) {
      setLookingUp(false);
      return;
    }
    setLookingUp(true);
    const t = setTimeout(() => {
      setShownName(name);
      setLookingUp(false);
    }, 2000);
    return () => clearTimeout(t);
  }, [till, name]);
  const value = Number(amount || 0);
  const fee = isPaybill ? paybillCharge(value) : 0;
  const reference = isSend ? maskPhone(till) : isPaybill ? account : till;
  const balance = Number(user?.balance ?? 0);
  const interest = isSend && value > balance ? Math.round((value - balance) * 0.01 * 100) / 100 : 0;

  const startConfirm = () => {
    // The copy is disconnected. Never simulate a completed payment.
    return;
  };

  const pressPin = (digit: string) => {
    if (pin.length >= 4 || verifying) return;
    const next = pin + digit;
    setPin(next);
    setPinError(false);
    if (next.length === 4) {
      if (user && next !== user.pin) {
        setTimeout(() => {
          setPinError(true);
          setPin("");
        }, 250);
        return;
      }
      setTimeout(() => setVerifying(true), 250);
      setTimeout(async () => {
        const now = new Date();
        await loadCodePrefix();
        const code = receiptCode(now);
        setPaidAt(now);
        setReceipt(code);
        setVerifying(false);
        setStep("done");
        if (user) {
          await supabase.from("transactions").insert({
            user_id: user.id,
            name,
            reference,
            code,
            amount: value,
            direction: "sent",
            occurred_at: now.toISOString(),
          });
          await supabase
            .from("app_users")
            .update({ balance: Number(user.balance) - value - fee })
            .eq("id", user.id);
          refreshAppData();
        }
      }, 3250);
    }
  };

  /* ---------------- Success ---------------- */
  if (step === "done") {
    const when = paidAt ?? new Date();
    const day = when.getDate();
    const suffix =
      day % 10 === 1 && day !== 11
        ? "st"
        : day % 10 === 2 && day !== 12
          ? "nd"
          : day % 10 === 3 && day !== 13
            ? "rd"
            : "th";
    const dateLine = `${day}${suffix} ${when.toLocaleString("en-KE", { month: "short" })} ${when.getFullYear()} | ${when
      .toLocaleTimeString("en-KE", { hour: "numeric", minute: "2-digit", hour12: true })
      .toLowerCase()}`;

    return (
      <div className="min-h-screen animate-screen-in bg-background px-4 pb-10 pt-4 [zoom:var(--app-zoom)]">
        <div className="flex items-center justify-between">
          <button onClick={onBack} aria-label="Close" className="live-tap rounded-full bg-app-bg p-2">
            <X className="h-5 w-5 text-brand-red" />
          </button>
          <button
            aria-label="Share details"
            className="live-tap flex items-center gap-2 rounded-full bg-card px-4 py-2.5 shadow-sm"
          >
            <Share2 className="h-4 w-4 text-brand-red" />
            <span className="text-sm font-semibold text-foreground">Share Details</span>
          </button>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-1/2 top-0 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-app-bg text-3xl">
            🎉
          </div>
          <div className="animate-pop-in rounded-2xl border border-border border-t-2 border-t-brand bg-background px-5 pb-6 pt-14 text-center">
            <h1 className="text-2xl font-medium text-foreground">
              Your transaction was successful
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">{dateLine}</p>
            <p className="mt-4 text-3xl font-bold text-foreground">Ksh {formatKsh(value)}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              Transaction cost:
              <span className="font-semibold text-foreground">Ksh {formatKsh(fee)}</span>
            </p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(receipt);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="live-tap mx-auto mt-4 flex items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-sm font-bold text-brand"
            >
              ID: {receipt}
              <Copy className="h-4 w-4" />
              {copied ? "Copied" : "Copy"}
            </button>

            <div className="mt-6 rounded-xl bg-app-bg p-4 text-left">
              <p className="text-sm text-muted-foreground">Send to:</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-sm font-bold text-brand">
                  {initialsOf(name)}
                </span>
                <div>
                  <p className="text-sm font-medium uppercase text-foreground">{name}</p>
                  {isSend ? (
                    <p className="text-sm text-muted-foreground">Phone number: {till}</p>
                  ) : isPaybill ? (
                    <>
                      <p className="text-sm text-muted-foreground">Paybill number: {till}</p>
                      <p className="text-sm text-muted-foreground">Account number: {account}</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Till number: {till}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand/60 bg-background p-4">
          <img src={finZiidi.url} alt="ZiiDi" className="h-11 w-11 rounded-full object-cover" />
          <p className="flex-1 text-left text-sm font-medium text-foreground">
            Auto invest with Ziidi's Invest as you spend
          </p>
          <button
            role="switch"
            aria-checked={autoInvest}
            aria-label="Auto invest with Ziidi"
            onClick={() => setAutoInvest((v) => !v)}
            className={`live-tap relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              autoInvest ? "bg-brand" : "bg-muted"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-card shadow transition-all ${
                autoInvest ? "left-[1.375rem]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2 text-center">
          {[
            { icon: Star, label: "Add to favourites" },
            { icon: Undo2, label: "Reverse transaction" },
            { icon: CalendarClock, label: "Schedule payment" },
            { icon: FileText, label: "Download receipt" },
          ].map((a) => (
            <button key={a.label} className="live-tap flex flex-col items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-app-bg">
                <a.icon className="h-5 w-5 text-brand" />
              </span>
              <span className="text-xs text-muted-foreground">{a.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={onBack}
          className="live-tap mt-8 w-full rounded-xl bg-brand py-4 text-base font-medium text-brand-foreground"
        >
          Done
        </button>
      </div>
    );
  }

  /* ---------------- PIN ---------------- */
  if (step === "pin") {
    return (
      <div className="flex min-h-screen animate-screen-in flex-col bg-background px-6 pb-10 pt-4 [zoom:var(--app-zoom)]">
        <div className="flex items-center">
          <button
            onClick={() => {
              setPin("");
              setStep("confirm");
            }}
            aria-label="Back"
            className="live-tap rounded-full bg-app-bg p-2"
          >
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="flex-1 pr-9 text-center text-lg font-semibold text-foreground">
            Enter M-PESA PIN
          </h1>
        </div>

        <div className="mt-14 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-brand-red">
            {initialsOf(name)}
          </div>
          <p className="text-center text-lg uppercase text-muted-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">
            Ksh. {formatKsh(value)}&nbsp; Fee:Ksh. {formatKsh(fee)}
          </p>
        </div>

        <div className="mt-10 flex justify-center gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-lg border ${
                pinError ? "border-brand-red" : "border-brand"
              }`}
            >
              {pin.length > i ? (
                <span
                  className={`h-4 w-4 rounded-full bg-brand ${verifying ? "animate-sway" : ""}`}
                  style={verifying ? { animationDelay: `${i * 0.12}s` } : undefined}
                />
              ) : null}
            </div>
          ))}
        </div>
        {pinError && <p className="mt-3 text-center text-sm text-brand-red">Wrong PIN. Try again.</p>}

        <div className="mt-auto grid grid-cols-3 gap-y-8 pt-12 text-3xl text-foreground">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button key={d} onClick={() => pressPin(d)} className="py-2 active:opacity-50">
              {d}
            </button>
          ))}
          <span className="flex items-center justify-center">
            <Fingerprint className="h-7 w-7 text-brand-red" />
          </span>
          <button onClick={() => pressPin("0")} className="py-2 active:opacity-50">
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

  /* ---------------- Confirm ---------------- */
  if (step === "confirm" && isSend) {
    const rows = [
      { label: "Send to", value: name },
      { label: "Amount", value: `Ksh ${formatKsh(value)}` },
      { label: "Transaction cost", value: "N/A" },
      ...(interest > 0 ? [{ label: "Interest Fee", value: `Ksh ${formatKsh(interest)}` }] : []),
    ];
    return (
      <div className="flex min-h-screen animate-screen-in flex-col bg-background px-4 pb-8 pt-4 [zoom:var(--app-zoom)]">
        <div className="flex items-center">
          <button onClick={() => setStep("form")} aria-label="Back" className="live-tap rounded-full bg-app-bg p-2.5">
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="flex-1 pr-10 text-center text-lg text-foreground">Confirm</h1>
        </div>
        <div className="relative my-auto">
          <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-2xl bg-gradient-to-r from-truecaller to-brand" />
          <div className="absolute left-1/2 top-0 z-10 flex h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-border bg-app-bg text-xl font-bold text-truecaller">
            {initialsOf(name)}
          </div>
          <div className="animate-pop-in rounded-2xl border border-border bg-background pb-4 pt-14">
            <p className="pb-5 text-center text-lg text-foreground">Send money to mobile number</p>
            <div className="divide-y divide-border border-t border-border px-4">
              {rows.map((row) => (
                <div key={row.label} className="py-4">
                  <p className="text-sm text-muted-foreground">{row.label}</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <button
          onClick={() => setStep("pin")}
          className="live-tap w-full rounded-xl bg-truecaller py-4 text-base font-medium text-truecaller-foreground shadow-md"
        >
          Send
        </button>
      </div>
    );
  }

  if (step === "confirm") {
    const rows = isPaybill
      ? [
          { label: "Paybill number", value: `${till} - ${name}` },
          { label: "Account number", value: account },
          { label: "Amount", value: `Ksh ${formatKsh(value)}` },
          { label: "Transaction cost", value: `Ksh ${formatKsh(fee)}` },
        ]
      : [
          { label: "Till Number:", value: till },
          { label: "Pay to", value: name },
          { label: "Amount", value: `Ksh ${formatKsh(value)}` },
          { label: "Transaction cost", value: "N/A" },
        ];

    return (
      <div className="flex min-h-screen animate-screen-in flex-col bg-background px-4 pb-8 pt-4 [zoom:var(--app-zoom)]">
        <div className="flex items-center">
          <button
            onClick={() => setStep("form")}
            aria-label="Back"
            className="live-tap rounded-full bg-app-bg p-2"
          >
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="flex-1 pr-9 text-center text-lg font-semibold text-foreground">Confirm</h1>
        </div>

        <div className="relative my-auto">
          <div className="absolute left-1/2 top-0 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-app-bg text-base font-bold text-brand-red">
            {initialsOf(name)}
          </div>
          <div className="rounded-2xl border border-border border-t-2 border-t-brand bg-background pb-2 pt-12">
            <p className="pb-4 text-center text-lg text-foreground">
              Pay to {isPaybill ? "Paybill" : "Buy Goods"}
            </p>
            <div className="divide-y divide-border border-t border-border px-5">
              {rows.map((row) => (
                <div key={row.label} className="py-4">
                  <p className="text-sm text-muted-foreground">{row.label}</p>
                  <p className="mt-1 text-base font-bold text-foreground">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => setStep("pin")}
          className="live-tap w-full rounded-xl bg-brand py-4 text-base font-medium text-brand-foreground"
        >
          Pay
        </button>
      </div>
    );
  }

  /* ---------------- Form ---------------- */
  return (
    <div className="relative min-h-screen animate-screen-in bg-background pb-12 [zoom:var(--app-zoom)]">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-foreground/85 px-8 py-6">
            <Loader2 className="h-7 w-7 animate-spin text-background" />
            <span className="text-base font-medium text-background">Loading...</span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 flex items-center gap-3 bg-background px-4 py-4">
        <button onClick={onBack} aria-label="Back" className="live-tap -ml-2 p-2">
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="flex-1 pr-8 text-center text-lg font-semibold text-foreground">
          {isSend ? "Send Money" : "Lipa na M-PESA"}
        </h1>
      </header>

      <div className="mx-4 flex rounded-full bg-app-bg p-1">
        {(isSend ? sendTabs : tabs).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`live-tap flex-1 truncate rounded-full px-2 py-3 text-sm font-medium transition-all ${
              tab === t ? "bg-brand text-brand-foreground shadow-sm" : "text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!isPaybill && (
        <section className="mt-6 px-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Favourites</h2>
            <button className="live-tap text-sm text-muted-foreground">View All</button>
          </div>
          <div className="mt-4 flex w-14 flex-col items-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-app-bg">
              <Plus className="h-5 w-5 text-brand-red" />
            </span>
            <span className="text-sm text-muted-foreground">Add</span>
          </div>
        </section>
      )}

      <section className="mt-6 px-4">
        <label className="block text-sm text-muted-foreground">
          {isSend ? "Enter Phone Number" : fieldLabel}
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-border px-4 py-4">
          <input
            value={till}
            onChange={(e) => setTill(e.target.value.replace(/\D/g, "").slice(0, isSend ? 10 : 12))}
            inputMode="numeric"
            placeholder={isSend ? "Enter Phone Number" : fieldLabel}
            className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
          {isPaybill && <Search className="h-5 w-5 shrink-0 text-brand" />}
          {isSend && <Contact className="h-6 w-6 shrink-0 text-brand" />}
          {(isPaybill || isSend) && <span className="h-6 w-px shrink-0 bg-border" />}
          <QrCode className="h-6 w-6 shrink-0 text-brand" />
        </div>
        {lookingUp ? (
          <p className="mt-2 flex h-5 items-center">
            <Loader2 className="h-4 w-4 animate-spin text-brand" />
          </p>
        ) : shownName ? (
          <p className="mt-2 animate-fade-in text-sm font-semibold uppercase text-brand">{shownName}</p>
        ) : null}
      </section>

      {isPaybill && (
        <section className="mt-6 px-4">
          <label className="block text-sm text-muted-foreground">Enter account number</label>
          <div className="mt-2 rounded-xl border border-border px-4 py-4">
            <input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="Enter account number"
              className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
        </section>
      )}

      <section className="mt-6 px-4">
        <label className="block text-sm text-muted-foreground">Enter amount</label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-border px-4 py-4">
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder="0"
            className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
          <span className="shrink-0 text-base font-medium text-foreground">Ksh</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {isSend
            ? `Balance: Ksh ${formatKsh(balance)} - Fuliza: Ksh ${formatKsh(Number(user?.fuliza ?? 0))}`
            : "Balance: Ksh ******"}
        </p>
      </section>

      <section className="mt-6 px-4">
        <h2 className="text-base font-bold text-foreground">Select Payment Method</h2>
        {isSend ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[
              { id: "mpesa", title: "M-PESA", sub: `Bal. Ksh. ${formatKsh(balance)}` },
              { id: "shiriki", title: "Shiriki Pay", sub: "Select" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`live-tap relative flex items-center gap-3 overflow-hidden rounded-lg border-2 px-3 py-3 text-left ${
                  method === m.id ? "border-brand bg-brand-soft" : "border-border bg-background"
                }`}
              >
                {m.id === "mpesa" ? (
                  <img src={smMpesa.url} alt="" className="h-6 w-8 shrink-0 object-contain" />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-base font-bold text-brand">S</span>
                )}
                <span className="min-w-0">
                  <span className="block text-base font-medium text-foreground">{m.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{m.sub}</span>
                </span>
                {method === m.id && (
                  <span className="absolute right-0 top-0 h-7 w-7 bg-brand [clip-path:polygon(0_0,100%_0,100%_100%)]">
                    <Check className="absolute right-0.5 top-0.5 h-3 w-3 text-brand-foreground" strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
        <div className={`mt-3 grid gap-3 ${isSend ? "grid-cols-2" : "grid-cols-3"}`}>
          {[
            { id: "mpesa", title: "M-PESA", sub: isSend ? `Bal. Ksh. ${formatKsh(balance)}` : "Ksh. ******" },
            {
              id: "bonga",
              title: "Bonga Points",
              sub: `Ksh. ${Number(user?.bonga ?? 0).toLocaleString("en-KE")}`,
            },
            { id: "shiriki", title: "Shiriki Pay", sub: "Select" },
          ].filter((m) => !isSend || m.id !== "bonga").map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`live-tap relative overflow-hidden rounded-xl border p-3 text-center ${
                method === m.id ? "border-brand bg-brand-soft" : "border-border bg-background"
              }`}
            >
              <span className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-app-bg text-xs font-bold text-brand">
                {m.id === "mpesa" ? (
                  <span className="text-brand-red">M</span>
                ) : m.id === "bonga" ? (
                  "B"
                ) : (
                  "S"
                )}
              </span>
              <span className="block text-sm text-foreground">{m.title}</span>
              <span className="block text-xs text-muted-foreground">{m.sub}</span>
            </button>
          ))}
        </div>
        )}
      </section>

      <div className="mt-8 px-4">
        <button
          onClick={startConfirm}
          disabled
          className={`w-full rounded-xl py-4 text-base font-medium ${
            ready ? "live-tap bg-brand text-brand-foreground" : "bg-muted text-background"
          }`}
        >
          Continue
        </button>
      </div>

      <section className="mt-8 px-4">
        <h2 className="text-base font-bold text-foreground">Do More</h2>
        {isSend ? (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { label: "Send to\nMany", icon: <img src={smMany.url} alt="" className="h-9 w-9 object-contain" /> },
              { label: "Request\nMoney", icon: <img src={smRequest.url} alt="" className="h-9 w-9 object-contain" /> },
              { label: "Invest to\nZiiDi", icon: <img src={smZiidi.url} alt="" className="h-9 w-12 object-contain" /> },
            ].map((d) => (
              <button key={d.label} className="live-tap flex flex-col items-center gap-2 rounded-3xl bg-background px-2 pb-8 pt-5 shadow-lg">
                {d.icon}
                <span className="whitespace-pre-line text-center text-sm text-foreground">{d.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <button className="live-tap mt-3 flex w-1/2 flex-col items-center gap-2 rounded-2xl border border-border p-5">
            <ShieldCheck className="h-7 w-7 text-brand" />
            <span className="text-sm text-foreground">Bill Manager</span>
          </button>
        )}
      </section>
    </div>
  );
}
