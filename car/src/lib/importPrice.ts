/** Mongolia import landed cost (matches spreadsheet: auction → gaali → noat → total). */
export const DEFAULT_EXCHANGE_RATE = Number(
  process.env.NEXT_PUBLIC_IMPORT_EXCHANGE_RATE || 2400,
);
export const CUSTOMS_DUTY_RATE = Number(
  process.env.NEXT_PUBLIC_IMPORT_CUSTOMS_RATE || 0.055,
);
export const VAT_RATE = Number(process.env.NEXT_PUBLIC_IMPORT_VAT_RATE || 0.1);

export type ImportPriceInput = {
  /** Auction / hammer price in foreign currency (USD). */
  auction: number;
  fob?: number;
  /** Shipping / transport (teever). */
  teever?: number;
  /** Excise tax (ontsgoi) in ₮. */
  ontsgoi?: number;
  exchangeRate?: number;
};

export type ImportPriceBreakdown = ImportPriceInput & {
  baseMnt: number;
  gaali: number;
  noat: number;
  total: number;
  exchangeRate: number;
};

export function calculateImportPrice(input: ImportPriceInput): ImportPriceBreakdown {
  const exchangeRate = input.exchangeRate ?? DEFAULT_EXCHANGE_RATE;
  const fob = Number(input.fob) || 0;
  const teever = Number(input.teever) || 0;
  const auction = Math.max(Number(input.auction) || 0, 0);
  const ontsgoi = Math.max(Number(input.ontsgoi) || 0, 0);

  const baseMnt = Math.round((auction + fob + teever) * exchangeRate);
  const gaali = Math.round(baseMnt * CUSTOMS_DUTY_RATE);
  const noat = Math.round((baseMnt + gaali + ontsgoi) * VAT_RATE);
  const total = baseMnt + gaali + ontsgoi + noat;

  return {
    auction,
    fob,
    teever,
    ontsgoi,
    baseMnt,
    gaali,
    noat,
    total,
    exchangeRate,
  };
}

/** Prefill auction USD from Pickles AUD fields (uses same numeric scale as spreadsheet $). */
export function defaultAuctionUsdFromAud(aud?: number | null) {
  if (!aud || aud <= 0) return 0;
  return Math.round(aud);
}