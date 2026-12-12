import { Loader2 } from "lucide-react";

export function Loader({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center gap-3 py-12 text-forest-800",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-7 w-7 animate-spin" aria-hidden />
      <p className="text-sm font-medium">{label ?? "Loading..."}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
      <div className="h-40 w-full bg-forest-100" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-2/3 rounded bg-forest-100" />
        <div className="h-3 w-full rounded bg-forest-100" />
        <div className="h-3 w-1/3 rounded bg-forest-100" />
      </div>
    </div>
  );
}
