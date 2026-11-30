"use client";

import Image from "next/image";
import type { Car } from "@/data/cars";
import { formatPrice } from "@/lib/format";
import { mergeCarTabs } from "@/lib/car-tabs";
import { carPrice } from "@/components/CarCard";

const featureIcons = [
  <svg key="1" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M3 14h18l-2-5H5l-2 5z" />
    <circle cx="7.5" cy="16.5" r="1.5" />
    <circle cx="16.5" cy="16.5" r="1.5" />
  </svg>,
  <svg key="2" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2" />
  </svg>,
  <svg key="3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 16h16l-2-6H8L4 16z" />
    <path d="M8 10c2-4 6-5 10-3" />
  </svg>,
  <svg key="4" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 16h16v3H4z" />
    <path d="M6 16c1-5 4-8 6-8s5 3 6 8" />
  </svg>,
  <svg key="5" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M5 15h14l-1.5-5H6.5L5 15z" />
    <circle cx="8" cy="16.5" r="1.4" />
    <circle cx="16" cy="16.5" r="1.4" />
  </svg>,
];

export function CarDetailDesign({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const photos = Array.from(new Set([car.image, ...(car.gallery || [])].filter(Boolean)));
  const features = (tabs.design.features || []).filter((item) => item.title || item.sub);

  return (
    <div className="space-y-6">
      <div className="grid items-end gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{tabs.design.label || "Дизайн"}</p>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight text-text md:text-[44px]">
            {tabs.design.title || "Дизайн"}
          </h2>
          {tabs.design.subtitle && <p className="mt-3 text-[16px] text-text-2">{tabs.design.subtitle}</p>}
        </div>
        {car.description && (
          <p className="text-[15px] leading-7 text-muted lg:col-span-5">{car.description}</p>
        )}
      </div>

      {photos.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="relative min-h-[260px] overflow-hidden rounded-3xl border border-line bg-photo lg:col-span-8 lg:min-h-[460px]">
            <Image src={photos[0]} alt={`${car.name.trim()} — гадна дизайн`} fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover object-[60%_center]" />
          </div>
          {photos.length > 1 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              {photos.slice(1, 3).map((src, index) => (
                <div key={src} className="relative min-h-[170px] overflow-hidden rounded-3xl border border-line bg-photo lg:min-h-[222px]">
                  <Image src={src} alt={`${car.name.trim()} — дизайны зураг ${index + 2}`} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {features.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((item, index) => (
            <div key={`${item.title}-${index}`} className="rounded-2xl border border-line bg-surface p-5">
              <span className="block text-accent [&_svg]:h-6 [&_svg]:w-6" aria-hidden>
                {featureIcons[index % featureIcons.length]}
              </span>
              <p className="mt-4 text-[14px] font-semibold text-text">{item.title}</p>
              {item.sub && <p className="mt-1 text-[13px] leading-5 text-muted">{item.sub}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DesignHeroCopy({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const price = carPrice(car);
  const hasPrice = price > 0;
  return (
    <>
      {tabs.design.subtitle && (
        <p className="mt-3 max-w-md text-[16px] leading-7 text-text-2">{tabs.design.subtitle}</p>
      )}
      {hasPrice && (
        <p className="mt-5 font-display text-[22px] font-bold tabular-nums text-text">
          {formatPrice(price)} <span className="font-sans text-[13px] font-normal text-subtle">-ээс</span>
        </p>
      )}
    </>
  );
}
