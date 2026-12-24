export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="relative text-3xl font-extrabold tracking-tight text-brand">
        <span className="absolute -left-4 -top-1 text-brand-red">‹</span>
        Safaricom
      </span>
      <span className="h-7 w-px bg-border" />
      <span className="text-3xl font-extrabold tracking-tight text-brand">
        m<span className="text-brand-red">-</span>pesa
      </span>
    </div>
  );
}
