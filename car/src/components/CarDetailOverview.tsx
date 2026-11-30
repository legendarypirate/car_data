"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/data/cars";
import { formatPrice, statusCopy } from "@/lib/format";
import { calculateLoan, DEFAULT_ANNUAL_RATE, DEFAULT_DOWN_PERCENT, DEFAULT_TERM_MONTHS } from "@/lib/loan";
import { mergeCarTabs } from "@/lib/car-tabs";
import { carPrice, carRangeKm, priceInquiryHref, rangeOptions } from "@/components/CarCard";
import { interiorHeroSrc } from "@/components/CarDetailInterior";
import { StatusBadge } from "@/components/StatusBadge";

type JumpTab = "design" | "interior" | "technology";

/** Offset for in-page links: 76px header + ~64px tab bar + breathing room. */
export const DETAIL_SCROLL_OFFSET = 148;

const colorHex: Record<string, string> = {
  цагаан: "#f5f5f4",
  хар: "#0b0c0e",
  саарал: "#8a8f98",
  "хөх саарал": "#5b6b7a",
  мөнгөлөг: "#c0c4c8",
  цэнхэр: "#2f5d9e",
  хөх: "#2f5d9e",
  улаан: "#b3262e",
  ногоон: "#2f6b4f",
  шар: "#d9b13b",
  бор: "#6b4a35",
};

function swatchFor(color: string) {
  const key = color.trim().toLowerCase();
  if (colorHex[key]) return colorHex[key];
  const partial = Object.keys(colorHex)
    .sort((a, b) => b.length - a.length)
    .find((name) => key.includes(name));
  return partial ? colorHex[partial] : "var(--border-strong)";
}

function shortNameOf(car: Car) {
  return car.name.replace(new RegExp(`^${car.brand}\\s+`, "i"), "").trim();
}

/** Tweens between numbers; jumps straight to the value under prefers-reduced-motion. */
function AnimatedNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = performance.now();
    const origin = from.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(origin + (value - origin) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown.toLocaleString("en-US")}</>;
}

