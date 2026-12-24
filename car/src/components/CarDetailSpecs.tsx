"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/data/cars";
import { ImportPriceCalculator } from "@/components/ImportPriceCalculator";
import type { PicklesAuctionData } from "@/components/CarDetailOverview";
import { mergeCarTabs, resolvedSpecs } from "@/lib/car-tabs";

function getAuctionData(car: Car): PicklesAuctionData | null {
  const raw = (car.tabs as Record<string, unknown> | undefined)?.auction;
  if (!raw || typeof raw !== "object") return null;
  return raw as PicklesAuctionData;
}

export function CarDetailSpecs({ car }: { car: Car }) {
  const [importPriceOpen, setImportPriceOpen] = useState(false);
  const auction = getAuctionData(car);
  const isPickles =
    car.source === "pickles" || String(car.image || "").includes("pickles.com.au");
  const tabs = mergeCarTabs(car.tabs);
  const { metrics, groups } = resolvedSpecs(car, tabs);
  const photos = (car.gallery?.length ? car.gallery : [car.image]).filter(Boolean).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Metrics Summary Card */}
      <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="border-b border-[#f1f5f9] pb-5">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#94a3b8]">
            {tabs.specs.label || "ТЕХНИКИЙН ҮЗҮҮЛЭЛТ"}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f172a] lg:text-3xl">
            {tabs.specs.title || car.name}
          </h2>
          {(tabs.specs.intro || tabs.specs.subtitle) && (
            <p className="mt-1 text-[13px] text-[#64748b]">
              {tabs.specs.intro || tabs.specs.subtitle}
            </p>
          )}
        </div>

        {metrics.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metrics.map((item) => (
              <div
                key={`${item.label}-${item.value}`}
                className="rounded-2xl bg-[#f8fafc] border border-[#eef2f6] p-4"
              >
                <span className="block text-[18px] sm:text-[20px] font-extrabold tracking-tight text-[#0f172a]">
                  {item.value}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-[#64748b]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Spec Groups Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.title}
            className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <h3 className="mb-4 border-b border-[#f1f5f9] pb-3 text-[16px] font-extrabold text-[#0f172a]">
              {group.title}
            </h3>
            <div className="space-y-1 text-[13px]">
              {(group.rows || [])
                .filter((row) => row.label || row.value)
                .map((row) => (
                  <div
                    key={`${row.label}-${row.value}`}
                    className="flex items-start justify-between gap-4 border-b border-[#f8fafc] py-2 last:border-0"
                  >
                    <span className="text-[#64748b] shrink-0">{row.label}</span>
                    <span className="font-bold text-[#0f172a] text-right break-all">
                      {row.value}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        ))}

        {photos.length > 0 && (
          <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <h3 className="mb-4 border-b border-[#f1f5f9] pb-3 text-[16px] font-extrabold text-[#0f172a]">
              Зураг
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {photos.map((src, index) => (
                <div
                  key={`${src}-${index}`}
                  className={`relative overflow-hidden rounded-2xl border border-[#e5eaf1] bg-[#f8fafc] ${
                    index === 2 ? "col-span-2 aspect-[16/8]" : "aspect-[4/3]"
                  }`}
                >
                  <Image
                    src={src}
                    alt={car.name}
                    fill
                    unoptimized={isPickles}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#0c121d] p-7 sm:p-8 text-white shadow-lg md:flex-row md:items-center">
        <div>
          <h3 className="text-2xl font-extrabold text-white">
            {car.status === "auction"
              ? `${car.name}-ийг дуудлагаас сонирхож байна уу?`
              : `${car.name}-ийг өөрийн нүдээр мэдрээрэй`}
          </h3>
          <p className="mt-1.5 text-sm text-white/70">
            {car.status === "auction"
              ? "AUTOBRIDGE-тай холбогдож дуудлага болон тээврийн талаар зөвлөгөө аваарай."
              : "Тест драйв захиалаад, энэ загварыг биеэр үзээрэй."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {car.status === "auction" && (
            <button
              type="button"
              onClick={() => setImportPriceOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-amber-500 px-5 text-[13px] font-bold text-[#0b1220] hover:bg-amber-400"
            >
              Үнэ оруулах
            </button>
          )}
          <Link
            href="/contact"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white hover:bg-white/20"
          >
            Холбоо барих →
          </Link>
        </div>
      </div>
      <ImportPriceCalculator
        car={car}
        auction={auction}
        open={importPriceOpen}
        onClose={() => setImportPriceOpen(false)}
      />
    </div>
  );
}
