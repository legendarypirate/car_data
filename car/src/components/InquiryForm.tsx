"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { fetchCars } from "@/lib/cars";
import type { Car } from "@/data/cars";
import { apiPath } from "@/lib/api-url";
import { isPlaceholderUserEmail } from "@/lib/brand";
import { authHeaders } from "@/lib/auth";

const field =
  "h-11 rounded-lg border border-line bg-white px-3 text-sm outline-none ring-brand/25 focus:border-brand focus:ring-2";

export function InquiryForm({ defaultCar }: { defaultCar?: string }) {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [cars, setCars] = useState<Car[]>([]);

  useEffect(() => {
    fetchCars().then(setCars);
  }, []);

  const options = useMemo(
    () =>
      cars.map((car) => {
        const id = String(car.uuid || car.slug || car.id || car.name);
        return { id, label: optionLabel(car), car };
      }),
    [cars],
  );

  function optionLabel(car: Car) {
    return car.externalId
      ? `${car.brand} ${car.name} (${car.year} · #${car.externalId})`
      : `${car.brand} ${car.name} (${car.year})`;
  }

  const defaultOption = cars.find(
    (car) =>
      car.uuid === defaultCar ||
      car.slug === defaultCar ||
      String(car.id) === defaultCar,
  );
  const defaultSelectValue = defaultOption
    ? optionLabel(defaultOption)
    : options[0]?.label || "";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSending(true);
    const form = event.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const carLabel = String(fd.get("car") || "").trim();
    const notes = String(fd.get("notes") || "").trim();
    const match = options.find((o) => o.label === carLabel);

    try {
      const response = await fetch(apiPath("/api/inquiries"), {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          name,
          email: email || "-",
          phone: user?.phone?.replace(/\D/g, "").slice(-8) || phone,
          car: carLabel,
          notes,
          carUuid: match?.car.uuid,
          carSlug: match?.car.slug,
          carId: typeof match?.car.id === "number" ? match.car.id : undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof data === "object" && data && "message" in data
            ? String((data as { message?: string }).message)
            : "Илгээж чадсангүй",
        );
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Илгээж чадсангүй");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-brand/20 bg-brand/5 px-5 py-6">
        <p className="text-lg font-semibold">Хүсэлт хүлээн авлаа</p>
        <p className="mt-2 text-sm leading-7 text-mute">
          AusCars-ийн зөвлөх тантай холбогдож, машины бэлэн байдал,
          үнийн мэдээлэл, үзлэгийн цагийг мэдэгдэх болно.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <label className="grid gap-1.5 text-[13px]">
        <span className="text-mute">Нэр</span>
        <input
          required
          name="name"
          defaultValue={user?.name}
          className={field}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[13px]">
          <span className="text-mute">Имэйл</span>
          <input
            required={!user}
            type="email"
            name="email"
            defaultValue={
              user?.email && !isPlaceholderUserEmail(user.email)
                ? user.email
                : undefined
            }
            className={field}
          />
        </label>
        <label className="grid gap-1.5 text-[13px]">
          <span className="text-mute">Утас</span>
          <input
            required
            type="tel"
            name="phone"
            defaultValue={user?.phone}
            className={field}
          />
        </label>
      </div>
      <label className="grid gap-1.5 text-[13px]">
        <span className="text-mute">Машин</span>
        <select name="car" defaultValue={defaultSelectValue} className={field}>
          {options.length === 0 && <option value="">Машин алга</option>}
          {options.map((option) => (
            <option key={option.id} value={option.label}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-[13px]">
        <span className="text-mute">Тэмдэглэл</span>
        <textarea
          name="notes"
          rows={3}
          placeholder="Өнгө, санхүүжилт, солилцоо, хүргэлт"
          className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none ring-brand/25 focus:border-brand focus:ring-2"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="mt-1 h-11 rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {sending ? "Илгээж байна…" : "Захиалга илгээх"}
      </button>
    </form>
  );
}