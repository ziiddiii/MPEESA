import logo from "@/assets/safaricom-mpesa-opener.png.asset.json";

export function SplashScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <img
        src={logo.url}
        alt="Safaricom M-PESA"
        className="w-48 max-w-[55vw] animate-fade-in object-contain"
      />
    </div>
  );
}
