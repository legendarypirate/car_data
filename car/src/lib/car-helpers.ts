import type { Car } from "@/data/cars";

export function carPrice(car: Car): number {
  const value = Number(car.price);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Numeric range for stats; prefers `rangeKm`, else parses digits from `rangeLabel`. */
export function carRangeKm(car: Car): number | null {
  if (car.rangeKm != null && car.rangeKm > 0) return car.rangeKm;
  if (car.rangeLabel) {
    const digits = car.rangeLabel.replace(/[^\d]/g, "");
    if (digits) {
      const parsed = Number(digits);
      if (parsed > 0) return parsed;
    }
  }
  return null;
}