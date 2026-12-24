"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CarCard } from "@/components/CarCard";
import { CarListingImage } from "@/components/CarListingImage";
import { carHref, fetchCarsPage } from "@/lib/cars";
import {
  buildInventoryHref,
  parseInventorySearchParams,
} from "@/lib/inventory-query";
import { formatListPrice } from "@/lib/format";
import type { Car } from "@/data/cars";

const ITEMS_PER_PAGE = 50;

function getPageNumbers(current: number, total: number): Array<number | "..."> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "..."> = [1];
  if (current > 3) pages.push("...");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("...");
  pages.push(total);
  return pages;
}

function getLocationFromHighlights(highlights?: string[]) {
  if (!Array.isArray(highlights)) return "";
  const hit = highlights.find(
    (h) => h.startsWith("Байршил:") || h.startsWith("Location:"),
  );
  return hit ? hit.replace(/^(Байршил|Location):\s*/, "") : "";
}

function getIncidentFromHighlights(highlights?: string[]) {
  if (!Array.isArray(highlights)) return "";
  const hit = highlights.find((h) => h.startsWith("Гэмтэл:"));
  return hit ? hit.replace(/^Гэмтэл:\s*/, "") : "";
}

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

function CarListRow({ car }: { car: Car }) {
  const location = getLocationFromHighlights(car.highlights);
  const incident = getIncidentFromHighlights(car.highlights);
  const wovr = getWovrMeta(car.bodyLabel);
  const photoCount = Array.isArray(car.gallery) ? car.gallery.length : 0;
  const hasKeys = car.highlights?.includes("Түлхүүртэй")
    ? "Түлхүүртэй"
    : car.highlights?.includes("Түлхүүргүй")
      ? "Түлхүүргүй"
      : "";
  const driveable = car.highlights?.includes("Явдаг")
    ? "Явдаг"
    : car.highlights?.includes("Явдаггүй")
      ? "Явдаггүй"
      : "";

  return (
    <Link
      href={carHref(car)}
      className="group flex flex-col sm:flex-row gap-4 overflow-hidden rounded-2xl bg-white border border-[#e5eaf1] p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-[#cbd5e1] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full sm:w-56 shrink-0 overflow-hidden rounded-xl bg-[#eef2f6]">
        <CarListingImage
          car={car}
          alt={`${car.brand} ${car.name}`}
          sizes="(min-width: 640px) 224px, 100vw"
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {car.badge && (
          <span className="absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0b1220] shadow-sm">
            {car.badge}
          </span>
        )}
        {photoCount > 1 && (
          <span className="absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-[#0b1220]/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            {photoCount} зураг
          </span>
        )}
      </div>

      {/* Main Info */}
      <div className="flex flex-1 flex-col justify-between gap-3 py-0.5 min-w-0">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b]">
            <span>{car.brand}</span>
            {car.externalId && (
              <span className="font-mono text-[#94a3b8]">#{car.externalId}</span>
            )}
            {wovr && (
              <span
                className={`normal-case tracking-normal rounded-md border px-2 py-0.5 text-[11px] font-semibold ${wovr.className}`}
              >
                {wovr.text}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[18px] font-bold tracking-tight text-[#0f172a] truncate">
            {car.name}
          </h3>

          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <span className="rounded-lg bg-[#f8fafc] border border-[#e5eaf1] px-2.5 py-1 text-[#334155]">
              {car.year} он
            </span>
            {car.rangeLabel && (
              <span className="rounded-lg bg-[#f8fafc] border border-[#e5eaf1] px-2.5 py-1 text-[#334155]">
                {car.rangeLabel}
              </span>
            )}
            <span className="rounded-lg bg-[#f8fafc] border border-[#e5eaf1] px-2.5 py-1 text-[#334155]">
              {car.fuelType} · {car.drivetrain}
            </span>
            {car.color && car.color !== "—" && (
              <span className="rounded-lg bg-[#f8fafc] border border-[#e5eaf1] px-2.5 py-1 text-[#334155]">
                {car.color}
              </span>
            )}
            {incident && (
              <span className="rounded-lg bg-[#fffbeb] border border-[#fde68a] px-2.5 py-1 text-[#92400e]">
                {incident}
              </span>
            )}
            {hasKeys && (
              <span
                className={`rounded-lg px-2.5 py-1 border ${
                  hasKeys === "Түлхүүртэй"
                    ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#047857]"
                    : "bg-[#f8fafc] border-[#e5eaf1] text-[#64748b]"
                }`}
              >
                {hasKeys}
              </span>
            )}
            {driveable && (
              <span
                className={`rounded-lg px-2.5 py-1 border ${
                  driveable === "Явдаг"
                    ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#047857]"
                    : "bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]"
                }`}
              >
                {driveable}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] font-medium text-[#64748b]">
          {location && (
            <span className="inline-flex items-center gap-1.5">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {location}
            </span>
          )}
          {car.eta && (
            <span className="inline-flex items-center gap-1.5">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              Дуусах: {car.eta}
            </span>
          )}
        </div>
      </div>

      {/* Right Price + CTA */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 sm:border-l border-[#eef2f6] pt-3 sm:pt-0 sm:pl-5 sm:min-w-[175px] shrink-0">
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94a3b8]">
            Pickles Live
          </p>
          <p className="mt-0.5 text-[18px] font-extrabold tracking-tight text-[#0f172a]">
            {formatListPrice(car.price, car.status)}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0c121d] px-4 py-2 text-[12px] font-semibold text-white transition-colors group-hover:bg-amber-500 group-hover:text-[#0c121d]">
          <span>Дэлгэрэнгүй</span>
          <span aria-hidden>→</span>
        </span>
      </div>
    </Link>
  );
}

export function InventoryBrowser() {
  const searchParams = useSearchParams();
  const filters = parseInventorySearchParams(searchParams);
  const brandFilter = filters.brand?.trim() || "";

  const [sortBy, setSortBy] = useState<string>("newest");
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const initialPage = Math.max(
    1,
    Number.parseInt(filters.page || "1", 10) || 1,
  );
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [cars, setCars] = useState<Car[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCarsPage({
      status: "auction",
      source: "pickles",
      brand: brandFilter || undefined,
      model: filters.model,
      state: filters.state,
      yearMin: filters.yearMin,
      yearMax: filters.yearMax,
      wovr: filters.wovr,
      lot: filters.lot,
      q: filters.q,
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      sort: sortBy,
    })
      .then((res) => {
        if (!active) return;
        setCars(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentPage, sortBy, brandFilter, filters.model, filters.state, filters.yearMin, filters.yearMax, filters.wovr, filters.lot, filters.q]);

  useEffect(() => {
    const fromUrl = Math.max(
      1,
      Number.parseInt(filters.page || "1", 10) || 1,
    );
    setCurrentPage(fromUrl);
  }, [filters.page]);

  const filterKey = useMemo(
    () =>
      [
        brandFilter,
        filters.model,
        filters.state,
        filters.yearMin,
        filters.yearMax,
        filters.wovr,
        filters.lot,
        filters.q,
      ].join("|"),
    [
      brandFilter,
      filters.model,
      filters.state,
      filters.yearMin,
      filters.yearMax,
      filters.wovr,
      filters.lot,
      filters.q,
    ],
  );
  const prevFilterKey = useRef(filterKey);
  useEffect(() => {
    if (prevFilterKey.current === filterKey) return;
    prevFilterKey.current = filterKey;
    setCurrentPage(1);
  }, [filterKey]);

  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const handlePageChange = (page: number) => {
    const next = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(next);
    if (typeof window !== "undefined") {
      const href = buildInventoryHref({
        brand: brandFilter || undefined,
        model: filters.model,
        state: filters.state,
        yearMin: filters.yearMin,
        yearMax: filters.yearMax,
        wovr: filters.wovr,
        lot: filters.lot,
        q: filters.q,
        page: next > 1 ? String(next) : undefined,
      });
      window.history.replaceState(null, "", href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Clean Modern Header (no hero/breadcrumb) */}
      <div className="flex flex-col gap-5 rounded-3xl bg-white border border-[#e5eaf1] p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0f172a]">
              Дуудлагын автомашинууд
            </h1>
            {!loading && (
              <span className="inline-flex items-center rounded-full bg-[#0c121d] px-3 py-1 text-[12px] font-bold text-white">
                {total.toLocaleString("en-US")}
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#64748b]">
            Pickles Live · Salvage · 2015 оноос хойш · 200,000 км хүртэл
          </p>
          {(brandFilter ||
            filters.model ||
            filters.state ||
            filters.yearMin ||
            filters.yearMax ||
            filters.wovr ||
            filters.lot ||
            filters.q) && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {brandFilter && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {brandFilter}
                </span>
              )}
              {filters.model && (
                <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                  {filters.model}
                </span>
              )}
              {filters.state && (
                <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                  {filters.state}
                </span>
              )}
              {(filters.yearMin || filters.yearMax) && (
                <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                  {filters.yearMin || "…"} – {filters.yearMax || "…"}
                </span>
              )}
              {filters.lot && (
                <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                  #{filters.lot}
                </span>
              )}
              <Link
                href="/inventory"
                className="text-[12px] font-semibold text-brand hover:underline"
              >
                Шүүлтүүр арилгах
              </Link>
            </div>
          )}
        </div>

        {/* Single Дуудлага filter + Sort + View toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-500/35 px-4 text-[13px] font-bold text-[#92400e]"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Дуудлага</span>
          </button>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 appearance-none rounded-xl border border-[#e2e8f0] bg-[#f8fafc] pl-3.5 pr-9 text-[13px] font-semibold text-[#0f172a] outline-none transition hover:border-[#cbd5e1] hover:bg-white cursor-pointer"
            >
              <option value="newest">Шинээр орсон</option>
              <option value="year-desc">Он: Шинээс хуучин</option>
              <option value="year-asc">Он: Хуучнаас шинэ</option>
              <option value="price-asc">Үнэ: Багаас их</option>
              <option value="price-desc">Үнэ: Ихээс бага</option>
            </select>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b]"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div className="flex h-10 items-center rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-[#0c121d] text-white shadow-sm"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1.2" />
                <rect x="14" y="3" width="7" height="7" rx="1.2" />
                <rect x="3" y="14" width="7" height="7" rx="1.2" />
                <rect x="14" y="14" width="7" height="7" rx="1.2" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-[#0c121d] text-white shadow-sm"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="8" x2="21" y1="6" y2="6" />
                <line x1="8" x2="21" y1="12" y2="12" />
                <line x1="8" x2="21" y1="18" y2="18" />
                <line x1="3" x2="3.01" y1="6" y2="6" />
                <line x1="3" x2="3.01" y1="12" y2="12" />
                <line x1="3" x2="3.01" y1="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Cars Grid / List */}
      {loading ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[348px] animate-pulse rounded-2xl border border-[#e5eaf1] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-2xl border border-[#e5eaf1] bg-white"
              />
            ))}
          </div>
        )
      ) : cars.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#cbd5e1] bg-white py-20 px-6 text-center">
          <h4 className="text-[17px] font-bold text-[#0f172a]">
            Дуудлагын машин олдсонгүй
          </h4>
          <p className="mt-1.5 text-[13px] text-[#64748b] max-w-sm">
            Pickles дуудлагын өгөгдөл одоогоор хоосон байна.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cars.map((car) => (
            <CarCard key={car.uuid || car.slug} car={car} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {cars.map((car) => (
            <CarListRow key={car.uuid || car.slug} car={car} />
          ))}
        </div>
      )}

      {/* Pagination Bar (50 per page) */}
      {!loading && total > 0 && (
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-white border border-[#e5eaf1] px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-[13px] font-medium text-[#64748b]">
            <span className="font-bold text-[#0f172a]">
              {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(currentPage * ITEMS_PER_PAGE, total)}
            </span>{" "}
            / {total.toLocaleString("en-US")} машин · Хуудас {currentPage} /{" "}
            {totalPages}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2e8f0] bg-white text-[14px] text-[#334155] transition hover:border-[#0c121d] hover:text-[#0c121d] disabled:opacity-35 disabled:pointer-events-none"
            >
              ←
            </button>

            {pageNumbers.map((pageNum, idx) =>
              pageNum === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex h-9 min-w-[28px] items-center justify-center text-[13px] text-[#94a3b8]"
                >
                  …
                </span>
              ) : (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  className={`flex h-9 min-w-[36px] px-3 items-center justify-center rounded-xl text-[13px] font-bold transition-all ${
                    currentPage === pageNum
                      ? "bg-[#0c121d] text-white shadow-sm"
                      : "border border-[#e2e8f0] bg-white text-[#475569] hover:border-[#0c121d] hover:text-[#0c121d]"
                  }`}
                >
                  {pageNum}
                </button>
              ),
            )}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2e8f0] bg-white text-[14px] text-[#334155] transition hover:border-[#0c121d] hover:text-[#0c121d] disabled:opacity-35 disabled:pointer-events-none"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
