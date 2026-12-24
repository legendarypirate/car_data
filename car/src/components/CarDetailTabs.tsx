"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { type Car } from "@/data/cars";
import { CarCard } from "@/components/CarCard";
import { CarGallery } from "@/components/CarGallery";
import { ResolvableImage } from "@/components/ResolvableImage";
import { normalizeCarImageUrl } from "@/lib/car-image";
import { CarDetailTechnology } from "@/components/CarDetailTechnology";
import { CarDetailInterior } from "@/components/CarDetailInterior";
import { CarDetailDesign } from "@/components/CarDetailDesign";
import { CarDetailOverview, type PicklesAuctionData } from "@/components/CarDetailOverview";
import { CarDetailSpecs } from "@/components/CarDetailSpecs";
import { ImportPriceCalculator } from "@/components/ImportPriceCalculator";
import { KhanBankLoanButton } from "@/components/KhanBankLoanButton";
import { formatListPrice } from "@/lib/format";
import { mergeCarTabs, TAB_IDS, type TabId } from "@/lib/car-tabs";

type TabKey = TabId;

function getAuctionData(car: Car): PicklesAuctionData | null {
  const raw = (car.tabs as Record<string, unknown> | undefined)?.auction;
  if (!raw || typeof raw !== "object") return null;
  return raw as PicklesAuctionData;
}

function wovrBadgeStyle(status?: string) {
  const lower = String(status || "").toLowerCase();
  if (lower.includes("repairable")) {
    return "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]";
  }
  if (lower.includes("statutory")) {
    return "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]";
  }
  return "bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]";
}

function formatDateAu(value?: string | null, withTime = false, timeZone?: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return d.toLocaleString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      ...(withTime && timeZone ? { timeZone } : {}),
    });
  } catch {
    return String(value);
  }
}

function MiniStatus({
  label,
  value,
  goodWhenTrue = true,
}: {
  label: string;
  value?: boolean | null;
  goodWhenTrue?: boolean;
}) {
  if (value === null || value === undefined) return null;
  const ok = goodWhenTrue ? value === true : value === false;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
        ok
          ? "border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]"
          : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-500" : "bg-rose-500"}`} />
      {label}: {value ? "Тийм" : "Үгүй"}
    </span>
  );
}

