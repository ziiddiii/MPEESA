import { useEffect, useRef, useState, type TouchEvent } from "react";
import {
  Bell,
  Search,
  Eye,
  RefreshCw,
  EyeOff,
  Send,
  ShoppingBasket,
  Download,
  ArrowDownUp,
  Globe,
  PhoneCall,
  Gift,
  Wifi,
  ChevronUp,
  ChevronRight,
  ChevronDown,
  QrCode,
} from "lucide-react";
import type { AppUser } from "@/lib/appData";
import { formatKsh, refreshAppData } from "@/lib/appData";
import mshwariLogo from "@/assets/mshwari.jpg.asset.json";
import ziidiLogo from "@/assets/ziidi-trader.jpg.asset.json";
import finZiidiTrader from "@/assets/fin-ziidi-trader.png.asset.json";
import finZiidi from "@/assets/fin-ziidi.png.asset.json";
import finTuunza from "@/assets/fin-tuunza.png.asset.json";
import finShirikipay from "@/assets/fin-shirikipay.png.asset.json";
import finMali from "@/assets/fin-mali.png.asset.json";

import qaSend from "@/assets/qa-send.png.asset.json";
import qaLipa from "@/assets/qa-lipa.png.asset.json";
import qaWithdraw from "@/assets/qa-withdraw.png.asset.json";
import qaPochi from "@/assets/qa-pochi.png.asset.json";
import qaBundles from "@/assets/qa-bundles.png.asset.json";
import qaAirtime from "@/assets/qa-airtime.png.asset.json";
import qaTunukiwa from "@/assets/qa-tunukiwa.png.asset.json";
import qaInternet from "@/assets/qa-internet.png.asset.json";
import capitalThirdFlow from "@/assets/capital-third-flow.jpeg.asset.json";
import safariSevens from "@/assets/safari-sevens.jpeg.asset.json";
import gamesOnTheGo from "@/assets/games-on-the-go.jpeg.asset.json";
import kenyaAirways from "@/assets/kenya-airways.jpeg.asset.json";
import entBaze from "@/assets/ent-baze.png.asset.json";
import entGames from "@/assets/ent-games.png.asset.json";
import entNewspaper from "@/assets/ent-newspaper.png.asset.json";
import entSkiza from "@/assets/ent-skiza.png.asset.json";
import entVybcall from "@/assets/ent-vybcall.png.asset.json";
import logosFinancial from "@/assets/logos-financial.png.asset.json";
import logosInsure from "@/assets/logos-insure.png.asset.json";
import logosEvents from "@/assets/logos-events.png.asset.json";
import logosUtilities from "@/assets/logos-utilities.png.asset.json";
import logosBetting from "@/assets/logos-betting.png.asset.json";
import logosTravel from "@/assets/logos-travel.png.asset.json";
import logosShop from "@/assets/logos-shop.png.asset.json";
import logosBusiness from "@/assets/logos-business.png.asset.json";
import assistantImage from "@/assets/assistant.png.asset.json";
import categoryFinancial from "@/assets/category-financial.png.asset.json";
import categoryInsure from "@/assets/category-insure.png.asset.json";
import categoryEvents from "@/assets/category-events.png.asset.json";
import categoryUtilities from "@/assets/category-utilities.png.asset.json";
import categoryBetting from "@/assets/category-betting.png.asset.json";
import categoryTravel from "@/assets/category-travel.png.asset.json";
import categoryShop from "@/assets/category-shop.png.asset.json";
import categoryBusiness from "@/assets/category-business.png.asset.json";

const quickActions = [
  { img: qaSend.url, label: "Send\nMoney" },
  { img: qaLipa.url, label: "Lipa na\nM-PESA" },
  { img: qaWithdraw.url, label: "Withdraw\nMoney" },
  { img: qaPochi.url, label: "Pochi\nWallet" },
  { img: qaBundles.url, label: "Buy\nBundles" },
  { img: qaAirtime.url, label: "Airtime\nTop Up" },
  { img: qaTunukiwa.url, label: "Tunukiwa\nBundles" },
  { img: qaInternet.url, label: "Home\nInternet" },
] as const;

const tabs = ["Apps", "Send", "Pay", "Bundles"];

const promotions = [
  { src: capitalThirdFlow.url, alt: "Capital FM Third Flow Experience ticket promotion" },
  { src: safariSevens.url, alt: "Safari Sevens Kenya tickets promotion" },
  { src: gamesOnTheGo.url, alt: "Games on the Go promotion" },
  { src: kenyaAirways.url, alt: "Kenya Airways booking promotion" },
] as const;

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-KE", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Africa/Nairobi",
    }).format(new Date()),
  );

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const finances = [
  { name: "ZiiDi\nTrader", image: finZiidiTrader.url },
  { name: "ZiiDi Invest\n& Save", image: finZiidi.url },
  { name: "Tuunza\nMapato", image: finTuunza.url },
  { name: "ShirikiPay", image: finShirikipay.url },
  { name: "Mali", image: finMali.url },
];

