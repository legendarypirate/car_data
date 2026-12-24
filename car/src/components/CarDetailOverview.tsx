"use client";

import Image from "next/image";
import type { Car } from "@/data/cars";
import { statusCopy } from "@/lib/format";
import { CarDetailFinancing } from "@/components/CarDetailFinancing";
import { InquiryForm } from "@/components/InquiryForm";
import { mergeCarTabs } from "@/lib/car-tabs";
import { interiorHeroSrc } from "@/components/CarDetailInterior";

type JumpTab = "design" | "interior" | "technology";

export type PicklesCondition = {
  conditionType?: string;
  conditionState?: string;
  conditionDescription?: string;
  componentDescription?: string;
  conditionLocation?: string;
  rectificationCost?: number;
};

export type PicklesAuctionData = {
  stockNumber?: string;
  buyMethod?: string;
  salvageStatus?: boolean | null;
  wovrStatus?: string;
  incidentTypes?: string[];
  conditions?: PicklesCondition[];
  odometer?: number;
  odometerUnit?: string;
  series?: string;
  seriesModelyear?: string;
  bodyType?: string;
  transmission?: string;
  noOfGears?: number | null;
  driveType?: string;
  fuelType?: string;
  fuelSystem?: string;
  fuelEconomy?: number | null;
  engineCapacity?: string | number | null;
  engineCapacityUnit?: string;
  engineType?: string;
  numberOfCylinders?: number | null;
  noOfDoors?: number | null;
  noOfSeats?: number | null;
  horsePower?: number | null;
  primaryColour?: string;
  manufacturerColour?: string;
  vin?: string;
  chassisNumber?: string;
  registrationNumber?: string;
  registrationExpiryDate?: string | null;
  state?: string;
  plates?: boolean | null;
  buildDate?: string;
  complianceDate?: string;
  compliancePlateStatus?: boolean | null;
  hasKeys?: boolean | null;
  hasSpareKeys?: boolean | null;
  ownersManual?: boolean | null;
  serviceBooks?: boolean | null;
  doesEngineStarts?: boolean | null;
  driveable?: boolean | null;
  burntStatus?: boolean | null;
  stolenStatus?: boolean | null;
  gstStatus?: string;
  vendorName?: string;
  businessUnit?: string;
  location?: string;
  address?: string;
  phone?: string;
  saleName?: string;
  saleNumber?: number | null;
  saleStatus?: string;
  saleStartDateTime?: string | null;
  saleEndDateTime?: string | null;
  saleTimezone?: string;
  localLotEndTime?: string | null;
  lotNumber?: string | null;
  productBidEnd?: string | null;
  feesPageURL?: string;
  watchListCount?: number;
  shortDescription?: string;
  longDescription?: string;
  otherExtraNotes?: string[];
  importantBuyerInfo?: string[];
  fittedWithElements?: unknown[];
  optionalEquipment?: unknown[];
  buyNowPriceAud?: number;
  listPriceAud?: number;
  highestBidAud?: number;
  minimumBidAud?: number;
  sourceUrl?: string;
};

function getAuctionData(car: Car): PicklesAuctionData | null {
  const raw = (car.tabs as Record<string, unknown> | undefined)?.auction;
  if (!raw || typeof raw !== "object") return null;
  return raw as PicklesAuctionData;
}

function formatDateAu(value?: string | null, withTime = false, timeZone?: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return d.toLocaleString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      ...(withTime && timeZone ? { timeZone } : {}),
    });
  } catch {
    return String(value);
  }
}

