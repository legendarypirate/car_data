"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fetchCars } from "@/lib/cars";
import { apiPath } from "@/lib/api-url";
import { formatPrice } from "@/lib/format";
import type { Car } from "@/data/cars";

/** Exactly what POST /api/inquiries receives from the site's forms. */
export type InquiryPayload = {
  name: string;
  phone: string;
  email: string;
  car: string;
  notes: string;
};

/** Shared submit for the contact page and the car page inquiry form. Throws with the API message on failure. */
export async function submitInquiry(payload: InquiryPayload) {
  const response = await fetch(apiPath("/api/inquiries"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Хүсэлт илгээж чадсангүй");
  }
  return data;
}

/** Bracket tag the admin sees at the top of notes, e.g. "[Тест драйв]". Plain messages get none. */
const INQUIRY_PREFIXES: Record<string, string> = {
  khanbank: "Хаан банкны зээл",
  testdrive: "Тест драйв",
  financing: "Санхүүжилт",
};

/** Builds the notes field exactly as the contact form always has: "[Prefix]\nmessage". */
export function inquiryNotes(type: string, message: string) {
  const prefix = INQUIRY_PREFIXES[type] || "";
  return prefix ? `[${prefix}]\n${message}` : message;
}

interface ContactSectionProps {
  defaultCar?: string;
}

const faqs = [
  {
    id: 1,
    question: "Машины захиалга хэрхэн хийх вэ?",
    answer:
      "Та манай вэбсайт болон утсаар холбогдон сонирхсон загвараа сонгож, гэрээ байгуулан захиалгаа баталгаажуулна. Бид үйлдвэрээс нийлүүлэлт хүртэлх бүх явцыг бүрэн хариуцан гүйцэтгэнэ.",
  },
  {
    id: 2,
    question: "Хүргэлт болон бүртгэлийн талаар?",
    answer:
      "Захиалсан автомашин Улаанбаатар хотод 14-21 хоногийн дотор ирэх бөгөөд гаалийн бүрдүүлэлт, техникийн хяналтын үзлэг, улсын дугаар авах үйл явцыг бид хариуцан бэлэн болгож хүлээлгэн өгнө.",
  },
  {
    id: 3,
    question: "Төлбөрийн нөхцөл ямар байдаг вэ?",
    answer:
      "Бид бэлэн төлөлт, банкны болон банк бусын бүх төрлийн автолизинг (урьдчилгаа 10-30%, хугацаа 60 сар хүртэл)-ийн хамгийн таатай нөхцөлийг санал болгож байна.",
  },
  {
    id: 4,
    question: "Засвар үйлчилгээ хаана хийдэг вэ?",
    answer:
      "Манай өөрийн албан ёсны сертификэйттэй сервис төв нь цахилгаан болон хайбрид автомашины батерей оношилгоо, програм хангамжийн шинэчлэл, кузов засварын бүрэн үйлчилгээг үзүүлдэг.",
  },
];

export function ContactSection({ defaultCar }: ContactSectionProps) {
  const searchParams = useSearchParams();
  const inquiryType = searchParams.get("type") || "";
  const isKhanBank = inquiryType === "khanbank";
  const down = searchParams.get("down");
  const term = searchParams.get("term");
  const monthly = searchParams.get("monthly");
  const price = searchParams.get("price");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedCar, setSelectedCar] = useState(defaultCar ?? searchParams.get("car") ?? "");
  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [cars, setCars] = useState<Car[]>([]);

  // FAQ Accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    fetchCars().then((list) => {
      setCars(list);
      const param = defaultCar || searchParams.get("car") || "";
      if (!param) return;
      const match = list.find((car) => car.slug === param || car.uuid === param);
      if (match) setSelectedCar(match.slug);
    });
  }, [defaultCar, searchParams]);

  const loanSummary = useMemo(() => {
    if (!isKhanBank) return "";
    const parts = ["Хаан банкны зээл судлуулах хүсэлт."];
    if (price) parts.push(`Машины үнэ: ${formatPrice(Number(price))}`);
    if (down) parts.push(`Урьдчилгаа: ${down}%`);
    if (term) parts.push(`Хугацаа: ${term} сар`);
    if (monthly) parts.push(`Сарын төлбөр (ойролцоогоор): ${formatPrice(Number(monthly))}`);
    return parts.join("\n");
  }, [isKhanBank, down, term, monthly, price]);

  // Prefill the message when the loan summary changes (adjusting state during render, not in an effect).
  const [prefilledSummary, setPrefilledSummary] = useState("");
  if (loanSummary && loanSummary !== prefilledSummary) {
    setPrefilledSummary(loanSummary);
    setMessage((current) => current || loanSummary);
  }

  const toggleFaq = (id: number) => {
    setOpenFaq((prev) => (prev === id ? null : id));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message || !agree) return;
    const chosen = cars.find((car) => car.slug === selectedCar || car.uuid === selectedCar);
    const carLabel = chosen
      ? `${chosen.brand} ${chosen.name}`
      : selectedCar === "other"
        ? "Бусад загвар"
        : selectedCar || "Тодорхойгүй";
    setSending(true);
    setError("");
    try {
      await submitInquiry({
        name,
        phone,
        email: email.trim() || "-",
        car: carLabel,
        notes: inquiryNotes(inquiryType, message),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Хүсэлт илгээж чадсангүй");
    } finally {
      setSending(false);
    }
  };

  const fieldClass =
    "h-12 w-full rounded-xl border border-border-strong bg-surface-2 px-4 text-[14px] text-text placeholder:text-subtle outline-none transition-colors focus:border-accent";
  const labelClass = "grid gap-2 text-[13px] font-medium text-text-2";
  const iconProps = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const socials = [
    { name: "Facebook", path: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />, fill: true },
    {
      name: "Instagram",
      path: (
        <>
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </>
      ),
      fill: false,
    },
    { name: "YouTube", path: <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.53l5.7 3.25-5.7 3.24z" />, fill: true },
    { name: "TikTok", path: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.7V16a7 7 0 1 1-7-7c.7 0 1.4.1 2 .3V12z" />, fill: true },
    { name: "WeChat", path: <path d="M8.5 4C4.9 4 2 6.5 2 9.5c0 1.7.9 3.2 2.3 4.2l-.6 2.3 2.5-1.3c.7.2 1.5.3 2.3.3.3 0 .7 0 1-.1-.3-.6-.5-1.3-.5-2.1 0-3 2.7-5.4 6-5.4.3 0 .5 0 .8.1C15 5.7 12 4 8.5 4zm6.5 6.4c-3 0-5.5 2.1-5.5 4.8 0 2.6 2.5 4.8 5.5 4.8.7 0 1.3-.1 1.9-.3l2.1 1.1-.5-1.9c1.2-.9 2-2.2 2-3.7 0-2.7-2.5-4.8-5.5-4.8z" />, fill: true },
  ];
  const cards = [
    {
      label: "Утас",
      icon: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
      body: (
        <>
          <a href="tel:+97677778688" className="block hover:text-accent">+976 7777 8688</a>
          <a href="tel:+97688882020" className="block hover:text-accent">+976 8888 2020</a>
        </>
      ),
    },
    {
      label: "И-мэйл",
      icon: (
        <>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </>
      ),
      body: <a href="mailto:info@ndaauto.mn" className="block break-all hover:text-accent">info@ndaauto.mn</a>,
    },
    {
      label: "Хаяг",
      icon: (
        <>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </>
      ),
      body: (
        <p className="leading-snug">
          Улаанбаатар хот, Хан-Уул дүүрэг
          <br />
          Яармагийн авто худалдааны төв (Showroom)
        </p>
      ),
    },
    {
      label: "Ажлын цаг",
      icon: (
        <>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </>
      ),
      body: <p>Даваа – Ням: 09:00 - 19:00</p>,
    },
  ];

  return (
    <div className="w-full space-y-16 lg:space-y-20">
      {/* Contact cards */}
      <section aria-label="Холбоо барих мэдээлэл" className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-surface p-6 md:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent">
              <svg {...iconProps}>{card.icon}</svg>
            </span>
            <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.18em] text-subtle">{card.label}</p>
            <div className="mt-2 text-[15px] font-semibold text-text">{card.body}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inquiry form */}
        <section className="rounded-3xl border border-line bg-surface-2 p-6 md:p-10 lg:col-span-7" aria-labelledby="contact-form-title">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{isKhanBank ? "Хаан банк" : "Зурвас"}</p>
          <h2 id="contact-form-title" className="mt-3 font-display text-[26px] font-bold leading-tight text-text md:text-[32px]">
            {isKhanBank ? "Хаан банкны зээл судлуулах" : "Бидэнд зурвас илгээх"}
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted">
            {isKhanBank
              ? "Мэдээллээ үлдээвэл NDA AUTO Хаан банкаар зээлийн боломжийг тань судалж, хариу мэдэгдэнэ."
              : "Доорх маягтыг бөглөж, бид тантай хамгийн түргэн хугацаанд холбогдох болно."}
          </p>

          {submitted ? (
            <div className="mt-8 rounded-2xl border border-accent/30 bg-accent/5 px-6 py-8" role="status">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-bg" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <h3 className="mt-5 font-display text-[20px] font-bold text-text">
                {isKhanBank ? "Зээлийн хүсэлт илгээгдлээ!" : "Таны зурвас амжилттай илгээгдлээ!"}
              </h3>
              <p className="mt-2 text-[14px] leading-6 text-muted">
                {isKhanBank
                  ? "Манай зөвлөх тантай холбогдож, Хаан банкны зээлийн материалыг бүрдүүлнэ."
                  : "Манай зөвлөх тантай тун удахгүй утсаар эсвэл и-мэйлээр холбогдох болно."}
              </p>
              <button type="button" onClick={() => setSubmitted(false)} className="btn btn-ghost mt-6">
                Дахин илгээх
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 grid gap-4" aria-busy={sending}>
              <label className={labelClass}>
                <span>Нэр *</span>
                <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>Утасны дугаар *</span>
                  <input type="tel" required autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} />
                </label>
                <label className={labelClass}>
                  <span>И-мэйл</span>
                  <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
                </label>
              </div>
              <label className={labelClass}>
                <span>Сонирхож буй машин</span>
                <span className="relative">
                  <select value={selectedCar} onChange={(e) => setSelectedCar(e.target.value)} className={`${fieldClass} cursor-pointer appearance-none pr-10`}>
                    <option value="">Сонгоогүй</option>
                    {cars.map((car) => (
                      <option key={car.slug} value={car.slug}>
                        {car.brand} {car.name}
                      </option>
                    ))}
                    <option value="other">Бусад загвар захиалах</option>
                  </select>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-subtle">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </label>
              <label className={labelClass}>
                <span>Зурвас *</span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-border-strong bg-surface-2 px-4 py-3 text-[14px] text-text placeholder:text-subtle outline-none transition-colors focus:border-accent"
                />
              </label>
              <label className="flex cursor-pointer select-none items-center gap-3 text-[13px] text-muted">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-4 w-4 rounded border-border-strong accent-accent" />
                <span>Би хувийн мэдээллийг боловсруулахыг зөвшөөрч байна.</span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-3 text-[14px] text-[#ffb3b5]">
                  {error}
                </p>
              )}

              <button type="submit" disabled={sending || !agree} className="btn btn-primary mt-1 disabled:opacity-60">
                {sending && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-bg/30 border-t-bg" />}
                {sending ? "Илгээж байна..." : isKhanBank ? "Зээл судлуулах" : "Илгээх"}
                {!sending && <span aria-hidden>→</span>}
              </button>
            </form>
          )}
        </section>

        {/* Map + showroom */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
            <div className="relative h-[260px] w-full">
              <svg viewBox="0 0 400 240" className="h-full w-full" preserveAspectRatio="none" role="img" aria-label="Шоурумын байршлын бүдүүвч зураг">
                <rect width="400" height="240" fill="#131518" />
                <path d="M10 20 Q 80 10 100 60 Q 60 100 10 80 Z" fill="#17231f" />
                <text x="25" y="55" fontSize="9" fill="#8a8580" fontWeight="600">River Garden</text>
                <path d="M-20 140 C 80 120, 200 180, 420 150 L 420 190 C 200 220, 80 160, -20 180 Z" fill="#14323a" />
                <text x="70" y="160" fontSize="9" fill="#5fd4c4" fontWeight="600">Туул гол</text>
                <path d="M160 0 L 160 240" stroke="#2a2e35" strokeWidth="12" fill="none" />
                <path d="M160 0 L 160 240" stroke="#3a3f47" strokeWidth="6" fill="none" />
                <path d="M0 80 Q 200 70 400 90" stroke="#2a2e35" strokeWidth="10" fill="none" />
                <path d="M0 80 Q 200 70 400 90" stroke="#3a3f47" strokeWidth="5" fill="none" />
                <path d="M260 80 L 260 240" stroke="#1f2226" strokeWidth="6" fill="none" />
                <path d="M0 200 L 400 200" stroke="#1f2226" strokeWidth="6" fill="none" />
                <text x="210" y="110" fontSize="9" fill="#8a8580">Наадам Center</text>
                <text x="215" y="180" fontSize="8" fill="#8a8580">Яармагийн гүүр</text>
              </svg>
              <div className="absolute left-4 right-4 top-4 max-w-[240px] rounded-2xl border border-line bg-bg/85 p-4 backdrop-blur-md">
                <p className="text-[13px] font-bold text-text">NDA AUTO Showroom</p>
                <p className="mt-1 text-[12px] leading-snug text-muted">Улаанбаатар хот, Хан-Уул дүүрэг Яармагийн авто худалдааны төв</p>
                <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-8 items-center gap-1 text-[12px] font-semibold text-accent hover:underline">
                  Газрын зураг дээр харах <span aria-hidden>→</span>
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-6 md:p-7">
            <h3 className="font-display text-[18px] font-bold text-text">Манай шоурумд зочлоорой</h3>
            <p className="mt-2 text-[14px] leading-6 text-muted">Шинэ үеийн автомашинуудыг өөрийн нүдээр үзэж, туршиж мэдрээрэй.</p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Чиглэл авах <span aria-hidden>→</span>
              </a>
              <div className="flex flex-wrap gap-2">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href="#"
                    aria-label={social.name}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-border-strong text-text-2 transition-colors hover:border-text hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill={social.fill ? "currentColor" : "none"} stroke={social.fill ? "none" : "currentColor"} strokeWidth="2" aria-hidden>
                      {social.path}
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <section aria-labelledby="contact-faq-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="contact-faq-title" className="font-display text-[26px] font-bold leading-tight text-text md:text-[32px]">
            Түгээмэл асуултууд
          </h2>
          {/* TODO: there is no FAQ page yet; this still points to /about as before. */}
          <Link href="/about" className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-text-2 transition-colors hover:text-text">
            Бүгдийг харах
            <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">→</span>
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`contact-faq-${faq.id}`}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-text transition-colors hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{faq.question}</span>
                  <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-strong text-[16px] text-muted transition-transform ${isOpen ? "rotate-45" : ""}`}>
                    +
                  </span>
                </button>
                {isOpen && (
                  <div id={`contact-faq-${faq.id}`} className="border-t border-line px-5 pb-5 pt-4 text-[14px] leading-7 text-muted">
                    {faq.answer}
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
