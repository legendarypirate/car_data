"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import { carHref } from "@/lib/cars";
import { formatListPrice } from "@/lib/format";

function getLocation(highlights?: string[]) {
  if (!Array.isArray(highlights)) return "";
  const hit = highlights.find(
    (h) => h.startsWith("Байршил:") || h.startsWith("Location:"),
  );
  return hit ? hit.replace(/^(Байршил|Location):\s*/, "") : "";
}

function getWovrShort(bodyLabel?: string) {
  if (!bodyLabel) return "";
  const first = bodyLabel.split("·")[0]?.trim() || "";
  if (!first) return "";
  if (first.toLowerCase().includes("repairable")) return "Repairable Write-Off";
  if (first.toLowerCase().includes("statutory")) return "Statutory Write-Off";
  return first;
}

const FILTER_TABS = [
  { id: "all", label: "Бүгд" },
  { id: "repairable", label: "Repairable" },
  { id: "Toyota", label: "Toyota" },
  { id: "Mazda", label: "Mazda" },
  { id: "Hyundai", label: "Hyundai" },
  { id: "SUV", label: "SUV" },
  { id: "Sedan", label: "Седан" },
] as const;

export function HomeAuctionShowcase({ cars }: { cars: Car[] }) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const spotlightPool = useMemo(() => cars.slice(0, 6), [cars]);
  const featured = spotlightPool[spotlightIndex] || cars[0];

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "repairable") {
        return String(car.bodyLabel || "").toLowerCase().includes("repairable");
      }
      if (activeFilter === "SUV" || activeFilter === "Sedan") {
        return car.type === activeFilter;
      }
      return car.brand.toLowerCase() === activeFilter.toLowerCase();
    });
  }, [cars, activeFilter]);

  const displayedCars = filteredCars.slice(0, 6);

  if (!featured) return null;

  const isFeaturedPickles =
    featured.source === "pickles" || String(featured.image || "").includes("pickles.com.au");
  const featuredLoc = getLocation(featured.highlights);
  const featuredWovr = getWovrShort(featured.bodyLabel);
  const featuredKey = featured.uuid || featured.slug;
  const isSaved = Boolean(savedIds[featuredKey]);

  const toggleSave = (key: string) => {
    setSavedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="bg-[#f7f5ef] pt-4 pb-10 sm:pt-5">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Featured Lot Spotlight */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          {/* Left: Hero Vehicle Photo */}
          <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[390px] lg:min-h-[430px] overflow-hidden rounded-3xl bg-[#141a15] border border-[#e8e3d9] shadow-[0_8px_30px_rgba(20,26,21,0.06)]">
            <Link href={carHref(featured)} className="block h-full w-full">
              <Image
                src={featured.image || "/hero-bg.jpg"}
                alt={featured.name}
                fill
                priority
                unoptimized={isFeaturedPickles}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
            </Link>

            {/* Top-left floating badges */}
            <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141a15]/75 px-3 py-1.5 text-[11px] font-bold tracking-wide text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#d97706] animate-pulse" />
                ШУУД · ЛОТ #{featured.externalId || featured.id || "01"}
              </span>
              {featuredWovr && (
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-bold text-white shadow-sm ${
                    featuredWovr.toLowerCase().includes("repairable")
                      ? "bg-[#0b3b24]"
                      : "bg-[#b4532a]"
                  }`}
                >
                  {featuredWovr}
                </span>
              )}
            </div>

            {/* Bottom-right spotlight switcher */}
            {spotlightPool.length > 1 && (
              <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-[#141a15]/70 px-2.5 py-1.5 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() =>
                    setSpotlightIndex((i) => (i - 1 + spotlightPool.length) % spotlightPool.length)
                  }
                  aria-label="Өмнөх лот"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/20 hover:text-white text-xs"
                >
                  ←
                </button>
                <span className="px-1 text-[11px] font-semibold text-white">
                  {spotlightIndex + 1} / {spotlightPool.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSpotlightIndex((i) => (i + 1) % spotlightPool.length)}
                  aria-label="Дараагийн лот"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/20 hover:text-white text-xs"
                >
                  →
                </button>
              </div>
            )}
          </div>

          {/* Right: Atelier Summary Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-[#e8e3d9] bg-white p-6 sm:p-7 shadow-[0_8px_30px_rgba(20,26,21,0.04)]">
            <div>
              {/* Eyebrow + Bookmark */}
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6b6f68] truncate">
                  {featuredLoc || featured.brand} · {featured.year} ОН
                </p>
                <button
                  type="button"
                  onClick={() => toggleSave(featuredKey)}
                  aria-label="Хадгалах"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                    isSaved
                      ? "border-[#0b3b24] bg-[#0b3b24] text-white"
                      : "border-[#e2ddd2] bg-[#faf8f3] text-[#6b6f68] hover:border-[#0b3b24] hover:text-[#0b3b24]"
                  }`}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill={isSaved ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                  </svg>
                </button>
              </div>

              {/* Title & Spec Line */}
              <h1 className="mt-2 text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#141a15] leading-[1.15]">
                {featured.name}
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-[#6b6f68]">
                {[
                  featured.rangeLabel,
                  featured.fuelType,
                  featured.drivetrain,
                  featured.color !== "—" ? featured.color : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              {/* Price & End Date Box */}
              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#ede8dc] bg-[#f7f5ef] p-4">
                <div>
                  <p className="text-[11px] font-medium text-[#6b6f68]">Дуудлагын үнэ</p>
                  <p className="mt-1 text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#141a15]">
                    {formatListPrice(featured.price, featured.status)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium text-[#6b6f68]">Дуусах хугацаа</p>
                  <p className="mt-1 text-[15px] sm:text-[16px] font-extrabold text-[#b4532a]">
                    {featured.eta || "Pickles Live"}
                  </p>
                </div>
              </div>

              {/* Quick Highlight Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {featured.highlights.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#e2ddd2] bg-[#faf8f3] px-3 py-1 text-[11px] font-semibold text-[#141a15]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons + Bottom Links */}
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href={carHref(featured)}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#0b3b24] px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#082d1b]"
                >
                  Дэлгэрэнгүй үзэх
                </Link>
                <Link
                  href={`/contact?car=${encodeURIComponent(featured.slug)}`}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-[#ddd7ca] bg-white px-4 text-[13px] font-bold text-[#141a15] transition hover:border-[#0b3b24] hover:text-[#0b3b24]"
                >
                  Шууд захиалах
                </Link>
              </div>

              <div className="flex items-center justify-between border-t border-[#f0ece3] pt-3.5 text-[12px]">
                <span className="font-medium text-[#6b6f68]">
                  {featuredWovr || "Pickles Live Salvage"}
                </span>
                <Link
                  href={carHref(featured)}
                  className="font-bold text-[#141a15] hover:text-[#0b3b24]"
                >
                  Бүрэн үзүүлэлт →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Pill Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`h-9 rounded-full px-4 text-[12px] font-bold transition-all ${
                    active
                      ? "bg-[#0b3b24] text-white shadow-sm"
                      : "border border-[#e2ddd2] bg-white text-[#141a15] hover:border-[#0b3b24]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-[12px] font-medium text-[#6b6f68]">
            Нийт {filteredCars.length} лот харагдаж байна
          </p>
        </div>

        {/* 3-Column Atelier Lot Grid */}
        {displayedCars.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d8d2c5] bg-white py-14 text-center">
            <p className="text-[15px] font-bold text-[#141a15]">
              Энэ ангилалд машин олдсонгүй
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-3 rounded-full bg-[#0b3b24] px-5 py-2 text-[12px] font-bold text-white"
            >
              Бүгдийг харах
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedCars.map((car) => {
              const isPickles =
                car.source === "pickles" || String(car.image || "").includes("pickles.com.au");
              const wovr = getWovrShort(car.bodyLabel);
              const loc = getLocation(car.highlights);
              const isRepairable = wovr.toLowerCase().includes("repairable");

              return (
                <div
                  key={car.uuid || car.slug}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#e8e3d9] bg-white shadow-[0_2px_10px_rgba(20,26,21,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d5cec0] hover:shadow-[0_14px_32px_rgba(20,26,21,0.08)]"
                >
                  {/* Card Image */}
                  <Link
                    href={carHref(car)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#ede8dc]"
                  >
                    <Image
                      src={car.image || "/hero-bg.jpg"}
                      alt={car.name}
                      fill
                      unoptimized={isPickles}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />

                    {/* Top-left date/year badge */}
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#141a15] shadow-sm backdrop-blur-sm">
                      {car.eta || `${car.year} он`}
                    </span>

                    {/* Top-right status badge */}
                    <span
                      className={`absolute right-3 top-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-sm ${
                        isRepairable
                          ? "bg-[#0b3b24]"
                          : wovr
                            ? "bg-[#b4532a]"
                            : "bg-[#0b3b24]"
                      }`}
                    >
                      {isRepairable ? "Repairable" : wovr ? "Statutory" : car.badge || "Дуудлага"}
                    </span>
                  </Link>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="font-mono text-[#8e9289]">
                        ЛОТ #{car.externalId || car.id}
                      </span>
                      <span className="text-[#0b3b24] truncate">
                        {car.fuelType} · {car.drivetrain}
                      </span>
                    </div>

                    <Link href={carHref(car)}>
                      <h3 className="mt-1.5 text-[18px] font-extrabold tracking-tight text-[#141a15] truncate group-hover:text-[#0b3b24]">
                        {car.name}
                      </h3>
                    </Link>

                    <p className="mt-1 text-[12px] text-[#6b6f68] truncate">
                      {[car.rangeLabel, car.type, loc].filter(Boolean).join(" · ")}
                    </p>

                    {/* 2-Column Price / Year */}
                    <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#f3efe6] pt-3.5">
                      <div>
                        <p className="text-[11px] font-medium text-[#8e9289]">Дуудлага үнэ</p>
                        <p className="mt-0.5 text-[16px] font-extrabold tracking-tight text-[#141a15]">
                          {formatListPrice(car.price, car.status)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] font-medium text-[#8e9289]">Брэнд / Он</p>
                        <p className="mt-0.5 text-[14px] font-bold text-[#b4532a]">
                          {car.brand} · {car.year}
                        </p>
                      </div>
                    </div>

                    {/* 2-Button Footer */}
                    <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-2.5">
                      <Link
                        href={carHref(car)}
                        className="inline-flex h-10 items-center justify-center rounded-full bg-[#0b3b24] px-4 text-[12px] font-bold text-white transition hover:bg-[#082d1b]"
                      >
                        Дэлгэрэнгүй
                      </Link>
                      <Link
                        href={`/contact?car=${encodeURIComponent(car.slug)}`}
                        className="inline-flex h-10 items-center justify-center rounded-full border border-[#ddd7ca] bg-white px-3 text-[12px] font-bold text-[#141a15] transition hover:border-[#0b3b24] hover:text-[#0b3b24]"
                      >
                        Захиалах
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View All CTA */}
        <div className="flex justify-center pt-2">
          <Link
            href="/inventory"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#ddd7ca] bg-white px-7 text-[13px] font-bold text-[#141a15] shadow-sm transition hover:border-[#0b3b24] hover:bg-[#0b3b24] hover:text-white"
          >
            <span>Бүх {cars.length > 0 ? "1,188 " : ""}дуудлагын машин үзэх</span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