function StatusChip({
  label,
  value,
  goodWhenTrue = true,
}: {
  label: string;
  value?: boolean | null;
  goodWhenTrue?: boolean;
}) {
  if (value === null || value === undefined) return null;
  const isPositive = goodWhenTrue ? value === true : value === false;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold ${
        isPositive
          ? "border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]"
          : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isPositive ? "bg-emerald-500" : "bg-rose-500"}`}
      />
      <span>{label}:</span>
      <span>{value ? "Тийм" : "Үгүй"}</span>
    </span>
  );
}

function renderListItemText(item: unknown): string {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const obj = item as Record<string, unknown>;
    return String(obj.description || obj.name || obj.title || obj.label || JSON.stringify(obj));
  }
  return String(item ?? "");
}

export function CarDetailOverview({
  car,
  onOpenTab,
}: {
  car: Car;
  onOpenTab: (tab: JumpTab) => void;
}) {
  const tabs = mergeCarTabs(car.tabs);
  const auction = getAuctionData(car);
  const isAuction = car.status === "auction" || Boolean(auction);
  const isPickles =
    car.source === "pickles" || String(car.image || "").includes("pickles.com.au");
  const shortName = car.name.replace(new RegExp(`^${car.brand}\\s+`, "i"), "");

  const journeys: Array<{
    tab: JumpTab;
    kicker: string;
    title: string;
    copy: string;
    image: string;
  }> = (
    [
      {
        tab: "design" as const,
        kicker: tabs.design.label,
        title: tabs.design.title,
        copy: tabs.design.subtitle,
        image: car.image,
      },
      {
        tab: "interior" as const,
        kicker: tabs.interior.label,
        title: tabs.interior.title,
        copy: tabs.interior.subtitle,
        image: interiorHeroSrc(car),
      },
      {
        tab: "technology" as const,
        kicker: tabs.technology.label,
        title: tabs.technology.title,
        copy: tabs.technology.subtitle,
        image: car.image,
      },
    ] satisfies Array<{
      tab: JumpTab;
      kicker: string;
      title: string;
      copy: string;
      image: string;
    }>
  ).filter((item) => tabs[item.tab].visible && (item.title || item.copy));

  const quickFacts = auction
    ? [
        ["Stock №", auction.stockNumber],
        ["VIN", auction.vin],
        ["Улсын дугаар", auction.registrationNumber],
        ["Бүртгэл дуусах", formatDateAu(auction.registrationExpiryDate)],
        ["Бүртгэлийн муж", auction.state],
        ["Үйлдвэрлэсэн огноо", auction.buildDate],
        ["Compliance огноо", auction.complianceDate],
        ["Биеийн төрөл", auction.bodyType || car.type],
        ["Өнгө", auction.primaryColour || car.color],
        ["Хөтлөгч", auction.driveType || car.drivetrain],
        ["Хурдны хайрцаг", auction.transmission],
        ["Түлш", auction.fuelType || car.fuelType],
        ["Цилиндр", auction.numberOfCylinders ? String(auction.numberOfCylinders) : ""],
        [
          "Хаалга / Суудал",
          [
            auction.noOfDoors && `${auction.noOfDoors} хаалга`,
            (auction.noOfSeats || car.seats) && `${auction.noOfSeats || car.seats} суудал`,
          ]
            .filter(Boolean)
            .join(" / "),
        ],
        ["Нийлүүлэгч", auction.vendorName],
        ["GST", auction.gstStatus],
      ].filter(([, v]) => Boolean(v && String(v).trim()))
    : [];

  return (
    <div className="space-y-6">
      {/* Description Banner Card */}
      <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#94a3b8]">
          {isAuction ? "Тайлбар" : "OVERVIEW"}
        </p>
        <p className="mt-2.5 text-[14px] leading-7 text-[#475569]">
          {car.description} {statusCopy[car.status].detail(car)}.
        </p>
      </div>

      {/* Auction Condition, Damage & Facts */}
      {auction && (
        <>
          {/* Damage Report Card */}
          {((auction.incidentTypes && auction.incidentTypes.length > 0) ||
            (auction.conditions && auction.conditions.length > 0)) && (
            <div className="rounded-3xl border border-[#fde68a] bg-[#fffbeb] p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-[#92400e]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                  </svg>
                </span>
                <h3 className="text-[18px] font-extrabold text-[#78350f]">
                  Гэмтлийн мэдээлэл
                </h3>
                {auction.incidentTypes?.map((inc) => (
                  <span
                    key={inc}
                    className="rounded-full bg-amber-500/20 border border-amber-500/40 px-3 py-0.5 text-[11px] font-bold text-[#92400e]"
                  >
                    {inc}
                  </span>
                ))}
              </div>

              {auction.conditions && auction.conditions.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                  {auction.conditions.map((cond, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white/80 border border-[#fde68a] p-4 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-[14px] font-bold text-[#78350f]">
                          {cond.componentDescription || cond.conditionType || "Гэмтэл"}
                          {cond.conditionLocation ? ` · ${cond.conditionLocation}` : ""}
                        </p>
                        {cond.conditionDescription && (
                          <p className="text-[13px] text-[#92400e] mt-1">
                            {cond.conditionDescription}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0 text-[12px]">
                        {cond.conditionState && (
                          <span className="rounded-md bg-[#fef3c7] border border-[#f59e0b]/40 px-2 py-0.5 font-mono font-bold text-[#92400e]">
                            {cond.conditionState}
                          </span>
                        )}
                        {cond.rectificationCost && cond.rectificationCost > 0 ? (
                          <span className="font-bold text-[#78350f]">
                            AUD ${cond.rectificationCost.toLocaleString("en-AU")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Condition Flags + Quick Facts */}
          <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f5f9] pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#94a3b8]">
                  SPECIFICATIONS
                </p>
                <h3 className="mt-1 text-[20px] font-extrabold text-[#0f172a]">
                  Нөхцөл байдал ба үндсэн мэдээлэл
                </h3>
              </div>
              {auction.feesPageURL && (
                <a
                  href={auction.feesPageURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 text-[12px] font-semibold text-[#334155] hover:bg-white hover:border-[#0c121d]"
                >
                  <span>Pickles шимтгэл</span>
                  <span aria-hidden>↗</span>
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusChip label="Түлхүүр" value={auction.hasKeys} />
              <StatusChip label="Нөөц түлхүүр" value={auction.hasSpareKeys} />
              <StatusChip label="Жолоодох боломжтой" value={auction.driveable} />
              <StatusChip label="Хөдөлгүүр асах" value={auction.doesEngineStarts} />
              <StatusChip label="Сервис дэвтэр" value={auction.serviceBooks} />
              <StatusChip label="Гарын авлага" value={auction.ownersManual} />
              <StatusChip label="Дугаартай" value={auction.plates} />
              <StatusChip label="Compliance хавтан" value={auction.compliancePlateStatus} />
              <StatusChip label="Шатсан" value={auction.burntStatus} goodWhenTrue={false} />
              <StatusChip label="Хулгайлагдсан" value={auction.stolenStatus} goodWhenTrue={false} />
            </div>

            {quickFacts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1 text-[13px]">
                {quickFacts.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 border-b border-[#f1f5f9] py-2.5"
                  >
                    <span className="text-[#64748b] shrink-0">{label}</span>
                    <span className="font-bold text-[#0f172a] text-right break-all font-sans">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sale Event & Location 2-Column */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-2.5 text-[13px]">
              <h4 className="text-[16px] font-extrabold text-[#0f172a] mb-3">
                Дуудлагын мэдээлэл
              </h4>
              {auction.saleName && (
                <p>
                  <span className="text-[#64748b]">Нэр:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.saleName}</span>
                </p>
              )}
              {auction.buyMethod && (
                <p>
                  <span className="text-[#64748b]">Арга:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.buyMethod}</span>
                </p>
              )}
              {auction.saleNumber && (
                <p>
                  <span className="text-[#64748b]">Дуудлагын №:</span>{" "}
                  <span className="font-mono font-bold text-[#0f172a]">#{auction.saleNumber}</span>
                </p>
              )}
              {auction.lotNumber && (
                <p>
                  <span className="text-[#64748b]">Лот №:</span>{" "}
                  <span className="font-mono font-bold text-[#0f172a]">{auction.lotNumber}</span>
                </p>
              )}
              {auction.saleStartDateTime && (
                <p>
                  <span className="text-[#64748b]">Эхлэх:</span>{" "}
                  <span className="font-bold text-[#0f172a]">
                    {formatDateAu(auction.saleStartDateTime, true, auction.saleTimezone)}
                  </span>
                </p>
              )}
              {(auction.localLotEndTime || auction.saleEndDateTime || auction.productBidEnd) && (
                <p>
                  <span className="text-[#64748b]">Дуусах:</span>{" "}
                  <span className="font-bold text-[#0f172a]">
                    {formatDateAu(
                      auction.localLotEndTime || auction.saleEndDateTime || auction.productBidEnd,
                      true,
                      auction.saleTimezone,
                    )}
                  </span>
                </p>
              )}
              {auction.saleStatus && (
                <p>
                  <span className="text-[#64748b]">Төлөв:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.saleStatus}</span>
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-2.5 text-[13px]">
              <h4 className="text-[16px] font-extrabold text-[#0f172a] mb-3">
                Байршил ба холбоо барих
              </h4>
              {auction.location && (
                <p>
                  <span className="text-[#64748b]">Байршил:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.location}</span>
                </p>
              )}
              {auction.address && (
                <p>
                  <span className="text-[#64748b]">Хаяг:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.address}</span>
                </p>
              )}
              {auction.businessUnit && (
                <p>
                  <span className="text-[#64748b]">Салбар:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.businessUnit}</span>
                </p>
              )}
              {auction.phone && (
                <p>
                  <span className="text-[#64748b]">Утас:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.phone}</span>
                </p>
              )}
              {auction.vendorName && (
                <p>
                  <span className="text-[#64748b]">Нийлүүлэгч:</span>{" "}
                  <span className="font-bold text-[#0f172a]">{auction.vendorName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Extra notes / optional equipment */}
          {((auction.otherExtraNotes && auction.otherExtraNotes.length > 0) ||
            (auction.importantBuyerInfo && auction.importantBuyerInfo.length > 0) ||
            (auction.optionalEquipment && auction.optionalEquipment.length > 0)) && (
            <div className="grid gap-6 md:grid-cols-2">
              {auction.importantBuyerInfo && auction.importantBuyerInfo.length > 0 && (
                <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 text-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                  <h4 className="font-extrabold text-[#0f172a] text-[15px] mb-3">
                    Чухал анхааруулга
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                    {auction.importantBuyerInfo.map((n, i) => (
                      <li key={i}>{renderListItemText(n)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {auction.otherExtraNotes && auction.otherExtraNotes.length > 0 && (
                <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 text-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                  <h4 className="font-extrabold text-[#0f172a] text-[15px] mb-3">
                    Нэмэлт тэмдэглэл
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                    {auction.otherExtraNotes.map((n, i) => (
                      <li key={i}>{renderListItemText(n)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {auction.optionalEquipment && auction.optionalEquipment.length > 0 && (
                <div className="rounded-3xl border border-[#e5eaf1] bg-white p-6 text-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.04)] md:col-span-2">
                  <h4 className="font-extrabold text-[#0f172a] text-[15px] mb-3">
                    Нэмэлт тоноглол
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {auction.optionalEquipment.map((eq, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-[#e5eaf1] bg-[#f8fafc] px-3 py-1 text-[12px] font-medium text-[#334155]"
                      >
                        {renderListItemText(eq)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {journeys.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-3">
          {journeys.map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => onOpenTab(item.tab)}
              className="group overflow-hidden rounded-3xl border border-[#e5eaf1] bg-white text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized={isPickles}
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#94a3b8]">
                  {item.kicker}
                </p>
                <h3 className="mt-1 text-[18px] font-bold text-[#0f172a]">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-[#64748b]">{item.copy}</p>
                <p className="mt-4 text-[13px] font-bold text-[#0f172a]">Дэлгэрэнгүй →</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {car.price > 0 && (
        <CarDetailFinancing
          carPrice={car.price}
          carName={car.name}
          carSlug={car.slug}
        />
      )}

      {/* Inquiry Form */}
      <section
        id="inquiry-section"
        className="grid gap-8 rounded-3xl border border-[#e5eaf1] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#94a3b8]">
            CONTACT
          </p>
          <h3 className="mt-2 text-[26px] font-extrabold tracking-tight text-[#0f172a]">
            {isAuction
              ? `${shortName}-ийг дуудлагаас захиалах`
              : `${shortName}-ийг шууд захиалах`}
          </h3>
          <p className="mt-3 text-[14px] leading-7 text-[#64748b]">
            Мэдээллээ үлдээснээр AUTOBRIDGE-ийн зөвлөх холбогдож, дуудлагын оролцоо,
            тээвэр болон гаалийн тооцоог гаргаж өгнө.
          </p>
        </div>
        <div className="lg:col-span-7">
          <InquiryForm defaultCar={car.slug} />
        </div>
      </section>
    </div>
  );
}
