"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Car } from "@/data/cars";
import { mergeCarTabs } from "@/lib/car-tabs";

const featureIcons = [
  <svg key="1" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M14 4v10a4 4 0 0 1-8 0V4" />
    <path d="M4 12h2M18 9h2M10 2v2" />
  </svg>,
  <svg key="2" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4" />
  </svg>,
  <svg key="3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
  </svg>,
  <svg key="4" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <circle cx="9" cy="7" r="3" />
    <path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5" />
  </svg>,
];

export function interiorHeroSrc(car: Car) {
  const tabs = mergeCarTabs(car.tabs);
  return tabs.interior.heroImage || car.image;
}

export function CarDetailInterior({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const features = (tabs.interior.features || []).filter((item) => item.title || item.sub);
  const details = (tabs.interior.details || [])
    .filter((item) => item.title || item.sub || item.image)
    .map((item) => ({
      src: item.image || car.image,
      title: item.title,
      sub: item.sub,
    }));
  const heroSrc = interiorHeroSrc(car);
  const sidePhotos = details.slice(0, 2);

  useEffect(() => {
    if (!lightbox) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLightbox(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{tabs.interior.label || "Интерьер"}</p>
          <h2 className="mt-3 max-w-lg font-display text-[32px] font-bold leading-tight text-text md:text-[44px]">
            {tabs.interior.title}
          </h2>
          {tabs.interior.subtitle && (
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">{tabs.interior.subtitle}</p>
          )}
        </div>
        {features.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {features.map((item, index) => (
              <div key={`${item.title}-${index}`} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
                <span className="mt-0.5 text-accent" aria-hidden>{featureIcons[index % featureIcons.length]}</span>
                <div>
                  <p className="text-[14px] font-semibold text-text">{item.title}</p>
                  {item.sub && <p className="mt-0.5 text-[13px] text-muted">{item.sub}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {heroSrc && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-line bg-photo lg:col-span-7 lg:min-h-[520px]">
            <Image src={heroSrc} alt={`${car.name.trim()} — интерьер`} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
          </div>
          {sidePhotos.length > 0 && (
            <div className="grid gap-4 lg:col-span-5">
              {sidePhotos.map((item) => (
                <figure key={item.title} className="overflow-hidden rounded-3xl border border-line bg-surface">
                  <div className="relative aspect-[16/9] bg-photo lg:aspect-auto lg:h-[200px]">
                    <Image src={item.src} alt={`${car.name.trim()} — ${item.title || "интерьер"}`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                  </div>
                  <figcaption className="flex items-start justify-between gap-3 p-5">
                    <div>
                      <p className="text-[15px] font-semibold text-text">{item.title}</p>
                      {item.sub && <p className="mt-0.5 text-[13px] text-muted">{item.sub}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setLightbox(item.src)}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border-strong text-lg leading-none text-text transition-colors hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      aria-label={`${item.title} — томруулах`}
                    >
                      +
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      )}

      {details.length > 2 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {details.slice(2).map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightbox(item.src)}
              className="group overflow-hidden rounded-2xl border border-line bg-surface text-left transition-[transform,border-color] duration-300 hover:-translate-y-1.5 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:hover:translate-y-0"
            >
              <div className="relative aspect-[16/10] bg-photo">
                <Image src={item.src} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <div className="p-4">
                <p className="text-[14px] font-semibold text-text">{item.title}</p>
                {item.sub && <p className="mt-0.5 text-[13px] leading-5 text-muted">{item.sub}</p>}
              </div>
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Зураг"
          data-lenis-prevent
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            autoFocus
            className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-text hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label="Хаах"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className="relative aspect-[16/10] w-full max-w-5xl overflow-hidden rounded-2xl" onClick={(event) => event.stopPropagation()}>
            <Image src={lightbox} alt={`${car.name.trim()} — ${details.find((item) => item.src === lightbox)?.title || "интерьер"}`} fill className="object-cover" sizes="90vw" />
          </div>
        </div>
      )}
    </div>
  );
}
