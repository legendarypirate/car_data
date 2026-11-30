"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { fetchCars } from "@/lib/cars";
import type { Car } from "@/data/cars";

const field =
  "h-12 w-full rounded-xl border border-border-strong bg-surface-2 px-4 text-[14px] text-text placeholder:text-subtle outline-none transition-colors focus:border-accent aria-[invalid=true]:border-[#e5484d]";

type Errors = Partial<Record<"name" | "email" | "phone", string>>;
type Status = "idle" | "submitting" | "success";

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const phone = String(data.get("phone") || "").replace(/[^\d]/g, "");
  if (!name) errors.name = "Нэрээ оруулна уу.";
  if (!email) errors.email = "Имэйлээ оруулна уу.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Имэйл хаяг буруу байна.";
  if (!phone) errors.phone = "Утасны дугаараа оруулна уу.";
  else if (phone.length < 8) errors.phone = "Утасны дугаар 8-аас доошгүй оронтой байна.";
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className="text-[12px] font-medium text-[#ff8a8d]">
      {message}
    </span>
  );
}

export function InquiryForm({ defaultCar }: { defaultCar?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [cars, setCars] = useState<Car[]>([]);

  useEffect(() => {
    fetchCars().then(setCars);
  }, []);

  const options = useMemo(
    () => cars.map((car) => `${car.brand} ${car.name}`),
    [cars],
  );
  const defaultValue = cars.find((car) => car.uuid === defaultCar || car.slug === defaultCar);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(new FormData(event.currentTarget));
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    // Same behaviour as before the redesign: the request is confirmed locally (no endpoint is called).
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-accent/30 bg-accent/5 px-6 py-8" role="status">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-bg" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <p className="mt-5 font-display text-[20px] font-bold text-text">Хүсэлт хүлээн авлаа</p>
        <p className="mt-2 text-[14px] leading-7 text-muted">
          NDA AUTO-ийн зөвлөх тантай холбогдож, машины бэлэн байдал,
          үнийн мэдээлэл, үзлэгийн цагийг мэдэгдэх болно.
        </p>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4" aria-busy={submitting}>
      <label className="grid gap-2 text-[13px] font-medium text-text-2">
        <span>Нэр</span>
        <input
          name="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "inquiry-name-error" : undefined}
          className={field}
        />
        <FieldError id="inquiry-name-error" message={errors.name} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-[13px] font-medium text-text-2">
          <span>Имэйл</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "inquiry-email-error" : undefined}
            className={field}
          />
          <FieldError id="inquiry-email-error" message={errors.email} />
        </label>
        <label className="grid gap-2 text-[13px] font-medium text-text-2">
          <span>Утас</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "inquiry-phone-error" : undefined}
            className={field}
          />
          <FieldError id="inquiry-phone-error" message={errors.phone} />
        </label>
      </div>
      <label className="grid gap-2 text-[13px] font-medium text-text-2">
        <span>Машин</span>
        <select
          key={defaultValue ? "ready" : "loading"}
          name="car"
          defaultValue={
            defaultValue
              ? `${defaultValue.brand} ${defaultValue.name}`
              : options[0] || ""
          }
          className={`${field} cursor-pointer`}
        >
          {options.length === 0 && <option value="">Машин алга</option>}
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-[13px] font-medium text-text-2">
        <span>Тэмдэглэл</span>
        <textarea
          name="notes"
          rows={4}
          placeholder="Өнгө, санхүүжилт, солилцоо, хүргэлт"
          className="w-full rounded-xl border border-border-strong bg-surface-2 px-4 py-3 text-[14px] text-text placeholder:text-subtle outline-none transition-colors focus:border-accent"
        />
      </label>
      <button type="submit" disabled={submitting} className="btn btn-primary mt-1 disabled:opacity-60">
        {submitting && (
          <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-bg/30 border-t-bg" />
        )}
        {submitting ? "Илгээж байна..." : "Захиалга илгээх"}
      </button>
    </form>
  );
}
