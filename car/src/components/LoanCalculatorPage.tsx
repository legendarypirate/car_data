"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { fetchCars } from "@/lib/cars";
import { formatAmount } from "@/lib/format";
import {
  ADDITIONAL_MONTHLY_OPTIONS,
  calculateLoan,
  DEFAULT_ADDITIONAL_MONTHLY,
  DEFAULT_ANNUAL_RATE,
  DEFAULT_DOWN_PERCENT,
  DOWN_PAYMENT_OPTIONS,
  khanBankContactHref,
  LOAN_TERM_OPTIONS,
  MIN_DOWN_PERCENT,
  DEFAULT_TERM_MONTHS,
} from "@/lib/loan";
import type { Car } from "@/data/cars";

function readNumber(value: string | null, fallback: number) {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function StatIcon({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
      {children}
    </span>
  );
}

function StatCard({
  icon,
  label,
  value,
  subLabel,
  subValue,
  highlight = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  subLabel?: string;
  subValue?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-accent/40 bg-accent/[0.06]"
          : "border-line bg-surface-2"
      }`}
    >
      <div className="flex items-start gap-3">
        <StatIcon>{icon}</StatIcon>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            {label}
          </p>
          <p className={`mt-1.5 font-display text-[20px] font-bold leading-tight tabular-nums md:text-[22px] ${highlight ? "text-accent" : "text-text"}`}>
            {value}
          </p>
          {subLabel && subValue && (
            <div className="mt-2.5 border-t border-line pt-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
                {subLabel}
              </p>
              <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-text-2">
                {subValue}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const selectClass =
  "h-12 w-full cursor-pointer appearance-none rounded-xl border border-border-strong bg-surface-2 px-4 text-[14px] font-medium text-text outline-none transition-colors focus:border-accent";

const labelClass = "mb-2 block text-[13px] font-medium text-text-2";

export function LoanCalculatorPage() {
  const searchParams = useSearchParams();
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCarSlug, setSelectedCarSlug] = useState("");
  const [price, setPrice] = useState(0);
  const [downPercent, setDownPercent] = useState(
    readNumber(searchParams.get("down"), DEFAULT_DOWN_PERCENT)
  );
  const [additionalMonthly, setAdditionalMonthly] = useState(
    readNumber(searchParams.get("extra"), DEFAULT_ADDITIONAL_MONTHLY)
  );
  const [termMonths, setTermMonths] = useState(
    readNumber(searchParams.get("term"), DEFAULT_TERM_MONTHS)
  );

  useEffect(() => {
    fetchCars().then((list) => {
      setCars(list);
      const param = searchParams.get("car") || "";
      const paramPrice = readNumber(searchParams.get("price"), 0);
      const match = list.find((car) => car.slug === param || car.uuid === param);

      if (match) {
        setSelectedCarSlug(match.slug);
        setPrice(paramPrice > 0 ? paramPrice : Number(match.price) || 0);
      } else if (list[0]) {
        setSelectedCarSlug(list[0].slug);
        setPrice(paramPrice > 0 ? paramPrice : Number(list[0].price) || 0);
      } else if (paramPrice > 0) {
        setPrice(paramPrice);
      }
    });
  }, [searchParams]);

  const handleCarChange = (slug: string) => {
    setSelectedCarSlug(slug);
    const car = cars.find((item) => item.slug === slug);
    if (car) setPrice(Number(car.price) || 0);
  };

  const calculation = useMemo(
    () =>
      calculateLoan({
        price,
        downPercent,
        termMonths,
        annualRate: DEFAULT_ANNUAL_RATE,
        additionalMonthly,
      }),
    [price, downPercent, termMonths, additionalMonthly]
  );

  const contactHref = khanBankContactHref({
    car: selectedCarSlug,
    price,
    downPercent,
    termMonths,
    monthly: calculation.monthlyPayment,
    rate: DEFAULT_ANNUAL_RATE,
    extra: additionalMonthly,
  });

  const displayValue = (amount: number) =>
    calculation.isActive ? `${formatAmount(amount)}₮` : "—";

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] font-extrabold leading-tight text-text md:text-[48px]">
            Зээлийн тооцоолуур
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            Хаан банк · урьдчилсан зээлийн тооцоолол
          </p>
        </div>
        <Link
          href={contactHref}
          className="btn btn-primary"
        >
          Зээл судлуулах
          <span aria-hidden>→</span>
        </Link>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-5 md:p-7">
        <h2 className="font-display text-[18px] font-bold text-text">Машин ба урьдчилгаа</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className={labelClass}>Машины загвар, үнэ</label>
            <select
              value={selectedCarSlug}
              onChange={(e) => handleCarChange(e.target.value)}
              className={selectClass}
            >
              {cars.map((car) => (
                <option key={car.slug} value={car.slug}>
                  {car.name} - {formatAmount(Number(car.price))}₮
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Урьдчилгаа хувь</label>
            <select
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className={selectClass}
            >
              {DOWN_PAYMENT_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}%
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Банкны тооцсон сарын төлөлт дээр нэмэх дүн</label>
            <select
              value={additionalMonthly}
              onChange={(e) => setAdditionalMonthly(Number(e.target.value))}
              className={selectClass}
            >
              {ADDITIONAL_MONTHLY_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value === 0 ? "0" : `${formatAmount(value)}₮`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Зээлийн хугацаа (сар)</label>
            <select
              value={termMonths}
              onChange={(e) => setTermMonths(Number(e.target.value))}
              className={selectClass}
            >
              {LOAN_TERM_OPTIONS.map((months) => (
                <option key={months} value={months}>
                  {months} сар
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-[13px] text-muted">
          Урьдчилгаа {MIN_DOWN_PERCENT}%-иос дээш үед тооцоолол идэвхтэй.
        </p>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-5 md:p-7">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            }
            label="Зээлийн дүн"
            value={displayValue(calculation.loanPrincipal)}
          />
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 16l4-8 4 5 4-9 4 12" />
              </svg>
            }
            label="Урьдчилгаа"
            value={calculation.isActive ? `${downPercent}%` : "—"}
            subLabel="Урьдчилгаа дүн"
            subValue={displayValue(calculation.downPaymentAmount)}
          />
          <StatCard
            highlight
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            }
            label="Сард төлөх дүн"
            value={displayValue(calculation.monthlyPayment)}
          />
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
            label="Хамгийн бага нийт төлөх"
            value={displayValue(calculation.totalPayment)}
          />
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            }
            label="Зээлийн хугацаа"
            value={`${termMonths} сар`}
          />
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            }
            label="Зээл дуусах хугацаа"
            value={`${termMonths} сар`}
          />
          <StatCard
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
            label="Хүүгийн хэмнэлт"
            value="—"
          />
        </div>
      </div>

      {calculation.isActive && calculation.schedule.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface text-text">
          <div className="flex flex-col gap-3 border-b border-line px-5 py-5 md:flex-row md:items-end md:justify-between md:px-7">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-accent">
                Төлөлтийн хуваарь
              </p>
              <h3 className="mt-1 font-display text-[22px] font-bold">Хаан банк</h3>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
              <span>
                Дуусах хугацаа:{" "}
                <strong className="text-text">{termMonths} сар</strong>
              </span>
              <span>
                Нийт төлөх:{" "}
                <strong className="tabular-nums text-text">
                  {formatAmount(calculation.totalPayment)}₮
                </strong>
              </span>
              <span>
                Нийт хүү:{" "}
                <strong className="tabular-nums text-text">
                  {formatAmount(calculation.totalInterest)}₮
                </strong>
              </span>
            </div>
          </div>

          <div className="max-h-[420px] overflow-auto overscroll-contain" data-lenis-prevent>
            <table className="min-w-full text-left text-[12px]">
              <thead className="sticky top-0 z-10 bg-surface text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold md:px-5">Сар</th>
                  <th className="px-4 py-3 font-semibold md:px-5">Төлөх дүн</th>
                  <th className="px-4 py-3 font-semibold md:px-5">Нэмэлт төлөлт</th>
                  <th className="px-4 py-3 font-semibold md:px-5">Үндсэн зээл</th>
                  <th className="px-4 py-3 font-semibold md:px-5">Хүү</th>
                  <th className="px-4 py-3 font-semibold md:px-5">Үлдэгдэл</th>
                </tr>
              </thead>
              <tbody>
                {calculation.schedule.map((row, index) => (
                  <tr
                    key={row.month}
                    className={index % 2 === 0 ? "bg-transparent" : "bg-white/[0.03]"}
                  >
                    <td className="px-4 py-2.5 font-medium text-text md:px-5">{row.month}</td>
                    <td className="px-4 py-2.5 tabular-nums md:px-5">{formatAmount(row.payment)}₮</td>
                    <td className="px-4 py-2.5 tabular-nums text-muted md:px-5">
                      {row.additionalPayment > 0 ? `${formatAmount(row.additionalPayment)}₮` : "—"}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums md:px-5">{formatAmount(row.principal)}₮</td>
                    <td className="px-4 py-2.5 tabular-nums text-text-2 md:px-5">
                      {formatAmount(row.interest)}₮
                    </td>
                    <td className="px-4 py-2.5 tabular-nums md:px-5">{formatAmount(row.balance)}₮</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-[12px] leading-relaxed text-subtle">
        *Тооцоолол нь жишиг бөгөөд Хаан банкны бодит нөхцөл, хүү, шимтгэлээс хамааран
        өөрчлөгдөх боломжтой.
      </p>
    </div>
  );
}
