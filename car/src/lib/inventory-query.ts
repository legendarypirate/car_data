export type InventorySearchParams = {
  brand?: string;
  model?: string;
  state?: string;
  yearMin?: string;
  yearMax?: string;
  wovr?: string;
  lot?: string;
  q?: string;
  page?: string;
};

export function buildInventoryHref(params: InventorySearchParams) {
  const query = new URLSearchParams();
  if (params.brand?.trim()) query.set("brand", params.brand.trim());
  if (params.model?.trim()) query.set("model", params.model.trim());
  if (params.state?.trim()) query.set("state", params.state.trim());
  if (params.yearMin?.trim()) query.set("yearMin", params.yearMin.trim());
  if (params.yearMax?.trim()) query.set("yearMax", params.yearMax.trim());
  if (params.wovr?.trim() && params.wovr !== "all") query.set("wovr", params.wovr.trim());
  if (params.lot?.trim()) query.set("lot", params.lot.trim());
  if (params.q?.trim()) query.set("q", params.q.trim());
  if (params.page?.trim() && params.page !== "1") {
    query.set("page", params.page.trim());
  }
  const qs = query.toString();
  return qs ? `/inventory?${qs}` : "/inventory";
}

export function parseInventorySearchParams(
  searchParams: URLSearchParams,
): InventorySearchParams {
  return {
    brand: searchParams.get("brand") || undefined,
    model: searchParams.get("model") || undefined,
    state: searchParams.get("state") || undefined,
    yearMin: searchParams.get("yearMin") || undefined,
    yearMax: searchParams.get("yearMax") || undefined,
    wovr: searchParams.get("wovr") || undefined,
    lot: searchParams.get("lot") || undefined,
    q: searchParams.get("q") || undefined,
    page: searchParams.get("page") || undefined,
  };
}