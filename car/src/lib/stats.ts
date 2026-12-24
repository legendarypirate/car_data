import { apiPath } from "@/lib/api-url";

export type PublicStats = {
  totalCars: number;
  auction: number;
  pickles: number;
  brandCount: number;
  inquiries: number;
};

export async function getPublicStats(): Promise<PublicStats> {
  const empty: PublicStats = {
    totalCars: 0,
    auction: 0,
    pickles: 0,
    brandCount: 0,
    inquiries: 0,
  };
  try {
    const response = await fetch(apiPath("/api/stats"), { cache: "no-store" });
    if (!response.ok) return empty;
    const data = (await response.json()) as PublicStats & { brands?: unknown[] };
    const brandCount = Array.isArray(data.brands)
      ? data.brands.length
      : Number(data.brandCount) || 0;
    return {
      totalCars: Number(data.totalCars) || 0,
      auction: Number(data.auction) || 0,
      pickles: Number(data.pickles) || 0,
      brandCount,
      inquiries: Number(data.inquiries) || 0,
    };
  } catch {
    return empty;
  }
}