import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CarCard, carRangeKm } from "@/components/CarCard";
import { ContactSection } from "@/components/ContactSection";
import { FinancingSection } from "@/components/FinancingSection";
import { HeroCarousel, type HeroSlide, type HeroStat } from "@/components/HeroCarousel";
import { InventoryBrowser } from "@/components/InventoryBrowser";
import { Reveal } from "@/components/Reveal";
import { SectionIcon } from "@/components/SectionIcon";
import { getBrands, type Brand } from "@/lib/brands";
import { carHref, getLiveCars } from "@/lib/cars";
import type { CmsSection } from "@/lib/cms";
import type { Car } from "@/data/cars";

const container = "mx-auto w-full max-w-[1240px] px-6";
const spacing = "py-16 lg:py-28";
const eyebrowClass = "text-[12px] font-semibold uppercase tracking-[0.22em] text-accent";
const h2Class = "mt-3 font-display text-[32px] font-bold leading-[1.1] text-text md:text-[44px]";
const defaultIcons = ["shield", "car", "leaf", "handshake"];
const selfRevealing = new Set(["hero", "pageHero", "brandCards", "widget"]);

export async function CmsSections({
  sections,
  defaultCar,
}: {
  sections: CmsSection[];
  defaultCar?: string;
}) {
  const [brands, liveCars] = await Promise.all([getBrands(), getLiveCars()]);
  return (
    <main>
      {sections
        .filter((section) => section.visible !== false)
        .map((section) => {
          const content = (
            <Section section={section} defaultCar={defaultCar} brands={brands} liveCars={liveCars} />
          );
          // Heroes render immediately; brand panels and widgets reveal per item; the rest per section.
          return selfRevealing.has(section.type) ? (
            <div key={section.id}>{content}</div>
          ) : (
            <Reveal key={section.id}>{content}</Reveal>
          );
        })}
    </main>
  );
}

function text(section: CmsSection, key: string) {
  return String(section[key] ?? "");
}

function carTypeLabel(car: Car) {
  if (car.bodyLabel) return car.bodyLabel;
  const fuel = car.fuelType === "EV" ? "Цэвэр цахилгаан" : car.fuelType === "HEV" ? "Хайбрид" : "";
  return [fuel, car.type].filter(Boolean).join(" ");
}

function carStats(car: Car): HeroStat[] {
  const stats: HeroStat[] = [];
  if (carRangeKm(car) > 0) stats.push({ value: carRangeKm(car), suffix: "км", label: "Нэг цэнэглэлтээр" });
  if (car.powerKw > 0) stats.push({ value: car.powerKw, suffix: "кВт", label: "Хүчин чадал" });
  if (car.fuelType === "EV") stats.push({ value: 100, suffix: "%", label: "Цахилгаан" });
  return stats;
}

function heroSlides(section: CmsSection, liveCars: Car[]): HeroSlide[] {
  const title = text(section, "title");
  const allHref = text(section, "primaryHref") || "/inventory";
  const allLabel = text(section, "primaryLabel").trim() || "Бүх машинууд";
  const withImage = liveCars.filter((car) => car.image);
  const featured = withImage.filter((car) => car.featured);
  const cars = (featured.length ? featured : withImage).slice(0, 5);

  if (cars.length > 1) {
    return cars.map((car) => ({
      id: car.uuid || car.slug,
      image: car.image,
      imageAlt: `${car.name.trim()} — гадна төрх`,
      eyebrow: text(section, "badgeEyebrow") || car.brand,
      title,
      carName: car.name,
      carType: carTypeLabel(car),
      stats: carStats(car),
      detailHref: carHref(car),
      detailLabel: "Дэлгэрэнгүй",
      allHref,
      allLabel,
    }));
  }

  // Single slide from the CMS hero itself (no controls).
  const badgeName = text(section, "badgeName");
  const match = badgeName
    ? liveCars.find((car) => car.name.toLowerCase().includes(badgeName.toLowerCase()))
    : cars[0];
  return [
    {
      id: section.id,
      image: text(section, "image") || match?.image || "/hero-bg.jpg",
      eyebrow: text(section, "badgeEyebrow") || match?.brand || "",
      title,
      subtitle: text(section, "subtitle"),
      carName: badgeName ? [text(section, "badgeBrand"), badgeName].filter(Boolean).join(" ") : match?.name,
      carType: match ? carTypeLabel(match) : text(section, "badgeLine"),
      stats: match ? carStats(match) : [],
      // The CMS secondary CTA is "Машин үзэхээр холбогдох" (contact to view a car), so it falls back to /contact.
      detailHref: match ? carHref(match) : text(section, "secondaryHref") || "/contact",
      detailLabel: match ? "Дэлгэрэнгүй" : text(section, "secondaryLabel").trim() || "Дэлгэрэнгүй",
      allHref,
      allLabel,
    },
  ];
}

