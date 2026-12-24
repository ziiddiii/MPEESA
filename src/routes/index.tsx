import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SplashScreen } from "@/components/SplashScreen";
import { PinScreen } from "@/components/PinScreen";
import { HomeScreen } from "@/components/HomeScreen";
import { LipaNaMpesaScreen } from "@/components/LipaNaMpesaScreen";
import { ProfileScreen } from "@/components/ProfileScreen";
import { InstallPrompt } from "@/components/InstallPrompt";
import { StatementsScreen } from "@/components/StatementsScreen";
import { NotificationsScreen } from "@/components/NotificationsScreen";
import { ReceivedPopup } from "@/components/ReceivedPopup";
import { TransactionDetailScreen } from "@/components/TransactionDetailScreen";
import { useActiveUser, useTransactions, useIncomingAlert } from "@/lib/appData";
import type { Transaction } from "@/lib/appData";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "M-PESA — Send, Pay and Manage Money" },
      {
        name: "description",
        content:
          "Mobile money app demo: splash screen, secure PIN entry and a dashboard with balances and quick actions.",
      },
      { property: "og:title", content: "M-PESA — Send, Pay and Manage Money" },
      {
        property: "og:description",
        content: "Splash, PIN entry and dashboard flow for a mobile money app.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [stage, setStage] = useState<
    "splash" | "pin" | "home" | "profile" | "statements" | "notifications" | "lipa" | "send"
  >("splash");
  const [splashOut, setSplashOut] = useState(false);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const { user } = useActiveUser();
  const transactions = useTransactions(user?.id);
  const { alert, dismiss } = useIncomingAlert(user?.id);

  useEffect(() => {
    if (stage !== "splash") return;
    let unlocked = false;
    try {
      unlocked = sessionStorage.getItem("mpesa_unlocked") === "1";
      localStorage.removeItem("mpesa_unlocked");
    } catch {
      unlocked = false;
    }
    const fade = setTimeout(() => setSplashOut(true), 1500);
    const t = setTimeout(() => setStage(unlocked ? "home" : "pin"), 2000);
    return () => {
      clearTimeout(fade);
      clearTimeout(t);
    };
  }, [stage]);

  useEffect(() => {
    const lock = () => {
      setDetail(null);
      setStage("pin");
    };
    const lockWhenBackgrounded = () => {
      if (document.visibilityState === "hidden") lock();
    };

    document.addEventListener("visibilitychange", lockWhenBackgrounded);
    window.addEventListener("blur", lock);
    return () => {
      document.removeEventListener("visibilitychange", lockWhenBackgrounded);
      window.removeEventListener("blur", lock);
    };
  }, []);

  return (
    <>
      <InstallPrompt />
      {alert && (
        <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
          {alert && <ReceivedPopup tx={alert} onClose={dismiss} />}
        </div>
      )}
      {detail && (
        <div className="animate-screen-in">
          <TransactionDetailScreen tx={detail} onClose={() => setDetail(null)} />
        </div>
      )}
      {!detail && (
        <>
          {stage === "splash" && (
            <div
              className={`transition-all duration-500 ease-out ${
                splashOut ? "-translate-y-3 opacity-0" : "translate-y-0 opacity-100"
              }`}
            >
              <SplashScreen />
            </div>
          )}
          {stage === "pin" && (
            <div className="animate-fade-in">
              <PinScreen
                user={user}
                onComplete={() => {
                  try {
                     sessionStorage.setItem("mpesa_unlocked", "1");
                  } catch {
                    /* ignore */
                  }
                  setStage("home");
                }}
              />
            </div>
          )}

          {stage === "home" && (
            <HomeScreen
              user={user}
              onOpenProfile={() => setStage("profile")}
              onOpenStatements={() => setStage("statements")}
              onOpenNotifications={() => setStage("notifications")}
              onOpenLipa={() => setStage("lipa")}
              onOpenSend={() => setStage("send")}
            />
          )}
          {stage === "lipa" && <LipaNaMpesaScreen user={user} onBack={() => setStage("home")} />}
          {stage === "send" && (
            <LipaNaMpesaScreen mode="send" user={user} onBack={() => setStage("home")} />
          )}
          {stage === "profile" && (
            <div className="animate-screen-in">
              <ProfileScreen user={user} onBack={() => setStage("home")} />
            </div>
          )}
          {stage === "statements" && (
            <div>
              <StatementsScreen
                transactions={transactions}
                user={user}

                onBack={() => setStage("home")}
                onSelect={setDetail}
              />
            </div>
          )}
          {stage === "notifications" && (
            <div className="animate-screen-in">
              <NotificationsScreen transactions={transactions} onBack={() => setStage("home")} />
            </div>
          )}
        </>
      )}
    </>
  );
}
