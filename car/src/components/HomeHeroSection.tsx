import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/data/cars";
import { carHref } from "@/lib/cars";
import type { PublicStats } from "@/lib/stats";

type HeroProps = {
  title: string;
  subtitle: string;
  image: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  stats: PublicStats | null;
  spotlight?: Car | null;
};

function titleLines(title: string) {
  return title.split("\n").filter(Boolean);
}

export function HomeHeroSection({
  title,
  subtitle,
  image,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  stats,
  spotlight,
}: HeroProps) {
  const photo = spotlight?.image || image || "/hero-bg.jpg";
  const isRemote = photo.startsWith("http");

  return (
    <section className="relative overflow-hidden border-b border-line bg-[#f8fafc]">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-[#0b1220]/5 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto max-w-[1280px] px-6 py-10 pb-14 md:py-12 md:pb-16 lg:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold tracking-[0.22em] text-amber-600 uppercase">
              AUTOBRIDGE · Pickles дуудлага
            </p>
            <h1 className="mt-3 text-[32px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[40px] lg:text-[44px]">
              {titleLines(title).map((line, i) => (
                <span key={line} className={i === 1 ? "block text-[#0b1220]/85" : "block"}>
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-mute whitespace-pre-line">{subtitle}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={primaryHref || "/inventory"}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#0b1220] px-6 text-[14px] font-semibold text-white shadow-lg shadow-[#0b1220]/15 transition hover:bg-[#1e293b]"
              >
                {primaryLabel || "Дуудлага үзэх"}
              </Link>
              {secondaryLabel && (
                <Link
                  href={secondaryHref || "/about"}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-white px-5 text-[14px] font-semibold text-ink transition hover:border-amber-300 hover:text-[#0b1220]"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>

            {stats && (
              <dl className="mt-8 grid grid-cols-3 gap-3 sm:max-w-md">
                {[
                  { label: "Дуудлага", value: stats.auction },
                  { label: "Брэнд", value: stats.brandCount },
                  { label: "Pickles", value: stats.pickles },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-line bg-white px-3 py-2.5 text-center shadow-sm"
                  >
                    <dd className="text-xl font-extrabold tabular-nums text-[#0b1220]">
                      {item.value.toLocaleString("en-US")}
                    </dd>
                    <dt className="mt-0.5 text-[10px] font-semibold tracking-wide text-mute uppercase">
                      {item.label}
                    </dt>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none lg:justify-self-end">
            <div className="relative aspect-[16/11] w-full max-h-[300px] overflow-hidden rounded-2xl bg-[#e2e8f0] shadow-[0_20px_50px_rgba(15,23,42,0.12)] ring-1 ring-black/5 sm:max-h-[320px] lg:max-h-[340px]">
              {isRemote ? (
                <img
                  src={photo}
                  alt=""
                  className="size-full object-cover"
                  loading="eager"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Image
                  src={photo}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 480px, 90vw"
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/55 via-transparent to-transparent" />
              <p className="absolute bottom-3 left-4 text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                Австралийн дуудлага
              </p>
            </div>

            {spotlight && (
              <Link
                href={carHref(spotlight)}
                className="absolute -bottom-4 left-4 right-4 flex items-center gap-3 rounded-xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur-sm transition hover:border-amber-200 sm:left-6 sm:right-6"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-canvas">
                  {spotlight.image?.startsWith("http") ? (
                    <img
                      src={spotlight.image}
                      alt=""
                      className="size-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Image
                      src={spotlight.image || "/hero-bg.jpg"}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink">{spotlight.name}</p>
                  <p className="text-[11px] text-mute">Сүүлийн онцлох · дэлгэрэнгүй үзэх</p>
                </div>
                <span className="shrink-0 text-lg text-amber-600" aria-hidden>
                  →
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}