/** Sticky info panel next to the gallery. */
export function OverviewHeroCopy({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const options = rangeOptions(car);
  const [wheel, setWheel] = useState(0);
  const range = options.length ? options[wheel].km : carRangeKm(car);
  const price = carPrice(car);
  const hasPrice = price > 0;
  const monthly = hasPrice
    ? calculateLoan({
        price,
        downPercent: DEFAULT_DOWN_PERCENT,
        termMonths: DEFAULT_TERM_MONTHS,
        annualRate: DEFAULT_ANNUAL_RATE,
      }).monthlyPayment
    : 0;
  const specLine = [
    car.drivetrain,
    car.powerKw ? `${car.powerKw} кВт` : "",
    car.batteryKwh ? `${car.batteryKwh} кВт·ц` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const description = tabs.overview.heroText || car.description;

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={car.status} />
        {car.badge && (
          <span className="rounded-full border border-border-strong px-2.5 py-1 text-[11px] font-semibold text-text-2">{car.badge}</span>
        )}
        <span className="text-[12px] text-subtle">{statusCopy[car.status].detail(car)}</span>
      </div>

      <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.24em] text-accent">{car.brand}</p>
      <h1 className="mt-2 font-display text-[36px] font-extrabold leading-[1.05] text-text md:text-[44px]">{shortNameOf(car)}</h1>
      {specLine && <p className="mt-3 text-[15px] font-medium text-text-2">{specLine}</p>}
      {(tabs.overview.heroLine || car.bodyLabel) && (
        <p className="mt-1 text-[14px] text-muted">{tabs.overview.heroLine || car.bodyLabel}</p>
      )}
      {description && <p className="mt-5 text-[15px] leading-7 text-muted">{description}</p>}

      <dl className="mt-6 grid gap-4 border-y border-line py-5 sm:grid-cols-2">
        {car.color && (
          <div>
            <dt className="text-[12px] text-subtle">Өнгө</dt>
            <dd className="mt-2 flex items-center gap-2.5 text-[14px] font-medium text-text">
              <span aria-hidden className="h-5 w-5 rounded-full border border-white/25" style={{ background: swatchFor(car.color) }} />
              {car.color}
            </dd>
          </div>
        )}
        {range > 0 && (
          <div>
            <dt className="text-[12px] text-subtle">Туулах зай</dt>
            <dd className="mt-1 font-display text-[26px] font-bold leading-none tabular-nums text-text" aria-live="polite">
              <AnimatedNumber value={range} />
              <span className="ml-1 font-sans text-[13px] font-medium text-muted">км</span>
            </dd>
          </div>
        )}
      </dl>

      {options.length > 1 && (
        <div className="mt-5">
          <p className="mb-2 text-[12px] text-subtle">Дугуйн хэмжээ</p>
          <div className="inline-flex rounded-full border border-border-strong p-1" role="group" aria-label="Дугуйн хэмжээ">
            {options.map((option, index) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={wheel === index}
                onClick={() => setWheel(index)}
                className={`min-h-10 rounded-full px-4 text-[13px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  wheel === index ? "bg-text text-bg" : "text-text-2 hover:text-text"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        {hasPrice ? (
          <>
            <p className="font-display text-[30px] font-bold leading-none tabular-nums text-text">{formatPrice(price)}</p>
            <p className="mt-2 text-[13px] text-subtle">Тээвэр, гааль, НӨАТ, бэлтгэл үйлчилгээ багтсан.</p>
            {monthly > 0 && (
              <a
                href="#financing"
                data-scroll-offset={DETAIL_SCROLL_OFFSET}
                className="mt-3 inline-flex min-h-11 items-center rounded-full text-[14px] font-semibold text-text-2 underline-offset-4 hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Сард <span className="mx-1 tabular-nums text-accent">{formatPrice(monthly)}</span>-өөс · зээлээр тооцох
              </a>
            )}
          </>
        ) : (
          <Link href={priceInquiryHref(car)} className="btn btn-ghost">
            Үнэ лавлах
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <a href="#inquiry" data-scroll-offset={DETAIL_SCROLL_OFFSET} data-inquiry-type="order" className="btn btn-primary">
          Захиалах
        </a>
        <a href="#inquiry" data-scroll-offset={DETAIL_SCROLL_OFFSET} data-inquiry-type="testdrive" className="btn btn-ghost">
          Туршилтын жолоодлого
        </a>
      </div>
    </div>
  );
}

const checkIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export function CarDetailOverview({
  car,
  onOpenTab,
}: {
  car: Car;
  onOpenTab: (tab: JumpTab) => void;
}) {
  const tabs = mergeCarTabs(car.tabs);
  const highlights = [
    ...car.highlights,
    [car.seats ? `${car.seats} суудал` : "", car.drivetrain, car.color].filter(Boolean).join(" · "),
  ].filter(Boolean);

  const journeys = (
    [
      { tab: "design" as const, kicker: tabs.design.label, title: tabs.design.title, copy: tabs.design.subtitle, image: car.image },
      { tab: "interior" as const, kicker: tabs.interior.label, title: tabs.interior.title, copy: tabs.interior.subtitle, image: interiorHeroSrc(car) },
      { tab: "technology" as const, kicker: tabs.technology.label, title: tabs.technology.title, copy: tabs.technology.subtitle, image: car.image },
    ] satisfies Array<{ tab: JumpTab; kicker: string; title: string; copy: string; image: string }>
  ).filter((item) => tabs[item.tab].visible && (item.title || item.copy));

  return (
    <div className="space-y-6">
      <article className="grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-2">
        <div className="relative min-h-[260px] bg-photo md:min-h-[380px]">
          <Image src={car.image} alt={`${car.name.trim()} — гадна төрх`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[70%_center]" />
        </div>
        <div className="flex flex-col justify-center p-7 md:p-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{tabs.overview.label || "Онцлох"}</p>
          <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-text md:text-[36px]">
            {tabs.overview.heading || tabs.overview.title}
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-muted">
            {car.description} {statusCopy[car.status].detail(car)}.
          </p>
        </div>
      </article>

      {highlights.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Онцлог">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-[14px] leading-6 text-text-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">{checkIcon}</span>
              {item}
            </li>
          ))}
        </ul>
      )}

      {journeys.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-3">
          {journeys.map((item) => (
            <a
              key={item.tab}
              href={`#${item.tab}`}
              data-scroll-offset={DETAIL_SCROLL_OFFSET}
              onClick={() => onOpenTab(item.tab)}
              className="group overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:hover:translate-y-0"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-photo">
                <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100" />
              </div>
              <div className="p-6">
                <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{item.kicker}</p>
                <h3 className="mt-2 font-display text-[18px] font-bold text-text">{item.title}</h3>
                {item.copy && <p className="mt-2 text-[14px] leading-6 text-muted">{item.copy}</p>}
                <p className="mt-4 text-[13px] font-semibold text-text-2">
                  Дэлгэрэнгүй <span aria-hidden>→</span>
                </p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
