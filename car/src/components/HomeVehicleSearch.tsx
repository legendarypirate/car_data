"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buildInventoryHref } from "@/lib/inventory-query";
import type { Brand } from "@/lib/brands";

const AU_STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"] as const;

const WOVR_OPTIONS = [
  { value: "all", label: "Бүгд" },
  { value: "repairable", label: "Repairable write-off" },
  { value: "statutory", label: "Statutory write-off" },
] as const;

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - 2014 }, (_, i) => CURRENT_YEAR - i);

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-[#e2e8f0] bg-white px-3.5 pr-9 text-[13px] font-medium text-[#0f172a] outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20";

function ChevronDown() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b]"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function HomeVehicleSearch({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const [market, setMarket] = useState<"pickles" | "all">("pickles");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [state, setState] = useState("");
  const [wovr, setWovr] = useState("all");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [lot, setLot] = useState("");
  const [checkLot, setCheckLot] = useState("");
  const [checkMode, setCheckMode] = useState<"lot" | "plate">("lot");

  function runSearch(overrides?: Partial<{ brand: string; lot: string }>) {
    const href = buildInventoryHref({
      brand: overrides?.brand ?? brand,
      model,
      state,
      yearMin,
      yearMax,
      wovr,
      lot: overrides?.lot ?? lot,
    });
    router.push(href);
  }

  return (
    <section className="bg-[#f7f5ef] pt-5 pb-2 sm:pt-6">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#e8e3d9] bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,26,21,0.03)]">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:gap-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold tracking-tight text-[#141a15] md:text-[24px]">
                  Машин хайх
                </h2>
                <div className="flex rounded-full border border-[#e8e3d9] bg-[#f7f5ef] p-1">
                  <button
                    type="button"
                    onClick={() => setMarket("pickles")}
                    className={`rounded-full px-4 py-1.5 text-[12px] font-bold transition ${
                      market === "pickles"
                        ? "bg-[#0b3b24] text-white"
                        : "text-[#6b6f68] hover:text-[#141a15]"
                    }`}
                  >
                    🇦🇺 Pickles
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarket("all")}
                    className={`rounded-full px-4 py-1.5 text-[12px] font-bold transition ${
                      market === "all"
                        ? "bg-[#0b3b24] text-white"
                        : "text-[#6b6f68] hover:text-[#141a15]"
                    }`}
                  >
                    Бүгд
                  </button>
                </div>
              </div>

              <form
                className="mt-4 rounded-2xl bg-[#f7f5ef] border border-[#ede8dc] p-4 md:p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  runSearch();
                }}
              >
              <div className="grid gap-3 md:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    Үйлдвэрлэгч
                  </span>
                  <div className="relative">
                    <select
                      className={selectClass}
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                    >
                      <option value="">Бүгд</option>
                      {brands.map((b) => (
                        <option key={b.slug || b.name} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </div>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    Модел
                  </span>
                  <input
                    className={selectClass.replace("appearance-none", "")}
                    placeholder="Жишээ: Corolla"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    Муж (Австрали)
                  </span>
                  <div className="relative">
                    <select
                      className={selectClass}
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                    >
                      <option value="">Бүгд</option>
                      {AU_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </div>
                </label>
              </div>

              <div className="mt-3 grid gap-3 md:grid-cols-[1fr_1fr_1.1fr]">
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    WOV ялгаа
                  </span>
                  <div className="relative">
                    <select
                      className={selectClass}
                      value={wovr}
                      onChange={(e) => setWovr(e.target.value)}
                    >
                      {WOVR_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </div>
                </label>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    Үйлдвэрлэсэн он
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <select
                        className={selectClass}
                        value={yearMin}
                        onChange={(e) => setYearMin(e.target.value)}
                      >
                        <option value="">Эхлэх</option>
                        {YEAR_OPTIONS.map((y) => (
                          <option key={`min-${y}`} value={String(y)}>
                            {y}
                          </option>
                        ))}
                      </select>
                      <ChevronDown />
                    </div>
                    <div className="relative">
                      <select
                        className={selectClass}
                        value={yearMax}
                        onChange={(e) => setYearMax(e.target.value)}
                      >
                        <option value="">Дуусах</option>
                        {YEAR_OPTIONS.map((y) => (
                          <option key={`max-${y}`} value={String(y)}>
                            {y}
                          </option>
                        ))}
                      </select>
                      <ChevronDown />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold tracking-wide text-mute uppercase">
                    Лот / Stock #
                  </span>
                  <div className="flex gap-2">
                    <input
                      className={`${selectClass.replace("appearance-none", "")} flex-1`}
                      placeholder="62510072"
                      value={lot}
                      onChange={(e) => setLot(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#0b1220] px-5 text-[13px] font-bold text-white hover:bg-[#1e293b]"
                    >
                      Хайх
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <aside className="flex flex-col rounded-2xl bg-[#0b1220] p-5 text-white md:p-6">
            <h3 className="text-lg font-extrabold tracking-tight">Сток шалгах</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-white/60">
              Pickles stock дугаараар машин хайж, дуудлагын түүх, write-off төлөв, байршлыг шууд үзнэ.
            </p>
            <div className="mt-4 flex rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setCheckMode("lot")}
                className={`flex-1 rounded-lg py-2 text-[12px] font-bold ${
                  checkMode === "lot" ? "bg-white text-[#0b1220]" : "text-white/70"
                }`}
              >
                Stock #
              </button>
              <button
                type="button"
                onClick={() => setCheckMode("plate")}
                className={`flex-1 rounded-lg py-2 text-[12px] font-bold ${
                  checkMode === "plate" ? "bg-white text-[#0b1220]" : "text-white/70"
                }`}
              >
                Нэрээр
              </button>
            </div>
            <input
              className="mt-3 h-12 w-full rounded-xl border-0 bg-white px-4 text-[14px] font-medium text-[#0b1220] outline-none"
              placeholder={checkMode === "lot" ? "Жишээ: 62510072" : "Жишээ: Golf 2016"}
              value={checkLot}
              onChange={(e) => setCheckLot(e.target.value)}
            />
            <button
              type="button"
              onClick={() => {
                const v = checkLot.trim();
                if (!v) return;
                if (checkMode === "lot") {
                  router.push(buildInventoryHref({ lot: v }));
                } else {
                  router.push(buildInventoryHref({ q: v }));
                }
              }}
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-sky-500 text-[14px] font-bold text-white hover:bg-sky-400"
            >
              Шалгах
            </button>
          </aside>
          </div>
        </div>
      </div>
    </section>
  );
}