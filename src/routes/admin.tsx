import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/unavailable-data";
import { useAllUsers, useTransactions, useTills, formatKsh, receiptCode, loadCodePrefix, saveCodePrefix } from "@/lib/appData";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Mpesakenya — Administration Preview" },
      {
        name: "description",
        content:
          "Manage the demo user profile, balances, Fuliza limit, transactions and send money alerts in real time.",
      },
      { property: "og:title", content: "Mpesakenya — Administration Preview" },
      {
        property: "og:description",
        content: "Create users, add transactions and push instant received-money alerts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminGate,
});

function AdminGate() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <p role="status" className="p-4 text-center">Opening administration preview…</p>;
  return <><div role="status" className="bg-brand-soft p-4 text-center text-sm text-foreground">Administration preview only. Saving is disabled until Lovable Cloud and secure sign-in are connected.</div><fieldset disabled className="m-0 min-w-0 border-0 p-0"><Admin /></fieldset></>;
}

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand";
const label = "block text-xs font-medium text-muted-foreground mb-1";
const card = "rounded-2xl bg-background p-5 shadow-sm";
const btn =
  "w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground disabled:opacity-50";

function localNow() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

const blankProfile = {
  first_name: "",
  last_name: "",
  phone: "",
  pin: "",
  balance: "0",
  fuliza: "0",
  airtime: "0",
  bonga: "0",
};

