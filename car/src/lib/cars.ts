import type { Car } from "@/data/cars";
import { apiPath } from "@/lib/api-url";

export type PaginatedCars = {
  items: Car[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function carHref(car: Pick<Car, "uuid" | "id" | "slug">) {
  return `/inventory/${car.uuid || car.id || car.slug}`;
}

export async function getLiveCars(params?: {
  status?: string;
  source?: string;
  brand?: string;
  limit?: number;
  page?: number;
  sort?: string;
}): Promise<Car[]> {
  try {
    const query = new URLSearchParams({ lite: "1" });
    if (params?.status) query.set("status", params.status);
    if (params?.source) query.set("source", params.source);
    if (params?.brand) query.set("brand", params.brand);
    if (params?.sort) query.set("sort", params.sort);
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.page) query.set("page", String(params.page));

    const response = await fetch(apiPath(`/api/cars?${query.toString()}`), {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const data = (await response.json()) as Car[] | PaginatedCars;
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function getLiveCar(id: string): Promise<Car | undefined> {
  try {
    const response = await fetch(apiPath(`/api/cars/${id}`), { cache: "no-store" });
    if (!response.ok) return undefined;
    return (await response.json()) as Car;
  } catch {
    return undefined;
  }
}

export async function fetchCars(params?: {
  status?: string;
  source?: string;
  brand?: string;
}): Promise<Car[]> {
  try {
    const query = new URLSearchParams({ lite: "1" });
    if (params?.status) query.set("status", params.status);
    else query.set("status", "auction");
    if (params?.source) query.set("source", params.source);
    if (params?.brand) query.set("brand", params.brand);
    const response = await fetch(apiPath(`/api/cars?${query.toString()}`));
    if (!response.ok) return [];
    const list = (await response.json()) as Car[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function fetchCarsPage({
  status,
  page = 1,
  limit = 50,
  sort = "newest",
  brand,
  source,
  model,
  state,
  yearMin,
  yearMax,
  wovr,
  lot,
  q,
}: {
  status?: string;
  page?: number;
  limit?: number;
  sort?: string;
  brand?: string;
  source?: string;
  model?: string;
  state?: string;
  yearMin?: string;
  yearMax?: string;
  wovr?: string;
  lot?: string;
  q?: string;
} = {}): Promise<PaginatedCars> {
  const empty: PaginatedCars = { items: [], total: 0, page, limit, totalPages: 1 };
  try {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sort,
      lite: "1",
    });
    if (status) query.set("status", status);
    if (brand) query.set("brand", brand);
    if (source) query.set("source", source);
    if (model) query.set("model", model);
    if (state) query.set("state", state);
    if (yearMin) query.set("yearMin", yearMin);
    if (yearMax) query.set("yearMax", yearMax);
    if (wovr) query.set("wovr", wovr);
    if (lot) query.set("lot", lot);
    if (q) query.set("search", q);

    const response = await fetch(apiPath(`/api/cars?${query.toString()}`), {
      cache: "no-store",
    });
    if (!response.ok) return empty;
    const data = (await response.json()) as PaginatedCars;
    return {
      items: Array.isArray(data?.items) ? data.items : [],
      total: Number(data?.total) || 0,
      page: Number(data?.page) || page,
      limit: Number(data?.limit) || limit,
      totalPages: Math.max(Number(data?.totalPages) || 1, 1),
    };
  } catch {
    return empty;
  }
}
