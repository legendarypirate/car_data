import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { ContactSection } from "@/components/ContactSection";
import { FinancingSection } from "@/components/FinancingSection";
import { BrandsGrid } from "@/components/BrandsGrid";
import { InventoryBrowser } from "@/components/InventoryBrowser";
import { SectionIcon } from "@/components/SectionIcon";
import { HomeVehicleSearch } from "@/components/HomeVehicleSearch";
import { getBrands, type Brand } from "@/lib/brands";
import { getLiveCars } from "@/lib/cars";
import type { CmsSection } from "@/lib/cms";
import type { Car } from "@/data/cars";

export async function CmsSections({
  sections,
  defaultCar,
}: {
  sections: CmsSection[];
  defaultCar?: string;
}) {
  const visible = sections.filter((s) => s.visible !== false);
  const hasFeaturedCars = visible.some((s) => s.type === "featuredCars");
  const hasBrandRow = visible.some(
    (s) => s.type === "brandRow" || s.type === "brandCards" || s.type === "vehicleSearch",
  );
  const brandQuery = { source: "pickles", status: "auction" };
  const carQuery = { status: "auction", source: "pickles" };
  const [brands, liveCars] = await Promise.all([
    hasBrandRow ? getBrands(brandQuery) : Promise.resolve([]),
    hasFeaturedCars ? getLiveCars({ limit: 8, ...carQuery }) : Promise.resolve([]),
  ]);
  const orderedSections = (() => {
    const list = sections.filter(
      (section) => section.visible !== false && section.type !== "hero",
    );
    const search = list.filter((s) => s.type === "vehicleSearch");
    const rest = list.filter((s) => s.type !== "vehicleSearch");
    return search.length ? [...search, ...rest] : list;
  })();

  return (
    <main>
      {orderedSections.map((section) => (
          <Section
            key={section.id}
            section={section}
            defaultCar={defaultCar}
            brands={brands}
            liveCars={liveCars}
          />
        ))}
    </main>
  );
}

function text(section: CmsSection, key: string) {
  return String(section[key] ?? "");
}

function lines(value: string) {
  return value.split("\n").filter(Boolean);
}

