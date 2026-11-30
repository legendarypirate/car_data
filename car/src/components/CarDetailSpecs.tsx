"use client";

import type { Car } from "@/data/cars";
import { mergeCarTabs, resolvedSpecs } from "@/lib/car-tabs";
import { carRangeKm } from "@/components/CarCard";

export function CarDetailSpecs({ car }: { car: Car }) {
  const tabs = mergeCarTabs(car.tabs);
  const { groups } = resolvedSpecs(car, tabs);
  const range = carRangeKm(car);

  // Admin-defined metrics win; otherwise the four headline numbers from the car itself.
  const customMetrics = (tabs.specs.metrics || []).filter((item) => item.value);
  const tiles = (
    customMetrics.length
      ? customMetrics.map((item) => ({ value: item.value, unit: "", label: item.label }))
      : [
          { value: range ? range.toLocaleString("en-US") : "", unit: "км", label: "Туулах зай" },
          { value: car.batteryKwh ? String(car.batteryKwh) : "", unit: "кВт·ц", label: "Батарей" },
          { value: car.powerKw ? String(car.powerKw) : "", unit: "кВт", label: "Хүчин чадал" },
          { value: car.acceleration ? car.acceleration.replace(/\s*s$/i, "") : "", unit: "сек", label: "0–100 км/ц" },
        ]
  )
    .filter((tile) => tile.value)
    .slice(0, 4);

  const visibleGroups = groups
    .map((group) => ({ ...group, rows: (group.rows || []).filter((row) => row.label && row.value) }))
    .filter((group) => group.rows.length);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">
          {tabs.specs.label || "Техникийн үзүүлэлт"}
        </p>
        <h2 className="mt-3 font-display text-[32px] font-bold leading-tight text-text md:text-[44px]">
          {tabs.specs.title || car.name}
        </h2>
        {(tabs.specs.intro || tabs.specs.subtitle) && (
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">{tabs.specs.intro || tabs.specs.subtitle}</p>
        )}
      </div>

      {tiles.length > 0 && (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
          {tiles.map((tile) => (
            <div key={tile.label} className="flex flex-col-reverse bg-surface p-6 md:p-8">
              <dt className="mt-3 text-[13px] text-muted">{tile.label}</dt>
              <dd className="font-display text-[34px] font-extrabold leading-none tabular-nums text-text md:text-[48px]">
                {tile.value}
                {tile.unit && <span className="ml-1.5 font-sans text-[14px] font-medium text-muted">{tile.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {visibleGroups.length > 0 && (
        <div className="grid gap-x-10 gap-y-8 rounded-3xl border border-line bg-surface p-6 md:grid-cols-2 md:p-10">
          {visibleGroups.map((group) => (
            <section key={group.title} aria-label={group.title}>
              {group.title && (
                <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">{group.title}</h3>
              )}
              <dl>
                {group.rows.map((row) => (
                  <div key={`${row.label}-${row.value}`} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5 last:border-0">
                    <dt className="text-[14px] text-muted">{row.label}</dt>
                    <dd className="text-right text-[14px] font-semibold text-text">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-dashed border-border-strong p-7 md:flex-row md:items-center md:p-10">
        <div>
          <h3 className="font-display text-[22px] font-bold text-text md:text-[26px]">{car.name}-ийг өөрийн нүдээр мэдрээрэй</h3>
          <p className="mt-2 text-[14px] text-muted">Тест драйв захиалаад, энэ загварыг биеэр үзээрэй.</p>
        </div>
        <a href="#inquiry" data-scroll-offset={148} data-inquiry-type="testdrive" className="btn btn-primary shrink-0">
          Туршилтын жолоодлого
        </a>
      </div>
    </div>
  );
}
