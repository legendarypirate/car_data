"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import {
  calculateLoan,
  DEFAULT_ANNUAL_RATE,
  DEFAULT_DOWN_PERCENT,
  DEFAULT_TERM_MONTHS,
  DOWN_PAYMENT_OPTIONS,
  LOAN_TERM_OPTIONS,
} from "@/lib/loan";
import { KhanBankLoanButton } from "@/components/KhanBankLoanButton";

const pillBase =
  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-[13px] font-semibold tabular-nums transition-[background-color,border-color,color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:active:scale-100";
const pillOn = "border-text bg-text text-bg";
const pillOff = "border-border-strong text-text-2 hover:border-text hover:text-text";

export function CarDetailFinancing({
  carPrice,
  carName,
  carSlug,
  embedded = false,
}: {
  carPrice: number;
  carName: string;
  carSlug: string;
  /** Render without the outer card and heading (used inside FinancingSection). */
  embedded?: boolean;
}) {
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(DEFAULT_DOWN_PERCENT);
  const [termMonths, setTermMonths] = useState<number>(DEFAULT_TERM_MONTHS);
  const price = Number(carPrice) > 0 ? Number(carPrice) : 0;
  const hasPrice = price > 0;

  const { downPaymentAmount, loanPrincipal, monthlyPayment } = useMemo(
    () =>
      calculateLoan({
        price,
        downPercent: downPaymentPercent,
        termMonths,
        annualRate: DEFAULT_ANNUAL_RATE,
      }),
    [price, downPaymentPercent, termMonths],
  );

  const body = (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        <fieldset>
          <legend className="mb-3 text-[13px] font-semibold text-text">Урьдчилгаа төлбөр</legend>
          <div className="flex flex-wrap gap-2">
            {DOWN_PAYMENT_OPTIONS.map((percent) => (
              <button
                key={percent}
                type="button"
                aria-pressed={downPaymentPercent === percent}
                onClick={() => setDownPaymentPercent(percent)}
                className={`${pillBase} ${downPaymentPercent === percent ? pillOn : pillOff}`}
              >
                {percent}%
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-[13px] font-semibold text-text">Зээлийн хугацаа</legend>
          <div className="flex flex-wrap gap-2">
            {LOAN_TERM_OPTIONS.map((months) => (
              <button
                key={months}
                type="button"
                aria-pressed={termMonths === months}
                onClick={() => setTermMonths(months)}
                className={`${pillBase} ${termMonths === months ? pillOn : pillOff}`}
              >
                {months} сар
              </button>
            ))}
          </div>
        </fieldset>

        <p className="text-[12px] leading-5 text-subtle">
          *Тооцоолол нь жишиг бөгөөд банк болон ББСБ-ын нөхцөлөөс хамааран өөрчлөгдөх боломжтой.
        </p>
      </div>

      <div className="flex flex-col rounded-2xl border border-line bg-surface p-6 md:p-7 lg:col-span-5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">Сарын төлбөр (ойролцоогоор)</p>
        {hasPrice ? (
          <>
            <p className="mt-3 font-display text-[40px] font-extrabold leading-none tabular-nums text-accent md:text-[48px]" aria-live="polite">
              {formatPrice(monthlyPayment)}
            </p>
            <dl className="mt-6 space-y-3 border-t border-line pt-5 text-[14px]">
              {[
                ["Машины үнэ", formatPrice(price)],
                [`Урьдчилгаа (${downPaymentPercent}%)`, formatPrice(downPaymentAmount)],
                ["Зээлийн дүн", formatPrice(loanPrincipal)],
                ["Жилийн хүү", `${DEFAULT_ANNUAL_RATE}%`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold tabular-nums text-text">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <div className="mt-3">
            <p className="text-[14px] leading-6 text-muted">Үнийн мэдээлэл ороогүй тул сарын төлбөрийг зөвлөх тооцоолж өгнө.</p>
            <Link href={`/contact?car=${encodeURIComponent(carSlug)}`} className="btn btn-primary mt-5">
              Үнэ лавлах
            </Link>
          </div>
        )}
        <div className="mt-auto pt-6">
          <KhanBankLoanButton
            car={carSlug}
            downPercent={downPaymentPercent}
            termMonths={termMonths}
            monthly={monthlyPayment}
            price={carPrice}
            variant="light"
            className="w-full"
          />
        </div>
      </div>
    </div>
  );

  if (embedded) return body;

  return (
    <div className="rounded-3xl border border-line bg-surface-2 p-6 md:p-10">
      <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">Санхүүжилт</p>
      <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-text md:text-[36px]">
        {carName} — Санхүүжилтийн тооцоолуур
      </h2>
      <p className="mt-2 max-w-2xl text-[14px] leading-6 text-muted">
        Урьдчилгаа болон хугацааг сонгоод сарын төлбөрөө урьдчилан тооцоолоорой.
      </p>
      <div className="mt-8">{body}</div>
    </div>
  );
}
