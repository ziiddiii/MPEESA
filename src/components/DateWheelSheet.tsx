import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ITEM = 44;

function Column({
  items,
  index,
  onChange,
}: {
  items: string[];
  index: number;
  onChange: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = index * ITEM;
    if (Math.abs(el.scrollTop - target) > 2) el.scrollTo({ top: target });
  }, [index, items.length]);

  return (
    <div
      ref={ref}
      onScroll={() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          const el = ref.current;
          if (!el) return;
          const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ITEM)));
          if (i !== index) onChange(i);
          el.scrollTo({ top: i * ITEM, behavior: "smooth" });
        }, 90);
      }}
      className="h-[220px] flex-1 snap-y snap-mandatory overflow-y-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div style={{ height: ITEM * 2 }} />
      {items.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => onChange(i)}
          style={{ height: ITEM }}
          className={`flex w-full snap-center items-center justify-center text-xl transition-colors ${
            i === index
              ? "font-bold text-foreground"
              : Math.abs(i - index) === 1
                ? "text-muted-foreground"
                : "text-muted-foreground/40"
          }`}
        >
          {label}
        </button>
      ))}
      <div style={{ height: ITEM * 2 }} />
    </div>
  );
}

/** Wheel-style day / month / year picker shown in a bottom sheet. */
export function DateWheelSheet({
  value,
  min,
  max,
  onCancel,
  onConfirm,
}: {
  value: string;
  min?: string | undefined;
  max?: string | undefined;
  onCancel: () => void;
  onConfirm: (v: string) => void;
}) {
  const init = new Date(`${value}T00:00:00`);
  const [year, setYear] = useState(init.getFullYear());
  const [month, setMonth] = useState(init.getMonth());
  const [day, setDay] = useState(init.getDate());

  const years = Array.from({ length: 8 }, (_, i) => init.getFullYear() - 5 + i);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => String(i + 1));
  const safeDay = Math.min(day, daysInMonth);

  const p = (n: number) => String(n).padStart(2, "0");
  const iso = `${year}-${p(month + 1)}-${p(safeDay)}`;
  const invalid = Boolean((min && iso < min) || (max && iso > max));

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-foreground/40">
      <div className="w-full animate-fade-in rounded-t-3xl bg-background px-4 pb-6 pt-3">
        <span className="mx-auto block h-1.5 w-12 rounded-full bg-border" />
        <button
          onClick={onCancel}
          aria-label="Back"
          className="mt-3 flex h-11 w-11 items-center justify-center rounded-full bg-app-bg"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>

        <div className="relative mt-2 flex">
          <span className="pointer-events-none absolute inset-x-0 top-1/2 -mt-[22px] h-[44px] rounded-lg bg-app-bg/60" />
          <Column items={days} index={safeDay - 1} onChange={(i) => setDay(i + 1)} />
          <Column items={MONTHS} index={month} onChange={setMonth} />
          <Column
            items={years.map(String)}
            index={years.indexOf(year)}
            onChange={(i) => setYear(years[i]!)}
          />
        </div>

        {invalid && (
          <p className="mt-2 text-center text-sm text-brand-red">
            Pick a date within your account transaction history.
          </p>
        )}

        <button
          onClick={() => !invalid && onConfirm(iso)}
          disabled={invalid}
          className="mt-4 w-full rounded-lg bg-brand py-4 text-lg font-medium text-brand-foreground disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