function Section({
  section,
  defaultCar,
  brands,
  liveCars,
}: {
  section: CmsSection;
  defaultCar?: string;
  brands: Brand[];
  liveCars: Car[];
}) {
  if (section.type === "hero") {
    return null;
  }

  if (section.type === "features") {
    const items = (section.items as { icon?: string; title: string; desc: string }[]) || [];
    return (
      <section className="bg-[#f7f5ef]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-3xl border border-[#e8e3d9] bg-white p-5 shadow-[0_2px_10px_rgba(20,26,21,0.03)] transition hover:border-[#0b3b24]/30"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b3b24] text-white">
                  <SectionIcon name={item.icon} className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#141a15]">{item.title}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#6b6f68]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "featuredCars") {
    const featured = liveCars.filter((car) => car.featured).slice(0, 4);
    const list = featured.length ? featured : liveCars.slice(0, 8);
    if (!list.length) return null;
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-6 py-12 md:py-14">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-amber-600 uppercase">
                {text(section, "eyebrow")}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
                {text(section, "title")}
              </h2>
            </div>
            <Link
              href={text(section, "ctaHref") || "/inventory"}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0b1220] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1e293b]"
            >
              {text(section, "ctaLabel")}
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((car) => (
              <CarCard key={car.uuid || car.slug} car={car} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "brandRow") {
    return null;
  }

  if (section.type === "vehicleSearch") {
    return (
      <Suspense fallback={<p className="px-6 py-12 text-sm text-mute">Хайлт ачаалж байна...</p>}>
        <HomeVehicleSearch brands={brands} />
      </Suspense>
    );
  }

  if (section.type === "splitCta") {
    const cards = (section.cards as { title: string; desc: string }[]) || [];
    return (
      <section className="bg-[#f7f5ef] pb-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="relative min-h-[260px] overflow-hidden rounded-3xl border border-[#e8e3d9] md:min-h-[300px]">
              <Image
                src={text(section, "leftImage") || "/cta-scenic.jpg"}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141a15]/85 via-[#141a15]/30 to-transparent" />
              <div className="absolute bottom-0 p-6 text-white md:p-8">
                <h3 className="text-xl font-extrabold whitespace-pre-line md:text-2xl">{text(section, "leftTitle")}</h3>
                <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-white/75 whitespace-pre-line">
                  {text(section, "leftText")}
                </p>
                <Link
                  href={text(section, "leftHref") || "/about"}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-white px-5 text-[13px] font-bold text-[#141a15] transition hover:bg-[#faf8f3]"
                >
                  {text(section, "leftLabel")}
                </Link>
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-3xl bg-[#0b3b24] p-6 text-white md:p-8">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#d9e5dc] uppercase">
                  {text(section, "rightEyebrow")}
                </p>
                <h3 className="mt-3 text-xl font-extrabold whitespace-pre-line md:text-2xl">{text(section, "rightTitle")}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-white/75">{text(section, "rightText")}</p>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {cards.map((card) => (
                  <div key={card.title} className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center">
                    <p className="text-[12px] font-bold text-white">{card.title}</p>
                    <p className="mt-1 text-[11px] text-white/65">{card.desc}</p>
                  </div>
                ))}
              </div>
              <Link
                href={text(section, "rightHref") || "/contact"}
                className="mt-6 inline-flex h-10 items-center self-start rounded-full bg-white px-5 text-[13px] font-bold text-[#0b3b24] transition hover:bg-[#f7f5ef]"
              >
                {text(section, "rightLabel")} →
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "pageHero") {
    return (
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-10 md:py-12">
          <h1 className="text-[28px] font-extrabold tracking-tight text-ink sm:text-[34px] md:text-[38px]">
            {text(section, "title")}
          </h1>
          {text(section, "subtitle") && (
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-mute">
              {text(section, "subtitle")}
            </p>
          )}
          {text(section, "description") && (
            <p className="mt-3 max-w-2xl text-[14px] leading-7 text-mute/90">
              {text(section, "description")}
            </p>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "stats") {
    const items = (section.items as { value: string; label: string; icon?: string }[]) || [];
    if (text(section, "variant") === "dark") {
      return (
        <section className="bg-[#0c121d] text-white">
          <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-8 px-6 py-10 lg:grid-cols-4 lg:py-12">
            {items.map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 text-white">
                  <SectionIcon name={item.icon} className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight md:text-3xl">{item.value}</p>
                  <p className="mt-1 text-[13px] text-white/55">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }
    return (
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-4 px-6 py-12 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="rounded-2xl bg-canvas p-6 text-center">
              <p className="text-3xl font-extrabold text-ink">{item.value}</p>
              <p className="mt-2 text-sm text-mute">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "storySplit") {
    return (
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div className="relative min-h-[320px] overflow-hidden rounded-2xl md:min-h-[440px]">
            <Image
              src={text(section, "image") || "/cta-scenic.jpg"}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            {text(section, "overlay") && (
              <p className="absolute bottom-6 left-6 text-[22px] font-extrabold leading-[1.15] tracking-[0.08em] text-white uppercase whitespace-pre-line md:text-[28px]">
                {text(section, "overlay")}
              </p>
            )}
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-mute uppercase">
              {text(section, "eyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              {text(section, "title")}
            </h2>
            <p className="mt-5 max-w-lg text-[15px] leading-8 text-mute">{text(section, "body")}</p>
            {text(section, "ctaLabel") && (
              <Link
                href={text(section, "ctaHref") || "#values"}
                className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-ink hover:text-brand"
              >
                {text(section, "ctaLabel")}
                <span aria-hidden>→</span>
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "valueGrid") {
    const items = (section.items as { icon?: string; title: string; desc: string }[]) || [];
    return (
      <section id="values" className="bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-8 pb-20">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-mute uppercase">
            {text(section, "eyebrow")}
          </p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <div key={item.title}>
                <div className="mb-4 text-ink">
                  <SectionIcon name={item.icon} className="h-7 w-7" />
                </div>
                <h3 className="text-[17px] font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-mute">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "timeline") {
    const items = (section.items as { year: string; text: string }[]) || [];
    return (
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-16">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-mute uppercase">
            {text(section, "eyebrow")}
          </p>
          <div className="relative mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="pointer-events-none absolute top-[9px] right-8 left-8 hidden h-px bg-line lg:block" />
            {items.map((item) => (
              <div key={item.year} className="relative">
                <div className="mb-5 hidden h-[18px] items-center lg:flex">
                  <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-ink" />
                </div>
                <p className="text-2xl font-extrabold tracking-tight text-ink">{item.year}</p>
                <p className="mt-3 text-[13px] leading-6 text-mute">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "team") {
    const photos = (section.photos as { src: string; alt?: string }[]) || [];
    return (
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-mute uppercase">
              {text(section, "eyebrow")}
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink md:text-5xl md:leading-[1.15]">
              {text(section, "title")}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-8 text-mute">{text(section, "body")}</p>
            <Link
              href={text(section, "ctaHref") || "/contact"}
              className="mt-8 inline-flex h-12 items-center rounded-xl bg-[#0c121d] px-6 text-[14px] font-semibold text-white transition hover:bg-black"
            >
              {text(section, "ctaLabel") || "Холбоо барих"}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-1 row-span-2 min-h-[280px] overflow-hidden rounded-2xl md:min-h-[420px]">
              <Image
                src={photos[0]?.src || "/hero-bg.jpg"}
                alt={photos[0]?.alt || ""}
                fill
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative min-h-[136px] overflow-hidden rounded-2xl md:min-h-[204px]">
              <Image
                src={photos[1]?.src || "/car-toyota-bz3x.jpg"}
                alt={photos[1]?.alt || ""}
                fill
                sizes="(min-width: 1024px) 20vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative min-h-[136px] overflow-hidden rounded-2xl md:min-h-[204px]">
              <Image
                src={photos[2]?.src || "/car-byd-sealion7.jpg"}
                alt={photos[2]?.alt || ""}
                fill
                sizes="(min-width: 1024px) 20vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "richText") {
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-[800px] px-6 py-16">
          <h2 className="text-3xl font-bold text-ink">{text(section, "heading")}</h2>
          <p className="mt-5 text-[15px] leading-8 text-mute whitespace-pre-line">{text(section, "body")}</p>
        </div>
      </section>
    );
  }

  if (section.type === "featureGrid") {
    const items = (section.items as { title: string; desc: string }[]) || [];
    return (
      <section className="bg-canvas">
        <div className="mx-auto grid max-w-[1400px] gap-4 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.title} className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-2 text-sm text-mute">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "brandCards") {
    if (!brands.length) return null;
    return (
      <section className="bg-[#f8fafc]">
        <div className="mx-auto max-w-[1400px] px-6 py-10">
          <BrandsGrid
            brands={brands}
            title={text(section, "title") || "Дуудлагын брэндүүд"}
            subtitle={text(section, "subtitle")}
          />
        </div>
      </section>
    );
  }

  if (section.type === "widget") {
    const widget = text(section, "widget");
    if (widget === "inventory") {
      return (
        <section className="mx-auto w-full max-w-[1400px] px-6 py-8 bg-[#f8fafc]">
          <Suspense fallback={<div className="py-20 text-center text-sm text-mute">Уншиж байна...</div>}>
            <InventoryBrowser />
          </Suspense>
        </section>
      );
    }
    if (widget === "contact") {
      return (
        <section className="mx-auto w-full max-w-[1400px] px-6 py-10 bg-[#f8fafc]">
          <Suspense fallback={<div className="py-20 text-center text-sm text-mute">Уншиж байна...</div>}>
            <ContactSection defaultCar={defaultCar} />
          </Suspense>
        </section>
      );
    }
    if (widget === "financing") {
      return (
        <section className="bg-[#f8fafc]">
          <div className="mx-auto w-full max-w-[1400px] px-6 py-12">
            <FinancingSection />
          </div>
        </section>
      );
    }
  }

  return null;
}
