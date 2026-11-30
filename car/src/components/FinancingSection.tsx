"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatAmount, parseAmount } from "@/lib/format";
import { fetchCars } from "@/lib/cars";
import { carPrice } from "@/components/CarCard";
import { CarDetailFinancing } from "@/components/CarDetailFinancing";
import type { Car } from "@/data/cars";

const partnerBanks = [
  { name: "ХААН БАНК", color: "#166534", symbol: "🟢" },
  { name: "ГОЛОМТ БАНК", color: "#0284c7", symbol: "🔵" },
  { name: "ТӨРИЙН БАНК", color: "#0284c7", symbol: "🔷" },
  { name: "ХАСБАНК", color: "#dc2626", symbol: "🔶" },
  { name: "mobicom finance", color: "#dc2626", symbol: "🔴" },
  { name: "TDB LEASING", color: "#0369a1", symbol: "💎" },
];

const faqs = [
  {
    id: 1,
    q: "Ямар бичиг баримт шаардлагатай вэ?",
    a: "Иргэний үнэмлэх, сүүлийн 6 сарын нийгмийн даатгалын лавлагаа эсвэл бизнесийн орлого батлах дансны хуулга шаардлагатай.",
  },
  {
    id: 2,
    q: "Урьдчилгаа хамгийн багадаа хэд вэ?",
    a: "Харилцагчийн зээлийн түүх болон банкны нөхцөлөөс хамааран урьдчилгаа төлбөр 10%-иас эхэлнэ.",
  },
  {
    id: 3,
    q: "Хэд хоногт шийдвэр гардаг вэ?",
    a: "Материал бүрэн бүрдсэн тохиолдолд 1-3 ажлын өдөрт багтан зээлийн шийдвэр гарна.",
  },
  {
    id: 4,
    q: "Дахин санхүүжүүлэх боломжтой юу?",
    a: "Тийм, өмнөх зээлээ хаах, нөхцөлөө өөрчлөх, эсвэл дараагийн шинэ загвараар шинэчлэх боломжтой.",
  },
];

const plans = [
  { name: "Стандарт", tagline: "Тогтвортой, найдвартай", down: "20%", term: "12 – 36 сар", perks: ["Тогтмол сарын төлбөр", "Ил тод нөхцөл", "Шуурхай шийдвэр"], featured: false },
  { name: "Уян хатан", tagline: "Таны боломжид нийцсэн", down: "30%", term: "12 – 60 сар", perks: ["Уян хатан нөхцөл", "Бага сарын төлбөр", "Олон сонголттой"], featured: true },
  { name: "Премиум", tagline: "Илүү тав тухтай", down: "50%", term: "12 – 84 сар", perks: ["Бага хүүтэй нөхцөл", "Том дүнгийн санхүүжилт", "VIP үйлчилгээ"], featured: false },
];

const steps = [
  { title: "Машинаа сонгох", desc: "Вэбсайтаас эсвэл салонд" },
  { title: "Хүсэлт илгээх", desc: "Онлайн эсвэл салбарт" },
  { title: "Банкны баталгаажуулалт", desc: "1–3 ажлын өдөр" },
  { title: "Машинаа хүлээн авах", desc: "Гэрээ байгуулж, жолоодорох" },
];

const fieldClass =
  "h-12 w-full rounded-xl border border-border-strong bg-surface-2 px-4 text-[14px] font-medium text-text outline-none transition-colors focus:border-accent";
const h2Class = "font-display text-[26px] font-bold leading-tight text-text md:text-[32px]";

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-text-2 transition-colors hover:text-text">
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">→</span>
    </Link>
  );
}

