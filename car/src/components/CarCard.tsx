import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/data/cars";
import { carHref } from "@/lib/cars";
import { formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

const typeLabel: Record<string, string> = {
  EV: "Цахилгаан",
  SUV: "SUV",
  Sedan: "Седан",
  MPV: "MPV",
  Hatchback: "Хэтчбек",
  Pickup: "Пикап",
  Sport: "Спорт",
};

export function priceInquiryHref(car: Car) {
  return `/contact?car=${encodeURIComponent(car.uuid || car.slug)}`;
}

/** The API sends price as a string (e.g. "999999"); always read it through this. 0 means "no price". */
export function carPrice(car: Pick<Car, "price">) {
  const value = Number(car.price);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export type RangeOption = { km: number; label: string };

/** Ranges per wheel size parsed from rangeLabel, e.g. "520 — 18 инчийн дугуйтай / 455 — 20 инчийн дугуйтай". */
export function rangeOptions(car: Pick<Car, "rangeLabel">): RangeOption[] {
  if (!car.rangeLabel) return [];
  const options = car.rangeLabel
    .split("/")
    .map((part) => {
      const km = part.match(/(\d[\d\s,.]{1,6})\s*(?:км)?\s*[—–-]/);
      const wheel = part.match(/(\d{2})\s*инч/);
      return km && wheel ? { km: Number(km[1].replace(/[^\d]/g, "")), label: `${wheel[1]}"` } : null;
    })
    .filter((option): option is RangeOption => option !== null && option.km > 0);
  return options.length > 1 ? options : [];
}

/** Range in km: rangeKm when set, otherwise the first number found in rangeLabel. */
export function carRangeKm(car: Pick<Car, "rangeKm" | "rangeLabel">) {
  if (car.rangeKm > 0) return car.rangeKm;
  const match = car.rangeLabel?.match(/\d{2,4}/);
  return match ? Number(match[0]) : 0;
}

export function CarCard({ car }: { car: Car }) {
  const href = carHref(car);
  // Never render "₮0": without a real price the card only offers "Үнэ лавлах".
  const price = carPrice(car);
  const hasPrice = price > 0;
  const stats = [
    { value: carRangeKm(car) > 0 ? carRangeKm(car).toLocaleString("en-US") : "—", unit: "км" },
    { value: car.powerKw > 0 ? String(car.powerKw) : "—", unit: "кВт" },
    { value: car.seats > 0 ? String(car.seats) : "—", unit: "суудал" },
  ];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-border-strong motion-reduce:hover:translate-y-0">
      <Link href={href} tabIndex={-1} className="relative block aspect-[16/11] w-full overflow-hidden bg-photo">
        <Image
          src={car.image || "/hero-bg.jpg"}
          alt={`${car.name.trim()} — гадна төрх`}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain p-5 drop-shadow-[0_24px_30px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        {car.badge && (
          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-bg/60 px-2.5 py-1 text-[11px] font-semibold text-text backdrop-blur-sm">
            {car.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <StatusBadge status={car.status} className="self-start" />

        <p className="mt-4 text-[12px] font-medium text-subtle">
          {car.brand} · {car.bodyLabel || typeLabel[car.type] || car.type}
        </p>
        <h3 className="mt-1 font-display text-[18px] font-bold leading-snug text-text">
          <Link href={href} className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            {car.name}
          </Link>
        </h3>

        {hasPrice && (
          <p className="mt-2 font-display text-[16px] font-bold tabular-nums text-text-2">
            {formatPrice(price)}
            <span className="ml-1 font-sans text-[12px] font-normal text-subtle">-ээс</span>
          </p>
        )}

        <dl className="mt-5 grid grid-cols-3 divide-x divide-line border-y border-line py-3 text-center">
          {stats.map((stat) => (
            <div key={stat.unit} className="flex flex-col-reverse px-1">
              <dt className="mt-0.5 text-[11px] text-subtle">{stat.unit}</dt>
              <dd className="font-display text-[15px] font-bold tabular-nums text-text">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Link href={href} className="btn btn-ghost px-3 text-[13px]">
            Дэлгэрэнгүй
          </Link>
          <Link href={priceInquiryHref(car)} className="btn btn-primary px-3 text-[13px]">
            Үнэ лавлах
          </Link>
        </div>
      </div>
    </article>
  );
}