function SectionHeading({ eyebrow, title, className = "" }: { eyebrow?: string; title?: string; className?: string }) {
  if (!eyebrow && !title) return null;
  return (
    <div className={className}>
      {eyebrow && <p className={eyebrowClass}>{eyebrow}</p>}
      {title && <h2 className={h2Class}>{title}</h2>}
    </div>
  );
}

function FeatureCells({
  items,
  numbered = false,
}: {
  items: { icon?: string; title: string; desc: string }[];
  numbered?: boolean;
}) {
  if (!items.length) return null;
  const cols = items.length === 5 ? "lg:grid-cols-5" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <div className={`grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 ${cols}`}>
      {items.map((item, index) => (
        <div key={item.title} className="bg-bg p-7 md:p-8">
          {numbered ? (
            <div className="flex items-center justify-between">
              <span className="font-display text-[32px] font-extrabold leading-none tabular-nums text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <SectionIcon name={item.icon || defaultIcons[index % defaultIcons.length]} className="h-5 w-5 text-subtle" />
            </div>
          ) : (
            <SectionIcon name={item.icon || defaultIcons[index % defaultIcons.length]} className="h-6 w-6 text-accent" />
          )}
          <h3 className="mt-6 font-display text-[17px] font-bold text-text">{item.title}</h3>
          <p className="mt-2 text-[14px] leading-6 text-muted">{item.desc}</p>
        </div>
      ))}
    </div>
  );
}

function ArrowLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-2 rounded-full text-[14px] font-semibold text-text-2 transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {label}
      <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">→</span>
    </Link>
  );
}

