import { apiPath } from "@/lib/api-url";

export type Brand = {
  id: number;
  name: string;
  slug: string;
  image: string;
  carCount?: number;
};

export type BrandQuery = {
  source?: string;
  status?: string;
  search?: string;
};

function brandsQuery(params?: BrandQuery) {
  const query = new URLSearchParams();
  if (params?.source) query.set("source", params.source);
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getBrands(params?: BrandQuery): Promise<Brand[]> {
  try {
    const response = await fetch(apiPath(`/api/brands${brandsQuery(params)}`), {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const list = (await response.json()) as Brand[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function fetchBrands(params?: BrandQuery): Promise<Brand[]> {
  try {
    const response = await fetch(apiPath(`/api/brands${brandsQuery(params)}`));
    if (!response.ok) return [];
    const list = (await response.json()) as Brand[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