export function CarDetailTabs({ car, similar }: { car: Car; similar: Car[] }) {
  const tabConfig = mergeCarTabs(car.tabs);
  const auction = getAuctionData(car);
  const isAuction = car.status === "auction" || Boolean(auction);
  const isPickles =
    car.source === "pickles" || String(car.image || "").includes("pickles.com.au");

  const tabs = TAB_IDS.filter((id) => tabConfig[id].visible).map((id) => ({
    id,
    label: tabConfig[id].label,
  }));
  const firstTab = (tabs[0]?.id || "overview") as TabKey;
  const [activeTab, setActiveTab] = useState<TabKey>(firstTab);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [importPriceOpen, setImportPriceOpen] = useState(false);
  const currentTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : firstTab;

  const galleryItems = (
    tabConfig.gallery.items.length
      ? tabConfig.gallery.items
      : (car.gallery?.length ? car.gallery : [car.image]).map((src) => ({
          image: src,
          tag: "Зураг",
          category: "exterior",
          caption: car.name,
        }))
  ).map((item) => ({
    src: normalizeCarImageUrl(item.image || car.image),
    tag: item.tag,
    category: item.category,
    caption: item.caption || car.name,
  }));

  const galleryUrls = galleryItems.map((g) => g.src).filter(Boolean);
  const auctionEndText =
    formatDateAu(
      auction?.localLotEndTime || auction?.saleEndDateTime || auction?.productBidEnd,
      true,
      auction?.saleTimezone,
    ) || car.eta || "";

  const scrollToInquiry = () => {
    setActiveTab("overview");
    setTimeout(() => {
      document.getElementById("inquiry-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f7fa]">
      {/* Top Showcase Section (No bulky dark banner/breadcrumb) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-6 lg:pt-8">
        {/* Clean Vehicle Title Header */}
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {isAuction && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-[11px] font-bold text-[#92400e]">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                  {auction?.buyMethod || "Pickles Live"}
                </span>
              )}
              {auction?.wovrStatus && (
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold ${wovrBadgeStyle(auction.wovrStatus)}`}
                >
                  {auction.wovrStatus}
                </span>
              )}
              {(auction?.stockNumber || car.externalId) && (
                <span className="inline-flex items-center rounded-full bg-white border border-[#e5eaf1] px-3 py-1 text-[11px] font-mono font-semibold text-[#64748b]">
                  Stock #{auction?.stockNumber || car.externalId}
                </span>
              )}
            </div>

            <h1 className="text-[28px] sm:text-[34px] lg:text-[38px] font-extrabold tracking-tight text-[#0f172a] leading-[1.15]">
              {car.name}
            </h1>

            <p className="text-[13px] sm:text-[14px] text-[#64748b] flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{car.brand}</span>
              {auction?.seriesModelyear && <span>· {auction.seriesModelyear}</span>}
              {auction?.location && <span>· {auction.location}</span>}
              {auction?.vin && <span className="font-mono text-[12px]">· VIN: {auction.vin}</span>}
            </p>
          </div>

          <Link
            href="/inventory"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 text-[13px] font-semibold text-[#334155] shadow-sm transition hover:border-[#0c121d] hover:text-[#0c121d]"
          >
            <span aria-hidden>←</span>
            <span>Жагсаалт руу буцах</span>
          </Link>
        </div>

        {/* 2-Column Hero: Pickles Image Slider + Auction Summary Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left: Pickles-style horizontal image slider */}
          <div className="lg:col-span-8 min-w-0">
            <CarGallery
              images={galleryUrls.length ? galleryUrls : [car.image]}
              alt={car.name}
              badge={car.badge}
              badgeColor={car.badgeColor}
              unoptimized={isPickles}
            />
          </div>

          {/* Right: Summary Action Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[140px]">
            <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] space-y-5">
              {/* Price / Bid */}
              <div className="border-b border-[#f1f5f9] pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94a3b8]">
                  {isAuction ? "Дуудлагын үнэ" : "Борлуулах үнэ"}
                </p>
                <p className="mt-1 text-[28px] font-extrabold tracking-tight text-[#0f172a]">
                  {formatListPrice(car.price, car.status)}
                </p>
                {auction?.highestBidAud ? (
                  <p className="mt-1 text-[13px] font-semibold text-amber-700">
                    Одоогийн санал: AUD ${auction.highestBidAud.toLocaleString("en-AU")}
                  </p>
                ) : null}
                {auctionEndText && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#f8fafc] border border-[#eef2f6] px-2.5 py-1 text-[12px] font-semibold text-[#334155]">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                    Дуусах: {auctionEndText}
                  </p>
                )}
              </div>

              {/* 2x2 Key Specs */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#f8fafc] border border-[#eef2f6] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                    Гүйлт
                  </p>
                  <p className="mt-0.5 text-[15px] font-bold text-[#0f172a]">
                    {auction?.odometer
                      ? `${auction.odometer.toLocaleString("en-AU")} km`
                      : car.rangeLabel || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#f8fafc] border border-[#eef2f6] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                    Үйлдвэрлэсэн он
                  </p>
                  <p className="mt-0.5 text-[15px] font-bold text-[#0f172a]">
                    {car.year}
                    {auction?.buildDate ? (
                      <span className="ml-1 text-[11px] font-medium text-[#64748b]">
                        ({auction.buildDate})
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="rounded-xl bg-[#f8fafc] border border-[#eef2f6] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                    Түлш / Хөтлөгч
                  </p>
                  <p className="mt-0.5 text-[14px] font-bold text-[#0f172a] truncate">
                    {car.fuelType} · {car.drivetrain}
                  </p>
                </div>
                <div className="rounded-xl bg-[#f8fafc] border border-[#eef2f6] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                    Хөдөлгүүр
                  </p>
                  <p className="mt-0.5 text-[14px] font-bold text-[#0f172a] truncate">
                    {auction?.engineCapacity
                      ? `${auction.engineCapacity} ${auction.engineCapacityUnit || "L"}`.trim()
                      : car.powerKw > 0
                        ? `${car.powerKw} кВт`
                        : "—"}
                  </p>
                </div>
              </div>

              {/* Quick Condition Pills */}
              {auction && (
                <div className="flex flex-wrap gap-1.5">
                  <MiniStatus label="Түлхүүр" value={auction.hasKeys} />
                  <MiniStatus label="Нөөц" value={auction.hasSpareKeys} />
                  <MiniStatus label="Явдаг" value={auction.driveable} />
                  <MiniStatus label="Асах" value={auction.doesEngineStarts} />
                  <MiniStatus label="Дэвтэр" value={auction.serviceBooks} />
                </div>
              )}

              {/* Sale Event / Location mini info */}
              {auction && (auction.saleName || auction.location) && (
                <div className="space-y-1.5 rounded-2xl bg-[#f8fafc] border border-[#eef2f6] p-3.5 text-[12px] text-[#475569]">
                  {auction.saleName && (
                    <p className="font-bold text-[#0f172a] leading-snug">{auction.saleName}</p>
                  )}
                  {auction.location && (
                    <p className="flex items-center gap-1.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[#94a3b8]">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>{auction.location}</span>
                    </p>
                  )}
                  {auction.incidentTypes && auction.incidentTypes.length > 0 && (
                    <p className="text-[#92400e] font-semibold">
                      Гэмтэл: {auction.incidentTypes.join(", ")}
                    </p>
                  )}
                </div>
              )}

              {/* Primary CTAs */}
              <div className="flex flex-col gap-2.5 pt-1">
                {isAuction && (
                  <button
                    type="button"
                    onClick={() => setImportPriceOpen(true)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-[14px] font-bold text-[#0b1220] shadow-sm transition hover:bg-amber-400"
                  >
                    <span>Үнэ оруулах</span>
                    <span aria-hidden>₮</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={scrollToInquiry}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0c121d] text-[14px] font-bold text-white shadow-sm transition hover:bg-[#1e293b]"
                >
                  <span>Захиалгын хүсэлт илгээх</span>
                  <span aria-hidden>→</span>
                </button>

                {car.price > 0 && (
                  <KhanBankLoanButton
                    car={car.slug}
                    price={car.price}
                    variant="blue"
                    className="h-11 w-full justify-center"
                  />
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Sticky Pill Tab Bar */}
      <div className="sticky top-[72px] z-30 border-y border-[#e5eaf1] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="flex min-w-max items-center gap-1.5">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as TabKey)}
                  className={`rounded-xl px-4 py-2 text-[13px] font-semibold transition-all ${
                    isActive
                      ? "bg-[#0c121d] text-white shadow-sm"
                      : "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="hidden md:block text-[12px] font-medium text-[#94a3b8] whitespace-nowrap">
            {car.name}
            {auction?.stockNumber ? ` · #${auction.stockNumber}` : ""}
          </p>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {currentTab === "overview" && (
          <CarDetailOverview
            car={car}
            onOpenTab={(tab) => setActiveTab(tab)}
          />
        )}
        {currentTab === "technology" && <CarDetailTechnology car={car} />}
        {currentTab === "interior" && <CarDetailInterior car={car} />}
        {currentTab === "design" && <CarDetailDesign car={car} />}
        {currentTab === "specs" && <CarDetailSpecs car={car} />}

        {/* TAB: GALLERY */}
        {currentTab === "gallery" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                  {tabConfig.gallery.title}
                </h3>
                <p className="mt-1 text-[13px] text-[#64748b]">
                  {tabConfig.gallery.subtitle}
                </p>
              </div>
            </div>

            {galleryItems.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white px-6 py-16 text-center text-sm text-[#64748b]">
                Галлерейн зураг алга.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {galleryItems.slice(0, 2).map((item, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setLightboxIndex(i)}
                    className="group relative aspect-[16/10] sm:col-span-2 overflow-hidden rounded-2xl bg-[#0c121d] border border-[#e5eaf1] shadow-sm text-left cursor-zoom-in"
                  >
                    <ResolvableImage
                      src={item.src}
                      alt={item.caption}
                      unoptimized={isPickles}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider mb-1">
                        {item.tag}
                      </span>
                      <p className="text-[13px] font-medium text-white/95 leading-snug">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                ))}

                {galleryItems.slice(2).map((item, i) => (
                  <button
                    type="button"
                    key={i + 2}
                    onClick={() => setLightboxIndex(i + 2)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#0c121d] border border-[#e5eaf1] shadow-sm text-left cursor-zoom-in"
                  >
                    <ResolvableImage
                      src={item.src}
                      alt={item.caption}
                      unoptimized={isPickles}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                        {item.tag}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Similar Cars */}
        {currentTab !== "technology" &&
          currentTab !== "interior" &&
          currentTab !== "design" &&
          similar.length > 0 && (
            <div className="mt-14 border-t border-[#e5eaf1] pt-10">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-[22px] font-extrabold tracking-tight text-[#0f172a]">
                  Ижил ангиллын автомашинууд
                </h3>
                <Link
                  href="/inventory"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-[13px] font-semibold text-[#0f172a] transition hover:border-[#0c121d]"
                >
                  <span>Бүгдийг үзэх</span>
                  <span aria-hidden>→</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {similar.map((item) => (
                  <CarCard key={item.uuid || item.slug} car={item} />
                ))}
              </div>
            </div>
          )}
      </div>

      {lightboxIndex !== null && galleryItems[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-6xl aspect-[16/10]"
            onClick={(e) => e.stopPropagation()}
          >
            <ResolvableImage
              src={galleryItems[lightboxIndex].src}
              alt={galleryItems[lightboxIndex].caption}
              unoptimized={isPickles}
              objectFit="contain"
              sizes="100vw"
            />
          </div>
          <div
            className="mt-4 flex items-center gap-4 text-white text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) =>
                  i === null ? 0 : (i - 1 + galleryItems.length) % galleryItems.length,
                )
              }
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              ← Өмнөх
            </button>
            <span className="font-semibold">
              {lightboxIndex + 1} / {galleryItems.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) =>
                  i === null ? 0 : (i + 1) % galleryItems.length,
                )
              }
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              Дараах →
            </button>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              Хаах
            </button>
          </div>
        </div>
      )}

      <ImportPriceCalculator
        car={car}
        auction={auction}
        open={importPriceOpen}
        onClose={() => setImportPriceOpen(false)}
      />
    </div>
  );
}
