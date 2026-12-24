import appIcon from "@/assets/icon-192-v5.png.asset.json";
import { useEffect, useState } from "react";
import { X, Download } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (!standalone) {
      const t = setTimeout(() => setVisible(true), 1200);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onPrompt);
      };
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 top-3 z-50 flex items-center gap-3 rounded-2xl border border-border bg-background p-3 shadow-lg">
      <img src={appIcon.url} alt="My OneApp icon" className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">Install My OneApp</p>
        <p className="truncate text-xs text-muted-foreground">
          Add it to your home screen for faster access.
        </p>
      </div>
      <button
        onClick={async () => {
          if (deferred) {
            await deferred.prompt();
            setDeferred(null);
          }
          setVisible(false);
        }}
        className="flex items-center gap-1 rounded-xl bg-brand px-3 py-2 text-sm font-medium text-brand-foreground"
      >
        <Download className="h-4 w-4" /> Install
      </button>
      <button onClick={() => setVisible(false)} aria-label="Dismiss">
        <X className="h-4 w-4 text-muted-foreground" />
      </button>
    </div>
  );
}