function BrandTile({ brand, models, image }: { brand: Brand; models: string[]; image?: string }) {
  const count = brand.carCount ?? models.length;
  return (
    <Link
      href={`/inventory?brand=${encodeURIComponent(brand.name)}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:hover:translate-y-0"
    >
      {image && (
        <div className="relative aspect-[16/9] bg-photo">
          <Image src={image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover opacity-85 transition-opacity group-hover:opacity-100" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-7 md:p-8">
        <p className="font-display text-[28px] font-extrabold leading-none text-text">{brand.name}</p>
        {models.length > 0 && (
          <p className="mt-4 line-clamp-2 text-[14px] leading-6 text-muted">{models.join(" · ")}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-8 text-[13px]">
          <span className="text-subtle">{count} загвар</span>
          <span aria-hidden className="text-text-2 transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">→</span>
        </div>
      </div>
    </Link>
  );
}

function brandTagline(brand: Brand, cars: Car[]) {
  const count = cars.length || brand.carCount || 0;
  const kinds = Array.from(new Set(cars.map((car) => car.bodyLabel || car.type))).slice(0, 3);
  return [`${count} загвар`, ...kinds].join(" · ");
}

function modelsFor(brand: Brand, liveCars: Car[]) {
  const name = brand.name.toLowerCase();
  return liveCars.filter((car) => car.brand.toLowerCase() === name).map((car) => car.name);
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
    return <HeroCarousel slides={heroSlides(section, liveCars)} label="Онцлох машинууд" />;
  }

  if (section.type === "features") {
    const items = (section.items as { icon?: string; title: string; desc: string }[]) || [];
    return (
      <section className="bg-bg py-16 lg:py-24">
        <div className={container}>
          <FeatureCells items={items} />
        </div>
      </section>
    );
  }

  if (section.type === "featuredCars") {
    const featured = liveCars.filter((car) => car.featured).slice(0, 4);
    const list = featured.length ? featured : liveCars.slice(0, 4);
    if (!list.length) return null;
    return (
      <section className={`bg-surface-2 ${spacing}`}>
        <div className={container}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow={text(section, "eyebrow")} title={text(section, "title")} />
            <ArrowLink href={text(section, "ctaHref") || "/inventory"} label={text(section, "ctaLabel") || "Бүх машинууд үзэх"} />
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((car) => (
              <CarCard key={car.uuid || car.slug} car={car} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "brandRow") {
    if (!brands.length) return null;
    return (
      <section className={`bg-bg ${spacing}`}>
        <div className={container}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow={text(section, "eyebrow")} />
            {text(section, "ctaLabel") && <ArrowLink href={text(section, "ctaHref") || "/brands"} label={text(section, "ctaLabel")} />}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <BrandTile key={brand.id ?? brand.name} brand={brand} models={modelsFor(brand, liveCars)} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "splitCta") {
    const cards = (section.cards as { title: string; desc: string }[]) || [];
    const hasStrip = text(section, "rightTitle") || text(section, "rightText") || cards.length > 0;
    return (
      <section className={`bg-bg ${spacing}`}>
        <div className={container}>
          <div className="relative isolate flex min-h-[460px] items-center overflow-hidden rounded-3xl border border-line bg-photo md:min-h-[540px]">
            <Image src={text(section, "leftImage") || "/cta-scenic.jpg"} alt="" fill sizes="(min-width: 1240px) 1240px, 100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/80 to-bg/5" />
            <div className="max-w-xl p-8 md:p-14">
              {text(section, "rightEyebrow") && <p className={eyebrowClass}>{text(section, "rightEyebrow")}</p>}
              <h2 className={`${h2Class} whitespace-pre-line`}>{text(section, "leftTitle")}</h2>
              {text(section, "leftText") && (
                <p className="mt-4 text-[15px] leading-7 text-text-2 whitespace-pre-line">{text(section, "leftText")}</p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                {text(section, "rightLabel") && (
                  <Link href={text(section, "rightHref") || "/contact"} className="btn btn-primary">
                    {text(section, "rightLabel")}
                  </Link>
                )}
                {text(section, "leftLabel") && (
                  <Link href={text(section, "leftHref") || "/about"} className="btn btn-ghost">
                    {text(section, "leftLabel")}
                  </Link>
                )}
              </div>
            </div>
          </div>
          {hasStrip && (
            <div className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line bg-line lg:auto-cols-fr lg:grid-flow-col">
              {(text(section, "rightTitle") || text(section, "rightText")) && (
                <div className="bg-surface p-7 lg:col-span-2">
                  {text(section, "rightTitle") && (
                    <h3 className="font-display text-[20px] font-bold text-text whitespace-pre-line">{text(section, "rightTitle")}</h3>
                  )}
                  {text(section, "rightText") && <p className="mt-2 text-[14px] leading-6 text-muted">{text(section, "rightText")}</p>}
                </div>
              )}
              {cards.map((card) => (
                <div key={card.title} className="bg-surface p-7">
                  <p className="font-display text-[15px] font-bold text-text">{card.title}</p>
                  <p className="mt-1 text-[13px] text-muted">{card.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "pageHero") {
    const slogan = (section.slogan as string[]) || [];
    const cinema = text(section, "variant") === "cinema";
    if (cinema) {
      return (
        <section className="relative overflow-hidden border-b border-line bg-bg">
          <div className={`grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-24 ${container}`}>
            <div>
              {text(section, "subtitle") && <p className={eyebrowClass}>{text(section, "subtitle")}</p>}
              <h1 className="mt-4 font-display text-[44px] font-extrabold leading-[1.02] text-text md:text-[60px] lg:text-[72px]">
                {text(section, "title")}
              </h1>
              {text(section, "description") && (
                <p className="mt-6 max-w-lg text-[16px] leading-8 text-muted">{text(section, "description")}</p>
              )}
              {slogan.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
                  {slogan.map((line) => (
                    <span key={line} className="font-display text-[12px] font-bold uppercase tracking-[0.3em] text-text-2">
                      {line}
                    </span>
                  ))}
                  <span aria-hidden className="h-[2px] w-8 bg-accent" />
                </div>
              )}
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-photo lg:aspect-[5/4]">
              <Image
                src={text(section, "image") || "/hero-bg.jpg"}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg/50 via-transparent to-transparent" />
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className="relative overflow-hidden bg-bg py-12 text-white md:py-16">
        <div className="absolute inset-0">
          <Image src={text(section, "image") || "/hero-bg.jpg"} alt="" fill sizes="100vw" className="object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/20" />
        </div>
        <div className={`relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center ${container}`}>
          <div className="max-w-2xl">
            <h1 className="font-display text-[40px] font-extrabold leading-[1.08] md:text-5xl lg:text-[56px]">
              {text(section, "title")}
            </h1>
            <p className="mt-4 text-[15px] text-muted md:text-base">{text(section, "subtitle")}</p>
            {text(section, "description") && (
              <p className="mt-5 max-w-xl text-sm leading-7 text-muted md:text-[15px]">{text(section, "description")}</p>
            )}
          </div>
          <div className="hidden flex-col items-end text-right md:flex">
            {slogan.map((line) => (
              <span key={line} className="mt-0.5 font-display text-[11px] font-bold tracking-[0.32em] text-text-2 uppercase">
                {line}
              </span>
            ))}
            <div className="mt-2 h-[2px] w-8 bg-accent" />
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "stats") {
    const items = (section.items as { value: string; label: string; icon?: string }[]) || [];
    const dark = text(section, "variant") === "dark";
    return (
      <section className={dark ? "border-y border-line bg-surface-2" : "bg-bg"}>
        <div className={`${container} ${dark ? "py-14 lg:py-16" : spacing}`}>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
            {items.map((item) => (
              <div key={item.label} className={`flex flex-col-reverse p-6 md:p-8 ${dark ? "bg-surface-2" : "bg-bg"}`}>
                <dt className="mt-2 text-[13px] text-muted">{item.label}</dt>
                <dd className="flex items-center gap-3">
                  {dark && item.icon && <SectionIcon name={item.icon} className="h-5 w-5 shrink-0 text-accent" />}
                  <span className="font-display text-[36px] font-extrabold leading-none text-text tabular-nums md:text-[52px]">
                    {item.value}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    );
  }

  if (section.type === "storySplit") {
    return (
      <section className="bg-bg">
        <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${container} ${spacing}`}>
          <div className="relative min-h-[320px] overflow-hidden rounded-2xl bg-photo md:min-h-[440px]">
            <Image
              src={text(section, "image") || "/cta-scenic.jpg"}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            {text(section, "overlay") && (
              <p className="absolute bottom-6 left-6 font-display text-[22px] font-extrabold leading-[1.15] tracking-[0.08em] text-white uppercase whitespace-pre-line md:text-[28px]">
                {text(section, "overlay")}
              </p>
            )}
          </div>
          <div>
            <SectionHeading eyebrow={text(section, "eyebrow")} title={text(section, "title")} />
            <p className="mt-5 max-w-lg text-[15px] leading-8 text-muted">{text(section, "body")}</p>
            {text(section, "ctaLabel") && (
              <div className="mt-6">
                <ArrowLink href={text(section, "ctaHref") || "#values"} label={text(section, "ctaLabel")} />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "valueGrid") {
    const items = (section.items as { icon?: string; title: string; desc: string }[]) || [];
    return (
      <section id="values" className={`bg-bg ${spacing}`}>
        <div className={container}>
          <SectionHeading eyebrow={text(section, "eyebrow")} className="mb-10" />
          <FeatureCells items={items} numbered />
        </div>
      </section>
    );
  }

  if (section.type === "timeline") {
    const items = (section.items as { year: string; text: string }[]) || [];
    return (
      <section className="border-y border-line bg-surface-2">
        <div className={`${container} ${spacing}`}>
          <SectionHeading eyebrow={text(section, "eyebrow")} />
          <div className="relative mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="pointer-events-none absolute top-[9px] right-8 left-8 hidden h-px bg-line lg:block" />
            {items.map((item) => (
              <div key={item.year} className="relative">
                <div className="mb-5 hidden h-[18px] items-center lg:flex">
                  <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-accent" />
                </div>
                <p className="font-display text-2xl font-extrabold text-text tabular-nums">{item.year}</p>
                <p className="mt-3 text-[13px] leading-6 text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "team") {
    const fallbackPhotos = ["/about-team-1.jpg", "/about-team-2.jpg", "/about-team-3.jpg"];
    const photos = ((section.photos as { src: string; alt?: string }[]) || []).filter((photo) => photo?.src);
    const cards = photos.length ? photos : fallbackPhotos.map((src) => ({ src, alt: "" }));
    return (
      <section className="bg-bg">
        <div className={`${container} ${spacing}`}>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading eyebrow={text(section, "eyebrow")} title={text(section, "title")} />
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-8 text-muted">{text(section, "body")}</p>
              <Link href={text(section, "ctaHref") || "/contact"} className="btn btn-primary mt-6">
                {text(section, "ctaLabel") || "Холбоо барих"}
              </Link>
            </div>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((photo, index) => (
              <figure
                key={`${photo.src}-${index}`}
                className="group overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-border-strong motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-[4/5] bg-photo">
                  <Image
                    src={photo.src}
                    alt={photo.alt ? `NDA AUTO баг — ${photo.alt}` : ""}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                </div>
                {photo.alt && (
                  <figcaption className="flex items-center justify-between gap-3 p-5">
                    <span className="text-[15px] font-semibold text-text">{photo.alt}</span>
                    <span className="font-display text-[13px] font-bold tabular-nums text-accent">{String(index + 1).padStart(2, "0")}</span>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "richText") {
    return (
      <section className="bg-bg">
        <div className={`mx-auto max-w-[800px] px-6 ${spacing}`}>
          <h2 className={h2Class}>{text(section, "heading")}</h2>
          <p className="mt-5 text-[15px] leading-8 text-muted whitespace-pre-line">{text(section, "body")}</p>
        </div>
      </section>
    );
  }

  if (section.type === "featureGrid") {
    const items = (section.items as { icon?: string; title: string; desc: string }[]) || [];
    return (
      <section className="bg-bg py-16 lg:py-24">
        <div className={container}>
          <FeatureCells items={items} />
        </div>
      </section>
    );
  }

  if (section.type === "brandCards") {
    if (!brands.length) return null;
    return (
      <section className={`bg-bg ${spacing}`}>
        <div className={`flex flex-col gap-6 ${container}`}>
          {brands.map((brand) => {
            const cars = liveCars.filter((car) => car.brand.toLowerCase() === brand.name.toLowerCase());
            const href = `/inventory?brand=${encodeURIComponent(brand.name)}`;
            return (
              <Reveal key={brand.id ?? brand.name}>
                <article className="rounded-3xl border border-line bg-surface-2 p-6 md:p-10" aria-labelledby={`brand-${brand.slug || brand.id}`}>
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
                    <div className="min-w-0">
                      <h2 id={`brand-${brand.slug || brand.id}`} className="font-display text-[34px] font-extrabold leading-none text-text md:text-[44px]">
                        {brand.name}
                      </h2>
                      <p className="mt-3 text-[14px] text-muted">{brandTagline(brand, cars)}</p>
                    </div>
                    <ArrowLink href={href} label={`${brand.name} загварууд үзэх`} />
                  </div>
                  {cars.length > 0 ? (
                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {cars.map((car) => (
                        <CarCard key={car.uuid || car.slug} car={car} />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center">
                      {brand.image && (
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-photo md:w-80">
                          <Image src={brand.image} alt="" fill sizes="(min-width: 768px) 320px, 100vw" className="object-cover" />
                        </div>
                      )}
                      <p className="text-[14px] text-muted">Энэ брэндийн бэлэн загвар одоогоор алга. Захиалгаар оруулах боломжийн талаар бидэнтэй холбогдоно уу.</p>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}

          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-dashed border-border-strong p-8 md:flex-row md:items-center md:p-10">
              <div>
                <h2 className="font-display text-[24px] font-bold text-text md:text-[28px]">Өөр брэнд сонирхож байна уу?</h2>
                <p className="mt-2 max-w-xl text-[14px] leading-6 text-muted">
                  Сонирхож буй брэнд, загвараа бидэнд хэлээрэй. Бид боломжит хувилбаруудыг танд санал болгоно.
                </p>
              </div>
              <Link href="/contact" className="btn btn-primary shrink-0">
                Холбоо барих
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  if (section.type === "widget") {
    const widget = text(section, "widget");
    const fallback = <div className="py-20 text-center text-sm text-muted">Уншиж байна...</div>;
    if (widget === "inventory") {
      return (
        <section className={`${container} py-8`}>
          <Suspense fallback={fallback}>
            <InventoryBrowser />
          </Suspense>
        </section>
      );
    }
    if (widget === "contact") {
      return (
        <section className={`${container} py-10`}>
          <Suspense fallback={fallback}>
            <ContactSection defaultCar={defaultCar} />
          </Suspense>
        </section>
      );
    }
    if (widget === "financing") {
      return (
        <section className="bg-surface-2">
          <div className={`${container} py-12`}>
            <FinancingSection />
          </div>
        </section>
      );
    }
  }

  return null;
}
