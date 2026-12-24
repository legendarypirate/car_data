"use client";

import { useEffect, useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import { formatAmount } from "@/lib/format";
import {
  calculateImportPrice,
  CUSTOMS_DUTY_RATE,
  DEFAULT_EXCHANGE_RATE,
  VAT_RATE,
  defaultAuctionUsdFromAud,
} from "@/lib/importPrice";
import type { PicklesAuctionData } from "@/components/CarDetailOverview";
import { useAuth } from "@/components/AuthProvider";
import { logActivity } from "@/lib/auth";

type Props = {
  car: Car;
  auction?: PicklesAuctionData | null;
  open: boolean;
  onClose: () => void;
};

function pickAuctionAud(auction?: PicklesAuctionData | null) {
  if (!auction) return 0;
  if (auction.buyNowPriceAud && auction.buyNowPriceAud > 0) return auction.buyNowPriceAud;
  if (auction.highestBidAud && auction.highestBidAud > 0) return auction.highestBidAud;
  if (auction.minimumBidAud && auction.minimumBidAud > 0) return auction.minimumBidAud;
  if (auction.listPriceAud && auction.listPriceAud > 0) return auction.listPriceAud;
  return 0;
}

export function ImportPriceCalculator({ car, auction, open, onClose }: Props) {
  const { user } = useAuth();
  const aud = pickAuctionAud(auction);
  const [saveMsg, setSaveMsg] = useState("");

  const [auctionUsd, setAuctionUsd] = useState(defaultAuctionUsdFromAud(aud));
  const [fob, setFob] = useState(0);
  const [teever, setTeever] = useState(0);
  const [ontsgoi, setOntsgoi] = useState(0);
  const [exchangeRate, setExchangeRate] = useState(DEFAULT_EXCHANGE_RATE);

  useEffect(() => {
    if (open) {
      setAuctionUsd(defaultAuctionUsdFromAud(pickAuctionAud(auction)));
    }
  }, [open, auction]);

  const breakdown = useMemo(
    () =>
      calculateImportPrice({
        auction: auctionUsd,
        fob,
        teever,
        ontsgoi,
        exchangeRate,
      }),
    [auctionUsd, fob, teever, ontsgoi, exchangeRate],
  );

  async function saveEstimate() {
    setSaveMsg("");
    if (!user) {
      setSaveMsg("Түүх хадгалахын тулд нэвтэрнэ үү.");
      return;
    }
    try {
      await logActivity({
        type: "price_estimate",
        carUuid: car.uuid ? String(car.uuid) : undefined,
        carSlug: car.slug,
        carId: typeof car.id === "number" ? car.id : undefined,
        carLabel: `${car.brand} ${car.name}`,
        meta: {
          auctionUsd,
          fob,
          teever,
          ontsgoi,
          exchangeRate,
          total: breakdown.total,
        },
      });
      setSaveMsg("Тооцоолол хадгалагдлаа.");
    } catch {
      setSaveMsg("Хадгалж чадсангүй.");
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-price-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#0c121d]/60 backdrop-blur-sm"
        aria-label="Хаах"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#e5eaf1] bg-white shadow-2xl">
        <div className="border-b border-[#eef2f6] px-5 py-4 sm:px-6">
          <h2 id="import-price-title" className="text-[18px] font-extrabold text-[#0f172a]">
            Үнэ оруулах
          </h2>
          <p className="mt-1 text-[13px] text-[#64748b]">
            {car.brand} {car.name} — импортын бүрэн өртөг (гааль, НӨАТ)
          </p>
        </div>

        <div className="space-y-4 px-5 py-4 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-[12px] font-semibold text-[#64748b]">
              Дуудлага ($)
              <input
                type="number"
                min={0}
                step={100}
                value={auctionUsd || ""}
                onChange={(e) => setAuctionUsd(Number(e.target.value) || 0)}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 text-[14px] font-semibold text-[#0f172a] outline-none focus:border-[#0c121d] focus:ring-1 focus:ring-[#0c121d]"
              />
            </label>
            <label className="grid gap-1 text-[12px] font-semibold text-[#64748b]">
              FOB ($)
              <input
                type="number"
                min={0}
                step={100}
                value={fob || ""}
                onChange={(e) => setFob(Number(e.target.value) || 0)}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0f172a] outline-none focus:border-[#0c121d]"
              />
            </label>
            <label className="grid gap-1 text-[12px] font-semibold text-[#64748b]">
              Тээвэр / teever ($)
              <input
                type="number"
                min={0}
                step={100}
                value={teever || ""}
                onChange={(e) => setTeever(Number(e.target.value) || 0)}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0f172a] outline-none focus:border-[#0c121d]"
              />
            </label>
            <label className="grid gap-1 text-[12px] font-semibold text-[#64748b]">
              Ханш (₮ / $)
              <input
                type="number"
                min={1}
                step={10}
                value={exchangeRate}
                onChange={(e) => setExchangeRate(Number(e.target.value) || DEFAULT_EXCHANGE_RATE)}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0f172a] outline-none focus:border-[#0c121d]"
              />
            </label>
            <label className="grid gap-1 text-[12px] font-semibold text-[#64748b] sm:col-span-2">
              Онцгой албан татвар (₮)
              <input
                type="number"
                min={0}
                step={1000}
                value={ontsgoi || ""}
                onChange={(e) => setOntsgoi(Number(e.target.value) || 0)}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0f172a] outline-none focus:border-[#0c121d]"
              />
            </label>
          </div>

          {aud > 0 && (
            <p className="text-[11px] text-[#94a3b8]">
              Pickles AUD: ${formatAmount(aud)} — та дээрх дүнг тохируулж болно.
            </p>
          )}

          <div className="overflow-hidden rounded-xl border border-[#e5eaf1]">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#f8fafc] text-[11px] font-bold uppercase tracking-wide text-[#64748b]">
                <tr>
                  <th className="px-3 py-2">Зүйл</th>
                  <th className="px-3 py-2 text-right">Дүн</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f6]">
                <tr>
                  <td className="px-3 py-2.5 text-[#475569]">Суурь (дуудлага + FOB + тээвэр)</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#0f172a]">
                    ₮ {formatAmount(breakdown.baseMnt)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 text-[#475569]">
                    Гааль ({(CUSTOMS_DUTY_RATE * 100).toFixed(1)}%)
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#0f172a]">
                    ₮ {formatAmount(breakdown.gaali)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 text-[#475569]">Онцгой</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#0f172a]">
                    ₮ {formatAmount(breakdown.ontsgoi || 0)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 text-[#475569]">
                    НӨАТ ({(VAT_RATE * 100).toFixed(0)}%)
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#0f172a]">
                    ₮ {formatAmount(breakdown.noat)}
                  </td>
                </tr>
                <tr className="bg-amber-50">
                  <td className="px-3 py-3 font-extrabold text-[#92400e]">НИЙТ</td>
                  <td className="px-3 py-3 text-right text-[18px] font-extrabold text-[#92400e]">
                    ₮ {formatAmount(breakdown.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#eef2f6] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={saveEstimate}
            className="inline-flex h-10 items-center rounded-xl border border-[#0b3b24] px-4 text-[12px] font-semibold text-[#0b3b24] hover:bg-[#0b3b24]/5"
          >
            Тооцоолол хадгалах
          </button>
          {saveMsg && (
            <span className="text-[11px] text-[#64748b]">{saveMsg}</span>
          )}
          {auction?.sourceUrl && (
            <a
              href={auction.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#e2e8f0] px-4 text-[12px] font-semibold text-[#475569] hover:border-[#0c121d]"
            >
              Pickles сайт ↗
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex h-10 items-center rounded-xl bg-[#0c121d] px-5 text-[13px] font-bold text-white hover:bg-[#1e293b]"
          >
            Хаах
          </button>
        </div>
      </div>
    </div>
  );
}