const entertainment = [
  { image: entBaze.url, label: "Baze" },
  { image: entGames.url, label: "Games" },
  { image: entNewspaper.url, label: "Newspaper" },
  { image: entSkiza.url, label: "Skiza" },
  { image: entVybcall.url, label: "VybCall" },
];

const doMore = [
  { icon: categoryFinancial.url, label: "Financial\nServices", logos: logosFinancial.url },
  { icon: categoryInsure.url, label: "Insure and\nProtect", logos: logosInsure.url },
  { icon: categoryEvents.url, label: "Events &\nTickets", logos: logosEvents.url },
  { icon: categoryUtilities.url, label: "Pay for Utilities", logos: logosUtilities.url },
  { icon: categoryBetting.url, label: "Betting", logos: logosBetting.url },
  { icon: categoryTravel.url, label: "Book & Travel", logos: logosTravel.url },
  { icon: categoryShop.url, label: "Shop & Gift", logos: logosShop.url },
  { icon: categoryBusiness.url, label: "Safaricom\nBusiness", logos: logosBusiness.url },
];

function ActionIcon({
  Icon,
  accent,
}: {
  Icon: typeof Send;
  accent: string;
}) {
  return (
    <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-app-bg transition-transform duration-300">
      <Icon
        className={`h-6 w-6 ${accent === "full" ? "text-brand-red" : "text-brand"}`}
        strokeWidth={1.8}
      />
      {accent === "half" && (
        <Icon
          className="absolute h-6 w-6 text-brand-red [clip-path:inset(0_0_0_50%)]"
          strokeWidth={1.8}
        />
      )}
      {accent === "tr" && (
        <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-brand-red" />
      )}
      {accent === "br" && (
        <span className="absolute bottom-3.5 right-3.5 h-2.5 w-2.5 rounded-full bg-brand-red" />
      )}
    </span>
  );
}

