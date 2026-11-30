"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { type Car } from "@/data/cars";
import { CarCard, carPrice } from "@/components/CarCard";
import { CarGallery } from "@/components/CarGallery";
import { CarDetailFinancing } from "@/components/CarDetailFinancing";
import { CarDetailTechnology } from "@/components/CarDetailTechnology";
import { CarDetailInterior, interiorHeroSrc } from "@/components/CarDetailInterior";
import { CarDetailDesign } from "@/components/CarDetailDesign";
import { CarDetailOverview, DETAIL_SCROLL_OFFSET, OverviewHeroCopy } from "@/components/CarDetailOverview";
import { CarDetailSpecs } from "@/components/CarDetailSpecs";
import { InquiryForm } from "@/components/InquiryForm";
import { KhanBankLoanButton } from "@/components/KhanBankLoanButton";
import { Reveal } from "@/components/Reveal";
import { mergeCarTabs, TAB_IDS, type TabId } from "@/lib/car-tabs";

type TabKey = TabId;

const container = "mx-auto w-full max-w-[1240px] px-6";

export function CarDetailTabs({ car, similar }: { car: Car; similar: Car[] }) {
  const tabConfig = mergeCarTabs(car.tabs);
  const tabs = TAB_IDS.filter((id) => tabConfig[id].visible).map((id) => ({
    id,
    label: tabConfig[id].label,
  }));
  const tabIds = tabs.map((tab) => tab.id).join(",");
  const firstTab = (tabs[0]?.id || "overview") as TabKey;
  const [activeTab, setActiveTab] = useState<TabKey>(firstTab);
  const [activeVideoModal, setActiveVideoModal] = useState<string | null>(null);
  const currentTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : firstTab;
  const interiorHero = interiorHeroSrc(car);
  const tabRowRef = useRef<HTMLDivElement>(null);

  const galleryItems = (
    tabConfig.gallery.items.length
      ? tabConfig.gallery.items
      : (car.gallery?.length ? car.gallery : [car.image]).map((src) => ({
          image: src,
          tag: "Экстерьер",
          category: "exterior",
          caption: car.name,
        }))
  ).map((item) => ({
    src: item.image || car.image,
    tag: item.tag,
    category: item.category,
    caption: item.caption || car.name,
  }));
  const heroImages = Array.from(new Set([car.image, ...(car.gallery || [])].filter(Boolean)));

  // Highlight the tab whose section is under the sticky bar while scrolling.
  useEffect(() => {
    const sections = tabIds
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveTab(visible[0].target.id as TabKey);
      },
      { rootMargin: `-${DETAIL_SCROLL_OFFSET}px 0px -55% 0px` },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [tabIds]);

  // Keep the active tab visible inside the horizontally scrolling bar (mobile).
  useEffect(() => {
    const row = tabRowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-tab="${currentTab}"]`);
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.clientWidth / 2 + tab.clientWidth / 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left: Math.max(0, left), behavior: reduced ? "auto" : "smooth" });
  }, [currentTab]);

  useEffect(() => {
    if (!activeVideoModal) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveVideoModal(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeVideoModal]);

  const sectionContent: Record<TabKey, React.ReactNode> = {
    overview: <CarDetailOverview car={car} onOpenTab={(tab) => setActiveTab(tab)} />,
    design: <CarDetailDesign car={car} />,
    interior: (
      <>
        <CarDetailInterior car={car} />
        <button
          type="button"
          onClick={() => setActiveVideoModal(car.name)}
          className="btn btn-ghost mt-6"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <polygon points="8 5 20 12 8 19 8 5" />
          </svg>
          Видео үзэх
        </button>
      </>
    ),
    technology: <CarDetailTechnology car={car} />,
    specs: <CarDetailSpecs car={car} />,
    gallery: (
      <div className="space-y-6">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">{tabConfig.gallery.label}</p>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight text-text md:text-[44px]">{tabConfig.gallery.title}</h2>
          {tabConfig.gallery.subtitle && <p className="mt-3 text-[15px] text-muted">{tabConfig.gallery.subtitle}</p>}
        </div>
        {galleryItems.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border-strong px-6 py-16 text-center text-[14px] text-muted">
            Галлерейн зураг алга.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryItems.map((item, i) => (
              <figure
                key={`${item.src}-${i}`}
                className={`group relative overflow-hidden rounded-2xl border border-line bg-photo ${
                  i < 2 ? "aspect-[16/10] sm:col-span-2" : "aspect-[16/11]"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.tag ? `${item.caption.trim()} — ${item.tag}` : item.caption.trim()}
                  fill
                  sizes={i < 2 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg/85 via-transparent to-transparent" />
                <figcaption className="absolute bottom-4 left-4 right-4">
                  {item.tag && (
                    <span className="mb-1.5 inline-block rounded-full border border-white/20 bg-bg/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-text backdrop-blur-sm">
                      {item.tag}
                    </span>
                  )}
                  <p className="line-clamp-1 text-[13px] font-medium text-text-2">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    ),
  };

  return (
    <div className="w-full bg-bg">
      <div className={`${container} pt-6 md:pt-8`}>
        <nav aria-label="Замын заалт">
          <ol className="flex flex-wrap items-center gap-2 text-[13px] text-subtle">
            <li>
              <Link href="/" className="transition-colors hover:text-text">Нүүр</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/inventory" className="transition-colors hover:text-text">Машинууд</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-text-2">{car.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 pb-14 pt-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14 lg:pb-20">
          <CarGallery images={heroImages} alt={car.name.trim()} badge={car.badge} badgeColor={car.badgeColor} />
          <aside className="lg:sticky lg:top-[100px] lg:self-start" aria-label="Машины мэдээлэл">
            <OverviewHeroCopy car={car} />
          </aside>
        </div>
      </div>

      <div className="sticky top-[76px] z-30 border-y border-line bg-[rgba(11,12,14,0.86)] backdrop-blur-xl backdrop-saturate-150">
        <div className={`${container} flex items-center justify-between gap-4`}>
          <div ref={tabRowRef} className="-mx-2 min-w-0 flex-1 overflow-x-auto px-2 py-2">
            <nav className="flex w-max items-center gap-1" aria-label="Машины хэсгүүд">
              {tabs.map((tab) => {
                const isActive = currentTab === tab.id;
                return (
                  <a
                    key={tab.id}
                    href={`#${tab.id}`}
                    data-tab={tab.id}
                    data-scroll-offset={DETAIL_SCROLL_OFFSET}
                    onClick={() => setActiveTab(tab.id as TabKey)}
                    aria-current={isActive ? "true" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isActive ? "bg-text text-bg" : "text-muted hover:text-text"
                    }`}
                  >
                    {tab.label}
                  </a>
                );
              })}
            </nav>
          </div>
          <div className="hidden shrink-0 lg:block">
            <KhanBankLoanButton car={car.slug} price={carPrice(car)} variant="blue" className="min-h-10 text-[13px]" />
          </div>
        </div>
      </div>

      <div className={`${container} space-y-20 py-16 lg:space-y-28 lg:py-24`}>
        {tabs.map((tab) => (
          <section key={tab.id} id={tab.id} className="scroll-mt-[148px]" aria-label={tab.label}>
            <Reveal>{sectionContent[tab.id as TabKey]}</Reveal>
          </section>
        ))}

        <section id="financing" className="scroll-mt-[148px]" aria-label="Санхүүжилт">
          <Reveal>
            <CarDetailFinancing carPrice={carPrice(car)} carName={car.name} carSlug={car.slug} />
          </Reveal>
        </section>

        <section id="inquiry" className="scroll-mt-[148px]" aria-labelledby="inquiry-title">
          <Reveal>
            <div className="grid gap-8 rounded-3xl border border-line bg-surface-2 p-6 md:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">Захиалга</p>
                <h2 id="inquiry-title" className="mt-3 font-display text-[28px] font-bold leading-tight text-text md:text-[36px]">
                  {car.name}-ийг захиалах
                </h2>
                <p className="mt-4 text-[15px] leading-7 text-muted">
                  Мэдээллээ үлдээснээр NDA AUTO-ийн зөвлөх холбогдож, хүргэлт, туршилтын жолоодлого болон санхүүжилтийг тохируулна.
                </p>
              </div>
              <div className="lg:col-span-7">
                <InquiryForm defaultCar={car.slug} />
              </div>
            </div>
          </Reveal>
        </section>

        {similar.length > 0 && (
          <section aria-labelledby="similar-title">
            <Reveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-accent">Санал болгох</p>
                  <h2 id="similar-title" className="mt-3 font-display text-[28px] font-bold leading-tight text-text md:text-[36px]">
                    Ижил ангиллын автомашинууд
                  </h2>
                </div>
                <Link
                  href="/inventory"
                  className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-text-2 transition-colors hover:text-text"
                >
                  Бүгдийг үзэх
                  <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">→</span>
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {similar.map((item) => (
                  <CarCard key={item.uuid || item.slug} car={item} />
                ))}
              </div>
            </Reveal>
          </section>
        )}
      </div>

      {activeVideoModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeVideoModal} — Интерьер`}
          data-lenis-prevent
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-photo"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-video">
              <Image src={interiorHero} alt={`${activeVideoModal.trim()} — интерьер`} fill className="object-cover" sizes="800px" />
              <div className="absolute inset-0 grid place-items-center bg-black/30">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-bg">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <polygon points="8 5 20 12 8 19 8 5" />
                  </svg>
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between px-5 py-4">
              <p className="text-[14px] font-semibold text-text">{activeVideoModal} — Интерьер</p>
              <button
                type="button"
                onClick={() => setActiveVideoModal(null)}
                autoFocus
                className="min-h-11 rounded-full px-3 text-[14px] text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