const check = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export function FinancingSection() {
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCarSlug, setSelectedCarSlug] = useState("");
  const [customPrice, setCustomPrice] = useState<number>(0);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    fetchCars().then((list) => {
      setCars(list);
      if (list[0]) {
        setSelectedCarSlug(list[0].slug);
        setCustomPrice(carPrice(list[0]));
      }
    });
  }, []);

  // Handle Car Select
  const handleCarChange = (slug: string) => {
    setSelectedCarSlug(slug);
    const car = cars.find((c) => c.slug === slug);
    if (car) {
      setCustomPrice(carPrice(car));
    }
  };

  const selectedCar = cars.find((car) => car.slug === selectedCarSlug);

  return (
    <div className="w-full space-y-20 lg:space-y-24">
      {/* Calculator (monthly payment via src/lib/loan.ts) */}
      <section className="rounded-3xl border border-line bg-surface-2 p-6 md:p-10" aria-labelledby="financing-calc-title">
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">Санхүүжилт</p>
        <h2 id="financing-calc-title" className={`mt-3 ${h2Class}`}>Санхүүжилтийн тооцоолуур</h2>
        <p className="mt-2 text-[14px] text-muted">Таны төлбөрийн урьдчилсан тооцоог эндээс хялбархан хийж үзээрэй.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:max-w-[calc(7/12*100%)]">
          <label className="grid gap-2 text-[13px] font-medium text-text-2">
            <span>Машин сонгох</span>
            <span className="relative">
              <select value={selectedCarSlug} onChange={(e) => handleCarChange(e.target.value)} className={`${fieldClass} cursor-pointer appearance-none pr-10`}>
                {cars.slice(0, 10).map((car) => (
                  <option key={car.slug} value={car.slug}>
                    {car.name}
                  </option>
                ))}
              </select>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-subtle">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </label>
          <label className="grid gap-2 text-[13px] font-medium text-text-2">
            <span>Машины үнэ</span>
            <span className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={formatAmount(customPrice)}
                onChange={(e) => setCustomPrice(parseAmount(e.target.value))}
                placeholder="0"
                className={`${fieldClass} pr-10 tabular-nums`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-muted">₮</span>
            </span>
          </label>
        </div>

        <div className="mt-8">
          <CarDetailFinancing carPrice={customPrice} carName={selectedCar?.name || ""} carSlug={selectedCarSlug} embedded />
        </div>
      </section>

      {/* Plans */}
      <section aria-labelledby="financing-plans-title">
        <h2 id="financing-plans-title" className={h2Class}>Санхүүжилтийн төлөвлөгөө</h2>
        <p className="mt-2 text-[14px] text-muted">Таны хэрэгцээнд тохирсон уян хатан төлөвлөгөө</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-3xl border p-7 transition-[transform,border-color] duration-300 hover:-translate-y-1.5 motion-reduce:hover:translate-y-0 ${
                plan.featured ? "border-accent/40 bg-surface" : "border-line bg-surface hover:border-border-strong"
              }`}
            >
              {plan.featured && (
                <span className="absolute right-5 top-5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent">
                  Хамгийн түгээмэл
                </span>
              )}
              <h3 className="font-display text-[18px] font-bold text-text">{plan.name}</h3>
              <p className="mt-1 text-[13px] text-muted">{plan.tagline}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4">
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-[12px] text-subtle">Урьдчилгаа</dt>
                  <dd className="font-display text-[30px] font-extrabold leading-none tabular-nums text-text">{plan.down}</dd>
                </div>
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-[12px] text-subtle">Хугацаа</dt>
                  <dd className="text-[15px] font-semibold text-text">{plan.term}</dd>
                </div>
              </dl>
              <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-[14px] text-text-2">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">{check}</span>
                    {perk}
                  </li>
                ))}
              </ul>
              <Link href="/contact" className={`btn mt-7 w-full ${plan.featured ? "btn-primary" : "btn-ghost"}`}>
                Дэлгэрэнгүй <span aria-hidden>→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Process */}
      <section aria-labelledby="financing-steps-title">
        <h2 id="financing-steps-title" className={h2Class}>Санхүүжилт авах үйл явц</h2>
        <p className="mt-2 text-[14px] text-muted">Ердөө 4 алхамд</p>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="bg-bg p-7">
              <span className="font-display text-[14px] font-bold tabular-nums text-accent">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-display text-[17px] font-bold text-text">{step.title}</h3>
              <p className="mt-1 text-[14px] text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Partner Banks & Institutions */}
      <section aria-labelledby="financing-banks-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="financing-banks-title" className={h2Class}>Хамтрагч банкууд ба ББСБ</h2>
          <ArrowLink href="/contact">Бүх түншүүд</ArrowLink>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {partnerBanks.map((bank) => (
            <div key={bank.name} className="flex h-20 items-center justify-center bg-bg p-3 text-center">
              <span className="font-display text-[13px] font-bold text-text-2">{bank.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section aria-labelledby="financing-faq-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="financing-faq-title" className={h2Class}>Түгээмэл асуултууд</h2>
          <ArrowLink href="/contact">Бусад асуултууд</ArrowLink>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-${faq.id}`}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-text transition-colors hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{faq.q}</span>
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-strong text-[16px] text-muted transition-transform ${isOpen ? "rotate-45" : ""}`}
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div id={`faq-${faq.id}`} className="border-t border-line px-5 pb-5 pt-4 text-[14px] leading-7 text-muted">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