export function HomeScreen({
  user,
  onOpenProfile,
  onOpenStatements,
  onOpenNotifications,
  onOpenLipa,
  onOpenSend,
}: {
  user: AppUser | null;
  onOpenProfile: () => void;
  onOpenStatements: () => void;
  onOpenNotifications: () => void;
  onOpenLipa: () => void;
  onOpenSend?: () => void;
}) {
  const [tab, setTab] = useState("Apps");
  const [hidden, setHidden] = useState(true);
  const [freqOpen, setFreqOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const pullStart = useRef<number | null>(null);
  const [card, setCard] = useState(0);
  const [promotion, setPromotion] = useState(0);
  const [greeting, setGreeting] = useState(getGreeting);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const promotionTimer = window.setInterval(
      () => setPromotion((current) => (current + 1) % promotions.length),
      3000,
    );
    const greetingTimer = window.setInterval(() => setGreeting(getGreeting()), 60000);

    return () => {
      window.clearInterval(promotionTimer);
      window.clearInterval(greetingTimer);
    };
  }, []);

  const initials = user
    ? `${user.first_name[0] ?? ""}${user.last_name[0] ?? ""}`.toUpperCase()
    : "";

  const doRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    refreshAppData();
    setTimeout(() => setRefreshing(false), 1200);
  };

  const onTouchStart = (e: TouchEvent) => {
    const y = e.touches[0]?.clientY ?? 0;
    pullStart.current = window.scrollY <= 0 ? y : null;
  };

  const onTouchMove = (e: TouchEvent) => {
    const start = pullStart.current;
    if (start === null) return;
    const y = e.touches[0]?.clientY ?? start;
    if (y - start > 70) {
      pullStart.current = null;
      doRefresh();
    }
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setCard(Math.round(el.scrollLeft / (el.clientWidth * 0.85)));
  };

  return (
    <>
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      className="min-h-screen animate-screen-in bg-app-bg pb-28 [zoom:var(--app-zoom)]"
    >
      {refreshing && (
        <div className="pointer-events-none fixed inset-x-0 top-2 z-40 flex justify-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background shadow-md">
            <RefreshCw className="h-5 w-5 animate-spin text-brand" />
          </span>
        </div>
      )}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-background px-4 py-4">
        <button onClick={onOpenProfile} className="live-tap flex items-center gap-3 text-left">
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brand-red/10 font-bold text-brand-red">
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-background">
              <ChevronDown className="h-3 w-3 text-brand-red" />
            </span>
          </span>
          <span>
             <span className="block text-sm text-muted-foreground">{greeting},</span>
            <span className="block text-xl font-medium text-foreground">
              {user?.first_name ?? ""} 👋
            </span>
          </span>
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="live-tap relative flex h-11 w-11 items-center justify-center rounded-full bg-app-bg"
          >
            <Bell className="h-5 w-5 text-brand" />
            <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 animate-pulse rounded-full bg-brand-red" />
          </button>
          <button className="live-tap flex h-11 w-11 items-center justify-center rounded-full bg-app-bg">
            <Search className="h-5 w-5 text-brand" />
          </button>
        </div>
      </header>

      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-4 [scrollbar-width:none]"
      >
        <div className="min-w-[85%] animate-pop-in snap-center overflow-hidden rounded-2xl border-l-4 border-brand bg-background p-5 shadow-sm">
          <p className="font-semibold text-brand">M-PESA Balance</p>
          <div className="mt-2 flex items-center gap-3">
            {hidden ? (
              <span className="shimmer-block h-7 w-36 rounded-md bg-app-bg" />
            ) : (
              <p className="text-2xl font-semibold text-foreground">
                Ksh {formatKsh(Number(user?.balance ?? 0))}
              </p>
            )}
            <button onClick={() => setHidden((h) => !h)} aria-label="Toggle balance">
              {hidden ? (
                <Eye className="h-5 w-5 text-muted-foreground" />
              ) : (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
          {hidden ? (
            <span className="shimmer-block mt-2 block h-4 w-52 rounded-md bg-app-bg" />
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              Available Fuliza: Ksh {formatKsh(Number(user?.fuliza ?? 0))}
            </p>
          )}
          <button
            onClick={onOpenStatements}
            className="live-tap mt-4 w-full rounded-xl border border-brand py-3 text-base font-medium text-brand"
          >
            View Statements
          </button>
        </div>
        <div className="min-w-[85%] animate-pop-in snap-center overflow-hidden rounded-2xl border-l-4 border-brand bg-background p-5 shadow-sm">
          <p className="font-semibold text-brand">My Balances</p>
          <div className="mt-2 flex items-start justify-between">
            <div>
              <p className="text-lg text-foreground">Airtime</p>
              <p className="text-xl font-semibold text-foreground">
                Ksh. {formatKsh(Number(user?.airtime ?? 0))}
              </p>
            </div>
            <span className="mt-1 h-12 w-px bg-border" />
            <div className="text-right">
              <p className="text-lg text-foreground">Bonga</p>
              <p className="text-xl font-semibold text-foreground">
                {Number(user?.bonga ?? 0).toLocaleString("en-KE")} Points
              </p>
            </div>
          </div>
          <button className="live-tap mt-4 w-full rounded-xl border border-brand py-3 text-base font-medium text-brand">
            View All Balances
          </button>
        </div>
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {[0, 1].map((i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${card === i ? "w-6 bg-brand" : "w-4 bg-border"}`}
          />
        ))}
      </div>

      <section className="mx-4 mt-4 rounded-2xl bg-background p-5">
        <div className="flex items-center justify-between">
           <h2 className="text-base font-bold text-foreground">Quick Actions</h2>
          <button className="live-tap flex items-center gap-1 font-medium text-brand">
            View all <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-4 gap-y-6">
          {quickActions.map(({ img, label }, i) => (
            <button
              key={label}
              onClick={label === "Lipa na\nM-PESA" ? onOpenLipa : label.startsWith("Send") ? onOpenSend : undefined}
              style={{ animationDelay: `${i * 45}ms` }}
              className="live-icon live-tap flex animate-pop-in flex-col items-center gap-2"
            >
              <img src={img} alt="" className="h-14 w-14 rounded-full" />
              <span className="whitespace-pre-line text-center text-xs leading-tight text-foreground">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-4 mt-4 rounded-2xl bg-background p-5">
        <div className="flex items-center justify-between">
           <h2 className="text-base font-bold text-foreground">Frequents</h2>
          <button
            onClick={() => setFreqOpen((open) => !open)}
            aria-label={freqOpen ? "Collapse Frequents" : "Expand Frequents"}
            aria-expanded={freqOpen}
            className="live-tap"
          >
            {freqOpen ? (
              <ChevronUp className="h-5 w-5 text-foreground" />
            ) : (
              <ChevronDown className="h-5 w-5 text-foreground" />
            )}
          </button>
        </div>
        {freqOpen && (
          <>
        <div className="mt-4 flex rounded-full bg-app-bg p-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`live-tap flex-1 rounded-full py-2.5 text-sm font-medium transition-all duration-300 ${
                tab === t
                  ? "scale-[1.02] bg-brand text-brand-foreground shadow-sm"
                  : "text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-6 flex gap-10">
          {[
            { name: "M-Shwari", logo: mshwariLogo.url },
            { name: "ZiiDi Trader", logo: ziidiLogo.url },
          ].map((app) => (
            <div
              key={app.name}
              className="live-icon flex w-24 animate-pop-in flex-col items-center gap-2"
            >
              <img
                src={app.logo}
                alt={`${app.name} logo`}
                loading="lazy"
                className="h-8 w-20 object-contain"
              />
              <span className="text-sm font-semibold text-foreground">{app.name}</span>
            </div>
          ))}
        </div>
          </>
        )}
      </section>

       <h2 className="mt-6 px-4 text-base font-bold text-foreground">
        Explore &amp; Discover Deals 🔥
      </h2>
       <div className="mx-4 mt-3 overflow-hidden rounded-2xl bg-background">
         <div
           className="flex transition-transform duration-500 ease-in-out"
           style={{ transform: `translateX(-${promotion * 100}%)` }}
         >
           {promotions.map((item) => (
             <img
               key={item.src}
               src={item.src}
               alt={item.alt}
               loading="lazy"
               className="aspect-[2.45/1] w-full shrink-0 object-cover"
             />
           ))}
         </div>
       </div>
       <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
         {promotions.map((item, index) => (
           <span
             key={item.src}
             className={`h-1.5 rounded-full transition-all ${promotion === index ? "w-5 bg-brand" : "w-1.5 bg-border"}`}
           />
         ))}
       </div>

      <section className="mx-4 mt-4 rounded-2xl bg-background p-5">
        <div className="flex items-center justify-between">
           <h2 className="text-base font-bold text-foreground">My Finances</h2>
          <button className="live-tap flex items-center gap-1 font-medium text-brand">
            View all <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 flex gap-4 overflow-x-auto [scrollbar-width:none]">
          {finances.map((f, i) => (
            <button
              key={f.name}
              style={{ animationDelay: `${i * 60}ms` }}
              className="live-icon live-tap flex w-20 shrink-0 animate-pop-in flex-col items-center gap-2"
            >
              <img
                src={f.image}
                alt=""
                className="aspect-square w-16 rounded-2xl object-cover"
              />
              <span className="whitespace-pre-line text-center text-sm leading-tight text-foreground">
                {f.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-4 mt-4 rounded-2xl bg-background p-5">
         <h2 className="text-base font-bold text-foreground">Entertainment</h2>
        <div className="mt-5 grid grid-cols-5 gap-3">
          {entertainment.map(({ image, label }, i) => (
            <button
              key={label}
              style={{ animationDelay: `${i * 70}ms` }}
              className="live-icon live-tap flex min-w-0 animate-pop-in flex-col items-center gap-2"
            >
              <img src={image} alt="" className="aspect-square w-full max-w-16 rounded-lg object-cover" />
              <span className="text-center text-sm text-foreground">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="relative mx-4 mt-4 rounded-2xl bg-background p-5">
        <div className="flex items-start justify-between">
          <div>
             <h2 className="text-base font-bold text-foreground">Do more with M-PESA</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pay, book, learn, and earn in one place.
            </p>
          </div>
          <Search className="h-5 w-5 text-brand" />
        </div>
        <div className="mt-8 grid grid-cols-2 gap-2">
          {doMore.map(({ icon, label, logos }) => (
            <button
              key={label}
              className="live-tap flex min-h-32 animate-pop-in flex-col items-start rounded-2xl bg-app-bg px-5 py-4 text-left"
            >
              <span className="flex items-start gap-3">
                <img src={icon} alt="" className="h-7 w-7 shrink-0 object-contain" />
                <span className="whitespace-pre-line text-lg font-medium leading-snug text-foreground">{label}</span>
              </span>
              <img src={logos} alt="" className="mt-auto h-10 max-w-full object-contain object-left" />
            </button>
          ))}
        </div>
        <img
          src={assistantImage.url}
          alt="M-PESA assistant"
          className="absolute bottom-28 right-1 h-24 w-20 rounded-xl object-cover shadow-md"
        />
        <p className="mt-8 text-center text-base text-foreground">Can't find what you're looking for?</p>
        <button className="live-tap mt-5 w-full rounded-xl bg-brand py-4 text-lg font-semibold text-brand-foreground">
          Browse all services
        </button>
      </section>

    </div>

    <button className="live-tap animate-soft-float fixed bottom-6 right-4 z-50 flex items-center gap-2 rounded-2xl bg-background px-5 py-4 shadow-lg [zoom:var(--app-zoom)]">
      <QrCode className="h-6 w-6 text-brand-red" />
      <span className="text-lg text-foreground">Scan to pay</span>
    </button>
    </>
  );
}