function Admin() {
  const users = useAllUsers();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const user = creating ? null : (users.find((u) => u.id === selectedId) ?? users[0] ?? null);
  const transactions = useTransactions(user?.id);

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    pin: "",
    balance: "0",
    fuliza: "0",
    airtime: "0",
    bonga: "0",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setProfile(blankProfile);
      return;
    }
    setProfile({
      first_name: user.first_name,
      last_name: user.last_name,
      phone: user.phone,
      pin: user.pin,
      balance: String(user.balance),
      fuliza: String(user.fuliza),
      airtime: String(user.airtime ?? 0),
      bonga: String(user.bonga ?? 0),
    });
  }, [user]);

  const saveUser = async () => {
    setSaving(true);
    const payload = {
      first_name: profile.first_name.trim(),
      last_name: profile.last_name.trim(),
      phone: profile.phone.trim(),
      pin: profile.pin.trim(),
      balance: Number(profile.balance) || 0,
      fuliza: Number(profile.fuliza) || 0,
      airtime: Number(profile.airtime) || 0,
      bonga: Number(profile.bonga) || 0,
    };
    if (user) {
      const { error } = await supabase.from("app_users").update(payload).eq("id", user.id);
      setSaving(false);
      toast[error ? "error" : "success"](error ? error.message : "User saved");
      return;
    }
    const { data, error } = await supabase.from("app_users").insert(payload).select().single();
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setCreating(false);
    setSelectedId(data.id);
    toast.success("User added");
  };

  const [tx, setTx] = useState({
    name: "",
    reference: "",
    code: "",
    amount: "",
    direction: "sent",
    occurred_at: localNow(),
  });

  const addTx = async () => {
    if (!user) {
      toast.error("Create a user first");
      return;
    }
    const raw = Number(tx.amount) || 0;
    const amount = Math.abs(raw);
    // A negative amount is shorthand for a debit: it always deducts from the balance.
    const direction = raw < 0 ? "sent" : tx.direction;
    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      name: tx.name.trim(),
      reference: tx.reference.trim(),
      code: tx.code.trim().toUpperCase() || receiptCode(new Date(tx.occurred_at)),
      amount,
      direction,
      occurred_at: new Date(tx.occurred_at).toISOString(),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    const next =
      direction === "received" ? Number(user.balance) + amount : Number(user.balance) - amount;
    await supabase.from("app_users").update({ balance: next }).eq("id", user.id);

    setTx({ ...tx, name: "", reference: "", code: "", amount: "" });
    toast.success("Transaction added");
  };

  const [send, setSend] = useState({
    name: "ZiiDi Trader",
    account: "3974",
    code: "",
    amount: "",
  });

  const sendMoney = async () => {
    if (!user) {
      toast.error("Create a user first");
      return;
    }
    const amount = Number(send.amount) || 0;
    if (amount <= 0) {
      toast.error("Enter an amount");
      return;
    }
    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      name: send.name.trim(),
      reference: send.account.trim(),
      code: send.code.trim().toUpperCase() || receiptCode(),
      amount,
      direction: "received",
      occurred_at: new Date().toISOString(),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    await supabase
      .from("app_users")
      .update({ balance: Number(user.balance) + amount })
      .eq("id", user.id);
    setSend({ ...send, amount: "", code: "" });
    toast.success("Amount sent to user");
  };

  const tills = useTills();
  const [till, setTill] = useState({ till_number: "", name: "", kind: "buygoods" });

  const saveTill = async () => {
    const number = till.till_number.trim();
    const tillName = till.name.trim();
    if (!number || !tillName) {
      toast.error("Enter a till number and name");
      return;
    }
    const { error } = await supabase
      .from("tills")
      .upsert({ till_number: number, name: tillName, kind: till.kind }, { onConflict: "till_number" });
    if (error) {
      toast.error(error.message);
      return;
    }
    setTill({ till_number: "", name: "", kind: till.kind });
    toast.success("Till saved");
  };

  const [contact, setContact] = useState({ phone: "", name: "" });
  const saveContact = async () => {
    const phone = contact.phone.trim();
    const cname = contact.name.trim();
    if (phone.length !== 10 || !cname) {
      toast.error("Enter a 10-digit phone number and a name");
      return;
    }
    const { error } = await supabase
      .from("tills")
      .upsert({ till_number: phone, name: cname.toUpperCase(), kind: "mobile" }, { onConflict: "till_number" });
    if (error) {
      toast.error(error.message);
      return;
    }
    setContact({ phone: "", name: "" });
    toast.success("Phone number saved");
  };

  const removeTill = async (id: string) => {
    await supabase.from("tills").delete().eq("id", id);
  };

  const removeTx = async (id: string) => {
    await supabase.from("transactions").delete().eq("id", id);
  };

  return (
    <div className="min-h-screen bg-app-bg px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-5">
        <header>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">
            Controls are copied from Mpesakenya. Data and live updates are not connected yet.
          </p>
        </header>

        <CodePrefixSection card={card} />

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold text-foreground">Users ({users.length})</h2>
          <div className="flex flex-wrap gap-2">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  setCreating(false);
                  setSelectedId(u.id);
                }}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  !creating && user?.id === u.id
                    ? "bg-brand text-brand-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {u.first_name} {u.last_name}
              </button>
            ))}
            <button
              onClick={() => {
                setCreating(true);
                setSelectedId(null);
                setProfile(blankProfile);
              }}
              className={`rounded-full px-3 py-1.5 text-sm ${
                creating ? "bg-brand text-brand-foreground" : "bg-muted text-foreground"
              }`}
            >
              + New user
            </button>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-lg font-bold text-foreground">
            {user ? "User details" : "New user details"}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>First name</span>
              <input
                className={input}
                value={profile.first_name}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Last name</span>
              <input
                className={input}
                value={profile.last_name}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Phone number</span>
              <input
                className={input}
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>User PIN</span>
              <input
                className={input}
                maxLength={4}
                value={profile.pin}
                onChange={(e) => setProfile({ ...profile, pin: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Balance (Ksh)</span>
              <input
                className={input}
                type="number"
                value={profile.balance}
                onChange={(e) => setProfile({ ...profile, balance: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Fuliza available (Ksh)</span>
              <input
                className={input}
                type="number"
                value={profile.fuliza}
                onChange={(e) => setProfile({ ...profile, fuliza: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Airtime balance (Ksh)</span>
              <input
                className={input}
                type="number"
                value={profile.airtime}
                onChange={(e) => setProfile({ ...profile, airtime: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Bonga points</span>
              <input
                className={input}
                type="number"
                value={profile.bonga}
                onChange={(e) => setProfile({ ...profile, bonga: e.target.value })}
              />
            </div>
          </div>
          <button onClick={saveUser} disabled={saving} className={`${btn} mt-4`}>
            {user ? "Save user" : "Add user"}
          </button>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-lg font-bold text-foreground">Add transaction</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>Name</span>
              <input
                className={input}
                value={tx.name}
                onChange={(e) => setTx({ ...tx, name: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Reference / phone</span>
              <input
                className={input}
                value={tx.reference}
                onChange={(e) => setTx({ ...tx, reference: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Transaction code</span>
              <input
                className={input}
                placeholder="UHJ0T3QCJ0"
                value={tx.code}
                onChange={(e) => setTx({ ...tx, code: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Amount (Ksh) — use − to debit</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setTx((t) => {
                      const n = Number(t.amount) || 0;
                      return { ...t, amount: n === 0 ? t.amount : String(-n) };
                    })
                  }
                  className="shrink-0 rounded-xl border border-border px-4 font-bold text-foreground"
                  aria-label="Toggle debit or credit"
                >
                  ±
                </button>
                <input
                  className={input}
                  type="number"
                  value={tx.amount}
                  onChange={(e) => setTx({ ...tx, amount: e.target.value })}
                />
              </div>
              {tx.amount !== "" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {(Number(tx.amount) || 0) < 0 || tx.direction === "sent"
                    ? `Deducts Ksh ${Math.abs(Number(tx.amount) || 0)} from the balance`
                    : `Adds Ksh ${Math.abs(Number(tx.amount) || 0)} to the balance`}
                </p>
              )}
            </div>

            <div>
              <span className={label}>Direction</span>
              <select
                className={input}
                value={tx.direction}
                onChange={(e) => setTx({ ...tx, direction: e.target.value })}
              >
                <option value="sent">Sent</option>
                <option value="received">Received</option>
              </select>
            </div>
            <div>
              <span className={label}>Date &amp; exact time</span>
              <input
                className={input}
                type="datetime-local"
                value={tx.occurred_at}
                onChange={(e) => setTx({ ...tx, occurred_at: e.target.value })}
              />
            </div>
          </div>
          <button onClick={addTx} className={`${btn} mt-4`}>
            Add transaction
          </button>
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-bold text-foreground">Saved till numbers</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Typing a saved till number on Lipa na M-PESA shows its name in green.
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <span className={label}>Till / Paybill number</span>
              <input
                className={input}
                value={till.till_number}
                onChange={(e) =>
                  setTill({ ...till, till_number: e.target.value.replace(/\D/g, "") })
                }
              />
            </div>
            <div>
              <span className={label}>Business name</span>
              <input
                className={input}
                value={till.name}
                onChange={(e) => setTill({ ...till, name: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Type</span>
              <select
                className={input}
                value={till.kind}
                onChange={(e) => setTill({ ...till, kind: e.target.value })}
              >
                <option value="buygoods">Buy Goods</option>
                <option value="paybill">Paybill</option>
              </select>
            </div>
          </div>
          <button onClick={saveTill} className={`${btn} mt-4`}>
            Save till number
          </button>

          <ul className="mt-4 divide-y divide-border">
            {tills.filter((t) => t.kind !== "mobile").map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-foreground">
                  <span className="font-semibold">{t.till_number}</span>{" "}
                  <span className="text-brand">{t.name}</span>{" "}
                  <span className="text-xs text-muted-foreground">
                    ({t.kind === "paybill" ? "Paybill" : "Buy Goods"})
                  </span>
                </span>
                <button
                  onClick={() => removeTill(t.id)}
                  className="text-xs font-semibold text-destructive"
                >
                  Remove
                </button>
              </li>
            ))}
            {tills.filter((t) => t.kind !== "mobile").length === 0 && (
              <li className="py-2 text-sm text-muted-foreground">No saved till numbers yet.</li>
            )}
          </ul>
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-bold text-foreground">Send money contacts</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Typing a saved phone number on Send Money shows the name in green.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>Phone number</span>
              <input
                className={input}
                inputMode="numeric"
                placeholder="07XXXXXXXX"
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              />
            </div>
            <div>
              <span className={label}>Name</span>
              <input
                className={input}
                value={contact.name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
              />
            </div>
          </div>
          <button onClick={saveContact} className={`${btn} mt-4`}>
            Save phone number
          </button>
          <ul className="mt-4 divide-y divide-border">
            {tills.filter((t) => t.kind === "mobile").map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-foreground">
                  <span className="font-semibold">{t.till_number}</span>{" "}
                  <span className="text-brand">{t.name}</span>
                </span>
                <button onClick={() => removeTill(t.id)} className="text-xs font-semibold text-destructive">
                  Remove
                </button>
              </li>
            ))}
            {tills.filter((t) => t.kind === "mobile").length === 0 && (
              <li className="py-2 text-sm text-muted-foreground">No saved phone numbers yet.</li>
            )}
          </ul>
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-bold text-foreground">Send money to user</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Pushes an instant received-money popup on the user app.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>Sender name</span>
              <input
                className={input}
                value={send.name}
                onChange={(e) => setSend({ ...send, name: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>To account</span>
              <input
                className={input}
                value={send.account}
                onChange={(e) => setSend({ ...send, account: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Transaction code</span>
              <input
                className={input}
                value={send.code}
                onChange={(e) => setSend({ ...send, code: e.target.value })}
              />
            </div>
            <div>
              <span className={label}>Amount (KES)</span>
              <input
                className={input}
                type="number"
                value={send.amount}
                onChange={(e) => setSend({ ...send, amount: e.target.value })}
              />
            </div>
          </div>
          <button onClick={sendMoney} className={`${btn} mt-4`}>
            Send amount
          </button>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-lg font-bold text-foreground">
            Transactions ({transactions.length})
          </h2>
          <ul className="divide-y divide-border">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-foreground">
                    {t.name} · {t.code || t.reference}
                  </span>
                  <span className="block text-muted-foreground">
                    {new Date(t.occurred_at).toLocaleString("en-KE")}
                  </span>
                </span>
                <span
                  className={t.direction === "received" ? "text-brand" : "text-muted-foreground"}
                >
                  {t.direction === "received" ? "+" : "-"}Ksh {formatKsh(Number(t.amount))}
                </span>
                <button onClick={() => removeTx(t.id)} className="text-xs text-brand-red">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function CodePrefixSection({ card }: { card: string }) {
  const [prefix, setPrefix] = useState("");
  const [current, setCurrent] = useState<{ value: string; date: string } | null>(null);
  useEffect(() => {
    loadCodePrefix().then((p) => {
      setCurrent(p);
      setPrefix(p.value);
    });
  }, []);
  const save = async () => {
    if (!/^[A-Z0-9]{3}$/.test(prefix)) {
      toast.error("Enter exactly 3 letters or digits");
      return;
    }
    setCurrent(await saveCodePrefix(prefix));
    toast.success("Today's code prefix saved");
  };
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
  return (
    <section className={card}>
      <h2 className="mb-1 text-lg font-bold text-foreground">Transaction code for the day</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        All new transaction codes today will start with these 3 characters.
      </p>
      <div className="flex gap-2">
        <input
          value={prefix}
          maxLength={3}
          onChange={(e) => setPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          placeholder="e.g. UHM"
          className="w-32 rounded-lg border border-border bg-background px-3 py-2 font-mono uppercase text-foreground"
        />
        <button onClick={save} className="rounded-lg bg-brand px-4 py-2 text-brand-foreground">
          Save
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {current?.value && current.date === today
          ? `Active today: ${current.value}XXXXXXX`
          : "Not set for today — default daily code is used."}
      </p>
    </section>
  );
}
