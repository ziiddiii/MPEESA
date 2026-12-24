import { useEffect, useState } from "react";
import { supabase } from "@/lib/unavailable-data";

export type AppUser = {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  pin: string;
  balance: number;
  fuliza: number;
  airtime: number;
  bonga: number;
};

export type Transaction = {
  id: string;
  user_id: string;
  name: string;
  reference: string;
  code: string;
  amount: number;
  direction: string;
  occurred_at: string;
};

export function formatKsh(n: number) {
  return n.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** ZiiDi Trader transactions are presented as Safaricom Limited. */
export function displayName(name: string) {
  return /ziidi/i.test(name) ? "Safaricom Limited" : name;
}


const REFRESH_EVENT = "app-data-refresh";

/** Triggers every live hook to re-fetch the latest figures. */
export function refreshAppData() {
  window.dispatchEvent(new Event(REFRESH_EVENT));
}

export function useActiveUser() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from("app_users")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!alive) return;
      setUser((data as AppUser) ?? null);
      setLoading(false);
    };
    load();

    window.addEventListener(REFRESH_EVENT, load);

    const channel = supabase
      .channel("app_users_live")
      .on("postgres_changes", { event: "*", schema: "public", table: "app_users" }, () => load())
      .subscribe();

    return () => {
      alive = false;
      window.removeEventListener(REFRESH_EVENT, load);
      supabase.removeChannel(channel);
    };
  }, []);

  return { user, loading };
}

export function useAllUsers() {
  const [users, setUsers] = useState<AppUser[]>([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from("app_users")
        .select("*")
        .order("created_at", { ascending: false });
      if (!alive) return;
      setUsers((data as AppUser[]) ?? []);
    };
    load();

    const channel = supabase
      .channel("app_users_all")
      .on("postgres_changes", { event: "*", schema: "public", table: "app_users" }, () => load())
      .subscribe();

    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return users;
}

export function useTransactions(userId?: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("occurred_at", { ascending: false });
      if (!alive) return;
      setTransactions((data as Transaction[]) ?? []);
    };
    load();

    window.addEventListener(REFRESH_EVENT, load);

    const channel = supabase
      .channel("transactions_live")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => load())
      .subscribe();

    return () => {
      alive = false;
      window.removeEventListener(REFRESH_EVENT, load);
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return transactions;
}

/** Admin-set 3-character prefix for today's transaction codes. */
let codePrefix = { value: "", date: "" };

function todayKey(d = new Date()) {
  return d.toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}

export async function loadCodePrefix() {
  const { data } = await supabase
    .from("app_settings" as never)
    .select("value")
    .eq("key", "code_prefix")
    .maybeSingle();
  try {
    const parsed = JSON.parse((data as { value?: string } | null)?.value ?? "{}");
    codePrefix = { value: parsed.value ?? "", date: parsed.date ?? "" };
  } catch {
    codePrefix = { value: "", date: "" };
  }
  return codePrefix;
}

export async function saveCodePrefix(value: string) {
  const v = value.trim().toUpperCase().slice(0, 3);
  codePrefix = { value: v, date: todayKey() };
  await supabase
    .from("app_settings" as never)
    .upsert({ key: "code_prefix", value: JSON.stringify(codePrefix), updated_at: new Date().toISOString() } as never);
  return codePrefix;
}

if (typeof window !== "undefined") {
  loadCodePrefix();
  supabase
    .channel("app_settings_live")
    .on("postgres_changes", { event: "*", schema: "public", table: "app_settings" }, () => loadCodePrefix())
    .subscribe();
}

/** Receipt codes follow a daily letter sequence: 20 Aug 2026 = UHK, 21st = UHL, 22nd = UHM ...
 *  If admin set a prefix for today, codes start with that prefix instead. */
export function receiptCode(date: Date | string = new Date()) {
  const d = typeof date === "string" ? new Date(date) : date;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const tail = Array.from(
    { length: 7 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
  if (codePrefix.value.length === 3 && codePrefix.date === todayKey(d)) {
    return `${codePrefix.value}${tail}`;
  }
  const base = Date.UTC(2026, 7, 20);
  const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = Math.round((day - base) / 86400000);
  const letter = String.fromCharCode(
    ((((("K".charCodeAt(0) - 65 + offset) % 26) + 26) % 26) + 65),
  );
  return `UH${letter}${tail}`;
}



export function useIncomingAlert(userId?: string) {
  const [alert, setAlert] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel("incoming_alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "transactions" },
        (payload) => {
          const tx = payload.new as Transaction;
          if (tx.user_id === userId) setAlert(tx);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { alert, dismiss: () => setAlert(null) };
}

export type Till = {
  id: string;
  till_number: string;
  name: string;
  kind: string;
};

/** Saved till / paybill numbers managed from the admin panel. */
export function useTills() {
  const [tills, setTills] = useState<Till[]>([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from("tills")
        .select("*")
        .order("created_at", { ascending: false });
      if (!alive) return;
      setTills((data as Till[]) ?? []);
    };
    load();

    window.addEventListener(REFRESH_EVENT, load);
    const channel = supabase
      .channel("tills_live")
      .on("postgres_changes", { event: "*", schema: "public", table: "tills" }, () => load())
      .subscribe();

    return () => {
      alive = false;
      window.removeEventListener(REFRESH_EVENT, load);
      supabase.removeChannel(channel);
    };
  }, []);

  return tills;
}
