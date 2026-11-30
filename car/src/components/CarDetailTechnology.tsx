"use client";

import Image from "next/image";
import type { Car } from "@/data/cars";
import { mergeCarTabs } from "@/lib/car-tabs";
import { carRangeKm } from "@/components/CarCard";

const highlightIcons = [
  <svg key="1" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <rect x="7" y="7" width="10" height="10" rx="1.5" />
    <path d="M7 10H4M7 14H4M20 10h-3M20 14h-3" />
  </svg>,
  <svg key="2" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </svg>,
  <svg key="3" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <rect x="3" y="7" width="16" height="10" rx="2" />
    <path d="M19 10h2v4h-2" />
  </svg>,
  <svg key="4" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M5 17h-1a2 2 0 0 1-2-2v-3l2-5h7l2 5h4a2 2 0 0 1 2 2v3h-1" />
    <circle cx="7.5" cy="17.5" r="1.5" />
    <circle cx="16.5" cy="17.5" r="1.5" />
  </svg>,
];

export function CarDetailTechnology({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const highlights = (tabs.technology.highlights || []).filter((item) => item.title || item.sub);
  const range = carRangeKm(car);
  const stats = [
    { value: range ? `${range} км` : "", label: "Нэг цэнэгээр" },
    { value: car.batteryKwh ? `${car.batteryKwh} кВт·ц` : "", label: "Батерейн багтаамж" },
    { value: car.chargeMinutes ? `${car.chargeMinutes} мин` : "", label: "Хурдан цэнэглэлт" },
  ].filter((item) => item.value);

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{tabs.technology.label || "Технологи"}</p>
          <h2 className="mt-3 max-w-md font-display text-[32px] font-bold leading-tight text-text md:text-[44px]">
            {tabs.technology.heading || tabs.technology.title}
          </h2>
          {(tabs.technology.body || tabs.technology.subtitle) && (
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
              {tabs.technology.body || tabs.technology.subtitle}
            </p>
          )}
        </div>

        {highlights.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {highlights.map((item, index) => (
              <div key={`${item.title}-${index}`} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent" aria-hidden>
                  {highlightIcons[index % highlightIcons.length]}
                </span>
                <span>
                  <span className="block text-[14px] font-semibold leading-snug text-text">{item.title}</span>
                  {item.sub && <span className="mt-1 block text-[13px] text-muted">{item.sub}</span>}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {stats.length > 0 && (
        <article className="grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-2">
          <div className="p-7 md:p-10">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">Үзүүлэлт</p>
            <h3 className="mt-3 font-display text-[24px] font-bold leading-tight text-text md:text-[28px]">{tabs.technology.title}</h3>
            <dl className="mt-8 grid grid-cols-3 gap-4">
              {stats.map((item) => (
                <div key={item.label} className="flex flex-col-reverse">
                  <dt className="mt-2 text-[12px] leading-4 text-subtle">{item.label}</dt>
                  <dd className="font-display text-[22px] font-bold leading-none tabular-nums text-text md:text-[30px]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative min-h-[220px] bg-photo">
            {car.image && <Image src={car.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover opacity-85" />}
          </div>
        </article>
      )}
    </div>
  );
}
