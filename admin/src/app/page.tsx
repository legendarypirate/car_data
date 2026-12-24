"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CarFront,
  Gavel,
  MessageSquareMore,
  Tags,
  Warehouse,
} from "lucide-react";
import { api, formatPrice } from "@/lib/api";
import type { Stats } from "@/lib/types";

const emptyStats: Stats = {
  totalCars: 0,
  inStock: 0,
  inTransit: 0,
  onOrder: 0,
  auction: 0,
  pickles: 0,
  brandCount: 0,
  inquiries: 0,
  inventoryValue: 0,
  brands: [],
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Stats>("/api/stats")
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

  const cards = [
    {
      label: "Дуудлага",
      value: stats.auction,
      hint: "Pickles статустай",
      icon: Gavel,
      tone: "bg-amber-500 text-[#0b1220]",
    },
    {
      label: "Pickles",
      value: stats.pickles,
      hint: "Эх сурвалж",
      icon: CarFront,
      tone: "bg-[#0b1220] text-white",
    },
    {
      label: "Брэнд",
      value: stats.brandCount,
      hint: "Дуудлагад",
      icon: Tags,
      tone: "bg-white text-[#0b1220] ring-1 ring-black/5",
    },
    {
      label: "Хүсэлт",
      value: stats.inquiries,
      hint: "Шинэ холбоо",
      icon: MessageSquareMore,
      tone: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
    },
    {
      label: "Нийт",
      value: stats.totalCars,
      hint: "Бүх бичлэг",
      icon: Warehouse,
      tone: "bg-sky-50 text-sky-800 ring-1 ring-sky-100",
    },
  ];

  const topBrands = stats.brands.slice(0, 8);
  const maxBrand = Math.max(1, ...topBrands.map((item) => item.count));
  const chart = useMemo(
    () => buildChart(topBrands.map((item) => item.count)),
    [topBrands],
  );

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Статистик ачаалж чадсангүй. Backend 4001 порт дээр ажиллаж байна уу? {error}
        </div>
      )}

      <p className="max-w-2xl text-sm text-[#64748b]">
        AUTOBRIDGE нь Pickles дуудлагын машины каталог, брэнд болон хүсэлтийг нэг дороос удирдана.
      </p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ${card.tone}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm opacity-80">{card.label}</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight">{card.value}</p>
                  <p className="mt-1 text-[11px] opacity-60">{card.hint}</p>
                </div>
                <span className="grid size-9 place-items-center rounded-xl bg-black/10">
                  <Icon className="size-4" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ring-1 ring-black/5">
          <p className="text-sm text-[#64748b]">Дуудлагын жагсаалтын үнэ (₮)</p>
          <p className="mt-2 text-4xl font-bold tracking-tight">{formatPrice(stats.inventoryValue)}</p>
          <p className="mt-2 text-sm text-[#64748b]">Pickles дуудлагаас татсан машинуудын нийлбэр үнэ.</p>
          <div className="mt-8">
            <svg viewBox="0 0 360 120" className="h-32 w-full">
              <defs>
                <linearGradient id="valueFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={chart.area} fill="url(#valueFill)" />
              <path d={chart.line} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
              {chart.dots.map((dot, index) => (
                <circle key={`dot-${index}`} cx={dot.x} cy={dot.y} r="3.5" fill="#d97706" />
              ))}
            </svg>
            <div className="mt-1 flex justify-between gap-1 text-[10px] text-[#64748b]">
              {topBrands.slice(0, 6).map((item) => (
                <span key={item.brand} className="truncate">
                  {item.brand}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ring-1 ring-black/5">
          <p className="text-sm text-[#64748b]">Брэндээр (дуудлага)</p>
          <div className="mt-5 space-y-4">
            {topBrands.length === 0 && (
              <p className="text-sm text-[#64748b]">Машин алга. Crawl ажиллуулна уу.</p>
            )}
            {topBrands.map((item) => (
              <div key={item.brand}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{item.brand}</span>
                  <span className="font-semibold text-[#0b1220]">{item.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#eef2f6]">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${Math.max(8, (item.count / maxBrand) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/cars"
          className="rounded-2xl bg-[#0b1220] px-5 py-4 text-white shadow-[0_8px_24px_rgba(15,23,42,0.12)] transition hover:bg-[#1e293b]"
        >
          <Gavel className="size-5 text-amber-400" />
          <p className="mt-3 font-semibold">Дуудлага удирдах</p>
          <p className="mt-1 text-sm text-white/60">Зураг, таб, Pickles холбоос</p>
        </Link>
        <Link
          href="/brands"
          className="rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5 transition hover:ring-amber-200"
        >
          <Tags className="size-5 text-amber-600" />
          <p className="mt-3 font-semibold">Брэнд</p>
          <p className="mt-1 text-sm text-[#64748b]">Лого, зураг, тоо</p>
        </Link>
        <Link
          href="/inquiries"
          className="rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5 transition hover:ring-amber-200"
        >
          <MessageSquareMore className="size-5 text-rose-500" />
          <p className="mt-3 font-semibold">Хүсэлт</p>
          <p className="mt-1 text-sm text-[#64748b]">Захиалга, холбоо</p>
        </Link>
      </div>
    </div>
  );
}

function buildChart(values: number[]) {
  const points = values.length ? values : [2, 4, 3, 6, 5, 7];
  const max = Math.max(...points, 1);
  const width = 360;
  const height = 120;
  const step = width / Math.max(points.length - 1, 1);
  const coords = points.map((value, index) => ({
    x: index * step,
    y: height - 16 - (value / max) * 84,
  }));
  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const area = `${line} L ${coords[coords.length - 1].x} ${height} L 0 ${height} Z`;
  return { line, area, dots: coords };
}