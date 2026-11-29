import type { CarStatus } from "@/data/cars";
import { statusCopy } from "@/lib/format";

const tones: Record<CarStatus, string> = {
  "in-stock": "border-accent/30 bg-accent/10 text-accent",
  "in-transit": "border-border-strong bg-white/5 text-text-2",
  order: "border-border-strong bg-white/5 text-muted",
};

// Card copy for the pill; other statuses use the shared labels from lib/format.
const labels: Partial<Record<CarStatus, string>> = {
  "in-stock": "Бэлэн худалдаанд",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: CarStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tones[status]} ${className}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status] ?? statusCopy[status].label}
    </span>
  );
}
