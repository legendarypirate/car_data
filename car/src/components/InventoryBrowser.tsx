"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CarCard, carPrice, carRangeKm, priceInquiryHref } from "@/components/CarCard";
import { Reveal } from "@/components/Reveal";
import { StatusBadge } from "@/components/StatusBadge";
import { fetchBrands, type Brand } from "@/lib/brands";
import { carHref, fetchCars } from "@/lib/cars";
import { formatPrice } from "@/lib/format";
import { type Car } from "@/data/cars";

const categories = [
  { id: "all", label: "Бүх машин", icon: "all" },
  { id: "ev", label: "Цахилгаан (EV)", icon: "bolt" },
  { id: "suv", label: "SUV", icon: "suv" },
  { id: "sedan", label: "Седан", icon: "sedan" },
  { id: "mpv", label: "MPV", icon: "mpv" },
  { id: "hatchback", label: "Хэтчбек", icon: "hatchback" },
  { id: "pickup", label: "Пикап", icon: "pickup" },
  { id: "sport", label: "Спорт", icon: "sport" },
];

export function InventoryBrowser() {
  const params = useSearchParams();

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState(params.get("q") ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showMoreBrands, setShowMoreBrands] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(300000000);
  const [selectedFuels, setSelectedFuels] = useState<string[]>([]);
  const [selectedDrivetrains, setSelectedDrivetrains] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [currentPage, setCurrentPage] = useState(1);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const itemsPerPage = 8;

  useEffect(() => {
    Promise.all([fetchBrands(), fetchCars()]).then(([nextBrands, nextCars]) => {
      setBrands(nextBrands);
      setCars(nextCars);
    });
  }, []);

  // Sync filters from the URL whenever the query string changes (adjusting state during render).
  const paramsKey = params.toString();
  const [syncedParams, setSyncedParams] = useState<string | null>(null);
  if (paramsKey !== syncedParams) {
    setSyncedParams(paramsKey);
    setSearchQuery(params.get("q") ?? "");
    setCurrentPage(1);
    const brand = params.get("brand");
    if (brand) setSelectedBrands([brand]);
  }

  // Toggle brand selection
  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    setCurrentPage(1);
  };

  // Toggle fuel selection
  const toggleFuel = (fuel: string) => {
    setSelectedFuels((prev) =>
      prev.includes(fuel) ? prev.filter((f) => f !== fuel) : [...prev, fuel]
    );
    setCurrentPage(1);
  };

  // Toggle drivetrain selection
  const toggleDrivetrain = (drive: string) => {
    setSelectedDrivetrains((prev) =>
      prev.includes(drive) ? prev.filter((d) => d !== drive) : [...prev, drive]
    );
    setCurrentPage(1);
  };

  // Reset filters
  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSelectedBrands([]);
    setMaxPrice(300000000);
    setSelectedFuels([]);
    setSelectedDrivetrains([]);
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Filtered cars
  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      // Category filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "ev" && car.fuelType !== "EV") return false;
        if (selectedCategory === "suv" && car.type !== "SUV") return false;
        if (selectedCategory === "sedan" && car.type !== "Sedan") return false;
        if (selectedCategory === "mpv" && car.type !== "MPV") return false;
        if (selectedCategory === "hatchback" && car.type !== "Hatchback") return false;
        if (selectedCategory === "pickup" && car.type !== "Pickup") return false;
        if (selectedCategory === "sport" && car.type !== "Sport") return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          car.name.toLowerCase().includes(q) ||
          car.brand.toLowerCase().includes(q) ||
          car.color.toLowerCase().includes(q) ||
          (car.bodyLabel && car.bodyLabel.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // Brand filter
      if (selectedBrands.length > 0 && !selectedBrands.includes(car.brand)) {
        return false;
      }

      // Price filter
      if (car.price > maxPrice) {
        return false;
      }

      // Fuel filter
      if (selectedFuels.length > 0) {
        const matchesFuel =
          (selectedFuels.includes("EV") && car.fuelType === "EV") ||
          (selectedFuels.includes("HEV") && car.fuelType === "HEV") ||
          (selectedFuels.includes("Petrol") && car.fuelType === "Petrol") ||
          (selectedFuels.includes("Diesel") && car.fuelType === "Diesel");
        if (!matchesFuel) return false;
      }

      // Drivetrain filter
      if (selectedDrivetrains.length > 0 && !selectedDrivetrains.includes(car.drivetrain)) {
        return false;
      }

      return true;
    });
  }, [
    selectedCategory,
    searchQuery,
    selectedBrands,
    maxPrice,
    selectedFuels,
    selectedDrivetrains,
    cars,
  ]);

  // Sorted cars
  const sortedCars = useMemo(() => {
    const list = [...filteredCars];
    if (sortBy === "price-asc") {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return list.sort((a, b) => b.price - a.price);
    }
    if (sortBy === "range-desc") {
      return list.sort((a, b) => b.rangeKm - a.rangeKm);
    }
    return list; // default / newest
  }, [filteredCars, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedCars.length / itemsPerPage) || 1;
  const paginatedCars = sortedCars.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Dynamic Brand counts for the filter
  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    brands.forEach((b) => {
      counts[b.name] = b.carCount ?? cars.filter((c) => c.brand === b.name).length;
    });
    return counts;
  }, [brands, cars]);

  const visibleBrands = brands.slice(0, showMoreBrands ? brands.length : 8);

  return (
    <div className="w-full">
      {/* Brand pills + result count */}
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Брэндээр шүүх">
          <button
            type="button"
            aria-pressed={selectedBrands.length === 0}
            onClick={() => {
              setSelectedBrands([]);
              setCurrentPage(1);
            }}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-[background-color,border-color,color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:active:scale-100 ${selectedBrands.length === 0 ? "border-text bg-text text-bg" : "border-border-strong text-text-2 hover:border-text hover:text-text"}`}
          >
            Бүгд
          </button>
          {visibleBrands.map((b) => {
            const active = selectedBrands.includes(b.name);
            return (
              <button
                key={b.id || b.name}
                type="button"
                aria-pressed={active}
                onClick={() => toggleBrand(b.name)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-[background-color,border-color,color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:active:scale-100 ${active ? "border-text bg-text text-bg" : "border-border-strong text-text-2 hover:border-text hover:text-text"}`}
              >
                {b.name}
                <span className={`text-[12px] font-medium tabular-nums ${active ? "text-bg/60" : "text-subtle"}`}>
                  {brandCounts[b.name] || 0}
                </span>
              </button>
            );
          })}
          {brands.length > 8 && (
            <button
              type="button"
              onClick={() => setShowMoreBrands(!showMoreBrands)}
              className="inline-flex min-h-11 items-center px-2 text-[13px] font-semibold text-muted hover:text-text"
            >
              {showMoreBrands ? "Хураах" : "Бусад брэндүүд"}
            </button>
          )}
        </div>
      </div>

      {/* Body-type pills (scroll inside the row on narrow screens) */}
      <div className="mb-10 -mx-1 overflow-x-auto px-1 pb-1">
        <div className="flex w-max gap-2" role="group" aria-label="Төрлөөр шүүх">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setCurrentPage(1);
                }}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-[background-color,border-color,color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:active:scale-100 ${isActive ? "border-text bg-text text-bg" : "border-border-strong text-text-2 hover:border-text hover:text-text"}`}
              >
                {/* Icons */}
                <span aria-hidden className="flex h-5 w-5 items-center justify-center">
                  {cat.icon === "all" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                      <circle cx="7" cy="17" r="2" />
                      <path d="M9 17h6" />
                      <circle cx="17" cy="17" r="2" />
                    </svg>
                  )}
                  {cat.icon === "bolt" && (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                  )}
                  {cat.icon === "suv" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 8h-4L6 12H3v4h2" />
                      <circle cx="7" cy="16" r="2" />
                      <path d="M9 16h6" />
                      <circle cx="17" cy="16" r="2" />
                      <path d="M19 16h2v-4l-3-4z" />
                    </svg>
                  )}
                  {cat.icon === "sedan" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 11 8 7h8l3 4h2v5h-2" />
                      <circle cx="7" cy="16" r="2" />
                      <path d="M9 16h6" />
                      <circle cx="17" cy="16" r="2" />
                      <path d="M5 16H3v-5h2" />
                    </svg>
                  )}
                  {cat.icon === "mpv" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 14V8c0-.6.4-1 1-1h11l4 5v3h-2" />
                      <circle cx="7" cy="16" r="2" />
                      <path d="M9 16h6" />
                      <circle cx="17" cy="16" r="2" />
                      <path d="M5 16H3v-2" />
                    </svg>
                  )}
                  {cat.icon === "hatchback" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 14V9l5-2h6l4 5v3h-2" />
                      <circle cx="7" cy="16" r="2" />
                      <path d="M9 16h6" />
                      <circle cx="17" cy="16" r="2" />
                      <path d="M5 16H3v-2" />
                    </svg>
                  )}
                  {cat.icon === "pickup" && (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 14V9l4-2h5v7h7v2h-2" />
                      <circle cx="6" cy="16" r="2" />
                      <path d="M8 16h7" />
                      <circle cx="17" cy="16" r="2" />
                      <path d="M4 16H2v-2" />
                    </svg>
                  )}
                  {cat.icon === "sport" && (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 3h12l4 6-10 12L2 9z" />
                    </svg>
                  )}
                </span>
                <span className="whitespace-nowrap">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Filter sidebar */}
        <aside className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
          <div>
            <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">Хайлт</h3>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Машины нэр, брэнд..."
                aria-label="Машины нэр, брэнд хайх"
                className="h-12 w-full rounded-full border border-border-strong bg-surface pl-5 pr-11 text-[14px] text-text placeholder:text-subtle outline-none transition-colors focus:border-accent"
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">Үнэ (₮)</h3>
            <input
              type="range"
              min="50000000"
              max="300000000"
              step="5000000"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Дээд үнэ"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-accent"
            />
            <div className="mt-2 flex items-center justify-between text-[12px] font-medium tabular-nums text-muted">
              <span>50,000,000</span>
              <span>{maxPrice >= 300000000 ? "300,000,000+" : maxPrice.toLocaleString()}</span>
            </div>
          </div>

          <fieldset>
            <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">Түлш / Эрчим хүч</legend>
            <div className="space-y-3">
              {[
                { id: "EV", label: "Цахилгаан (EV)" },
                { id: "HEV", label: "Хайбрид (HEV)" },
                { id: "Petrol", label: "Бензин" },
                { id: "Diesel", label: "Дизель" },
              ].map((f) => (
                <label key={f.id} className="flex cursor-pointer select-none items-center gap-3 text-[14px] text-text-2 hover:text-text">
                  <input type="checkbox" checked={selectedFuels.includes(f.id)} onChange={() => toggleFuel(f.id)} className="h-4 w-4 rounded border-border-strong accent-accent" />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">Явах анги</legend>
            <div className="space-y-3">
              {[
                { id: "2WD", label: "2WD (Хоёр дугуй)" },
                { id: "AWD", label: "AWD (Бүх дугуй)" },
                { id: "FWD", label: "FWD (Урд дугуй)" },
              ].map((d) => (
                <label key={d.id} className="flex cursor-pointer select-none items-center gap-3 text-[14px] text-text-2 hover:text-text">
                  <input type="checkbox" checked={selectedDrivetrains.includes(d.id)} onChange={() => toggleDrivetrain(d.id)} className="h-4 w-4 rounded border-border-strong accent-accent" />
                  <span>{d.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => setCurrentPage(1)} className="btn btn-primary w-full">
              Хайлт хийх
            </button>
            <button type="button" onClick={resetFilters} className="btn btn-ghost w-full">
              Шүүлтүүрийг цэвэрлэх
            </button>
          </div>
        </aside>

        {/* Results */}
        <section className="flex min-w-0 flex-col" aria-label="Машинууд">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="font-display text-[18px] font-bold text-text" aria-live="polite">
              <span className="tabular-nums">{sortedCars.length}</span> машин олдлоо
            </p>

            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Эрэмбэлэх"
                  className="h-11 cursor-pointer appearance-none rounded-full border border-border-strong bg-surface pl-4 pr-9 text-[13px] font-medium text-text outline-none transition-colors hover:border-text focus-visible:border-accent"
                >
                  <option value="newest">Шинээр орсон</option>
                  <option value="price-asc">Үнэ: Багаас их</option>
                  <option value="price-desc">Үнэ: Ихээс бага</option>
                  <option value="range-desc">Туулах зай: Ихээс бага</option>
                </select>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>

              <div className="flex items-center rounded-full border border-border-strong p-1" role="group" aria-label="Харагдац">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="Том карт"
                  aria-pressed={viewMode === "list"}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${viewMode === "list" ? "bg-text text-bg" : "text-muted hover:text-text"}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                    <rect x="3" y="4" width="18" height="7" rx="1.5" />
                    <rect x="3" y="13" width="18" height="7" rx="1.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Жижиг карт"
                  aria-pressed={viewMode === "grid"}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${viewMode === "grid" ? "bg-text text-bg" : "text-muted hover:text-text"}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {cars.length === 0 ? null : sortedCars.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden className="mb-3 text-subtle">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <h4 className="font-display text-[18px] font-bold text-text">Тохирох машин олдсонгүй</h4>
              <p className="mt-1 max-w-sm text-[14px] text-muted">
                Та шүүлтүүрийн утгаа өөрчлөх эсвэл цэвэрлээд дахин хайна уу.
              </p>
              <button type="button" onClick={resetFilters} className="btn btn-primary mt-6">
                Шүүлтүүрийг цэвэрлэх
              </button>
            </div>
          ) : viewMode === "list" ? (
            <div className="flex flex-col gap-5">
              {paginatedCars.map((car) => (
                <Reveal key={car.uuid || car.slug}>
                  <InventoryCard car={car} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedCars.map((car) => (
                <Reveal key={car.uuid || car.slug}>
                  <CarCard car={car} />
                </Reveal>
              ))}
            </div>
          )}

          <p className="mt-8 text-[13px] leading-6 text-subtle">
            Бодит зай нь цаг агаар, хурд, халаалт, замын нөхцөлөөс хамаарч өөрчлөгдөнө.
          </p>

          {sortedCars.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <nav className="flex flex-wrap items-center gap-1.5" aria-label="Хуудаслалт">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Өмнөх хуудас"
                  className="flex h-11 min-w-11 items-center justify-center rounded-full border border-border-strong px-3 text-[13px] font-semibold text-text-2 transition-colors hover:border-text hover:text-text disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  ←
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    aria-current={currentPage === pageNum ? "page" : undefined}
                    className={currentPage === pageNum ? "flex h-11 min-w-11 items-center justify-center rounded-full bg-text px-3 text-[13px] font-semibold text-bg" : "flex h-11 min-w-11 items-center justify-center rounded-full border border-border-strong px-3 text-[13px] font-semibold text-text-2 transition-colors hover:border-text hover:text-text disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Дараагийн хуудас"
                  className="flex h-11 min-w-11 items-center justify-center rounded-full border border-border-strong px-3 text-[13px] font-semibold text-text-2 transition-colors hover:border-text hover:text-text disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  →
                </button>
              </nav>

              <p className="text-[12px] font-medium text-subtle">
                Нийт {sortedCars.length} машинаас{" "}
                {(currentPage - 1) * itemsPerPage + 1}-
                {Math.min(currentPage * itemsPerPage, sortedCars.length)} харуулж
                байна
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function InventoryCard({ car }: { car: Car }) {
  const href = carHref(car);
  const price = carPrice(car);
  const hasPrice = price > 0;
  const stats = [
    { value: carRangeKm(car) > 0 ? carRangeKm(car).toLocaleString("en-US") : "—", unit: "км", label: "Туулах зай" },
    { value: car.powerKw > 0 ? String(car.powerKw) : "—", unit: "кВт", label: "Хүчин чадал" },
    { value: car.seats > 0 ? String(car.seats) : "—", unit: "", label: "Суудал" },
  ];

  return (
    <article className="group grid overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-border-strong motion-reduce:hover:translate-y-0 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <Link href={href} tabIndex={-1} className="relative block aspect-[16/10] bg-photo md:aspect-auto md:min-h-[300px]">
        <Image
          src={car.image || "/hero-bg.jpg"}
          alt={`${car.name.trim()} — гадна төрх`}
          fill
          sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
          className="object-contain p-6 drop-shadow-[0_24px_30px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        {car.badge && (
          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-bg/60 px-2.5 py-1 text-[11px] font-semibold text-text backdrop-blur-sm">
            {car.badge}
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-col p-6 md:p-8">
        <StatusBadge status={car.status} className="self-start" />
        <p className="mt-4 text-[12px] font-medium text-subtle">
          {car.brand} · {car.bodyLabel || car.type}
        </p>
        <h3 className="mt-1 font-display text-[22px] font-bold leading-tight text-text md:text-[26px]">
          <Link href={href} className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            {car.name}
          </Link>
        </h3>
        {car.description && (
          <p className="mt-3 line-clamp-2 text-[14px] leading-6 text-muted">{car.description}</p>
        )}
        {hasPrice && (
          <p className="mt-3 font-display text-[17px] font-bold tabular-nums text-text-2">
            {formatPrice(price)}
            <span className="ml-1 font-sans text-[12px] font-normal text-subtle">-ээс</span>
          </p>
        )}

        <dl className="mt-6 grid grid-cols-3 divide-x divide-line border-y border-line py-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col-reverse px-3 first:pl-0">
              <dt className="mt-1 truncate text-[11px] text-subtle">{stat.label}</dt>
              <dd className="font-display text-[22px] font-bold leading-none tabular-nums text-text md:text-[26px]">
                {stat.value}
                {stat.unit && <span className="ml-1 font-sans text-[12px] font-medium text-muted">{stat.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
          <Link href={href} className="btn btn-ghost px-3">
            Дэлгэрэнгүй
          </Link>
          <Link href={priceInquiryHref(car)} className="btn btn-primary px-3">
            Үнэ лавлах
          </Link>
        </div>
      </div>
    </article>
  );
}
