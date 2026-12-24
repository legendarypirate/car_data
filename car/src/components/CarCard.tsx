import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/data/cars";
import { carHref } from "@/lib/cars";
import { formatListPrice } from "@/lib/format";
import {
  carListingImageUrl,
  shouldUseUnoptimizedImage,
} from "@/lib/car-image";

function getWovrMeta(bodyLabel?: string): { text: string; className: string } | null {
  if (!bodyLabel) return null;
  const first = bodyLabel.split("·")[0]?.trim() || "";
  if (!first) return null;
  const lower = first.toLowerCase();
  if (lower.includes("repairable")) {
    return {
      text: "Repairable Write-Off",
      className: "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]",
    };
  }
  if (lower.includes("statutory")) {
    return {
      text: "Statutory Write-Off",
      className: "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]",
    };
  }
  return {
    text: first,
    className: "bg-[#f8fafc] text-[#475569] border-[#e2e8f0]",
  };
}

function getLocationFromHighlights(highlights?: string[]) {
  if (!Array.isArray(highlights)) return "";
  const hit = highlights.find(
    (h) => h.startsWith("Байршил:") || h.startsWith("Location:"),
  );
  return hit ? hit.replace(/^(Байршил|Location):\s*/, "") : "";
}

export function CarCard({ car }: { car: Car }) {
  const imageSrc = carListingImageUrl(car);
  const isAuction = car.status === "auction";
  const wovr = isAuction ? getWovrMeta(car.bodyLabel) : null;
  const location = isAuction ? getLocationFromHighlights(car.highlights) : "";
  const photoCount = Array.isArray(car.gallery) ? car.gallery.length : 0;

  const badgeClass =
    car.badgeColor === "green" || car.badge === "Шинэ"
      ? "bg-emerald-600/95"
      : car.badgeColor === "amber" || car.badge === "Хит" || car.badge === "Дуудлага"
        ? "bg-amber-500/95 text-[#0b1220]"
        : car.badgeColor === "slate" || car.badge === "Агуулахад"
          ? "bg-slate-700/95"
          : "bg-[#0c121d]/90";

  return (
    <Link
      href={carHref(car)}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#e5eaf1] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#cbd5e1] hover:shadow-[0_14px_32px_rgba(15,23,42,0.09)]"
    >
      {/* Image Area */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eef2f6]">
        <Image
          key={imageSrc}
          src={imageSrc}
          alt={`${car.brand} ${car.name}`}
          fill
          referrerPolicy="no-referrer"
          unoptimized={shouldUseUnoptimizedImage(car, imageSrc)}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Status badge */}
        {car.badge && (
          <span
            className={`absolute left-3 top-3 z-10 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-white shadow-sm backdrop-blur-sm ${badgeClass}`}
          >
            {car.badge}
          </span>
        )}

        {/* Photo count pill */}
        {photoCount > 1 && (
          <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#0b1220]/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            {photoCount}
          </span>
        )}

        {/* Subtle bottom-left location overlay */}
        {location && (
          <span className="absolute bottom-2.5 left-3 z-10 inline-flex items-center gap-1 max-w-[85%] truncate text-[11px] font-medium text-white/95 drop-shadow-sm">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              className="shrink-0"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="truncate">{location}</span>
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="flex flex-1 flex-col p-4">
        {/* Eyebrow: Brand + Stock # */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b]">
          <span className="truncate">{car.brand}</span>
          {car.externalId ? (
            <span className="font-mono text-[#94a3b8]">#{car.externalId}</span>
          ) : (
            <span>{car.year}</span>
          )}
        </div>

        {/* Vehicle Name */}
        <h3 className="mt-1 text-[16px] font-bold tracking-tight text-[#0f172a] leading-snug line-clamp-1 group-hover:text-[#0c121d]">
          {car.name}
        </h3>

        {/* WOVR or Body Label */}
        <div className="mt-2 min-h-[24px]">
          {wovr ? (
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${wovr.className}`}
            >
              {wovr.text}
            </span>
          ) : (
            <p className="text-[12px] text-[#64748b] truncate">
              {car.bodyLabel || `${car.fuelType} · ${car.type}`}
            </p>
          )}
        </div>

        {/* Specs Grid */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[#f8fafc] border border-[#eef2f6] p-2 text-[11px] text-[#334155]">
          <div className="flex flex-col items-center justify-center rounded-lg py-1">
            <span className="text-[10px] font-medium text-[#94a3b8]">Он</span>
            <span className="font-bold text-[#0f172a]">{car.year}</span>
          </div>
          <div className="flex flex-col items-center justify-center border-x border-[#e5eaf1] py-1 px-1">
            <span className="text-[10px] font-medium text-[#94a3b8]">Гүйлт</span>
            <span className="font-bold text-[#0f172a] truncate max-w-full">
              {isAuction
                ? car.rangeLabel
                  ? car.rangeLabel.replace(" km", "")
                  : "—"
                : car.rangeLabel || `${car.rangeKm}`}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg py-1">
            <span className="text-[10px] font-medium text-[#94a3b8]">Түлш</span>
            <span className="font-bold text-[#0f172a]">{car.fuelType}</span>
          </div>
        </div>

        {/* Footer: Price + CTA */}
        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            {isAuction && car.eta ? (
              <p className="text-[11px] font-medium text-[#64748b] truncate">
                Дуусах: {car.eta}
              </p>
            ) : (
              <p className="text-[11px] font-medium text-[#64748b]">Үнэ</p>
            )}
            <p className="text-[16px] font-extrabold tracking-tight text-[#0f172a] leading-tight">
              {formatListPrice(car.price, car.status)}
            </p>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0c121d] text-white transition-all duration-200 group-hover:bg-amber-500 group-hover:text-[#0c121d] group-hover:translate-x-0.5">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
