"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import Image from "next/image";
import Link from "next/link";

export type HeroStat = { value: number; suffix: string; label: string };

export type HeroSlide = {
  id: string;
  image: string;
  /** Meaningful alt for car photos; "" when the image is only a background. */
  imageAlt?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  carName?: string;
  carType?: string;
  stats: HeroStat[];
  detailHref: string;
  detailLabel: string;
  allHref: string;
  allLabel: string;
};

const INTERVAL = 6000;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

function CountUp({ value, active, reduced }: { value: number; active: boolean; reduced: boolean }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now();
    const duration = reduced ? 0 : 1200;
    const tick = (now: number) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value, reduced]);

  return <>{shown.toLocaleString("en-US")}</>;
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {dir === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  );
}

const controlClass =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-bg/40 text-text backdrop-blur-md transition-[border-color,transform] hover:border-text active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function HeroCarousel({ slides, label }: { slides: HeroSlide[]; label: string }) {
  const [index, setIndex] = useState(0);
  const reduced = usePrefersReducedMotion();
  // Autoplay starts off for reduced-motion users; the play button still works.
  const [paused, setPaused] = useState<boolean | null>(null);
  const isPaused = paused ?? reduced;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const count = slides.length;
  const multiple = count > 1;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  const running = multiple && !isPaused && !hovered && !focused;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [running, index, go]);

  function onBlur(event: FocusEvent<HTMLElement>) {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setFocused(false);
  }

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      onKeyDown={(event) => {
        if (!multiple) return;
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
      className="relative isolate min-h-[640px] overflow-hidden bg-bg md:min-h-[760px]"
    >
      <div aria-live={running ? "off" : "polite"} className="absolute inset-0">
        {slides.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
                active ? "z-10 opacity-100" : "z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.imageAlt ?? ""}
                fill
                priority={i === 0}
                sizes="100vw"
                className={`object-cover transition-transform duration-[1600ms] ease-out motion-reduce:transition-none ${
                  active ? "scale-100" : "scale-[1.06]"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-bg/5" />
              <div className="absolute inset-0 bg-gradient-to-r from-bg/70 via-transparent to-transparent" />

              <div className="relative mx-auto flex h-full max-w-[1240px] flex-col justify-end px-6 pb-36 pt-28 md:pb-40">
                <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-accent">{slide.eyebrow}</p>
                {/* One page h1: the first slide carries it; the others repeat the headline visually. */}
                {(() => {
                  const Title = i === 0 ? "h1" : "p";
                  return (
                    <Title className="mt-4 max-w-3xl font-display text-[40px] font-extrabold leading-[1.05] text-text md:text-[56px] lg:text-[72px]">
                      {slide.title.split("\n").filter(Boolean).map((line) => (
                        <span key={line} className="block">{line}</span>
                      ))}
                    </Title>
                  );
                })()}
                {slide.subtitle && (
                  <p className="mt-5 max-w-md text-[15px] leading-7 text-text-2 whitespace-pre-line">{slide.subtitle}</p>
                )}
                {(slide.carName || slide.carType) && (
                  <p className="mt-6 text-[15px] text-text-2">
                    <span className="font-display font-bold text-text">{slide.carName}</span>
                    {slide.carName && slide.carType && <span className="mx-2 text-subtle">·</span>}
                    <span className="text-muted">{slide.carType}</span>
                  </p>
                )}
                {slide.stats.length > 0 && (
                  <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                    {slide.stats.map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse">
                        <dt className="mt-2 text-[12px] text-subtle">{stat.label}</dt>
                        <dd className="font-display text-[28px] font-bold leading-none text-text tabular-nums md:text-[34px]">
                          <CountUp value={stat.value} active={active} reduced={reduced} />
                          <span className="ml-1 text-[15px] font-semibold text-muted">{stat.suffix}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={slide.detailHref} className="btn btn-primary">
                    {slide.detailLabel}
                  </Link>
                  <Link href={slide.allHref} className="btn btn-ghost">
                    {slide.allLabel}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {multiple && (
        <div className="absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 pb-8 md:pb-10">
            <p className="font-display text-[13px] font-semibold tabular-nums text-text-2" aria-hidden>
              {pad(index + 1)} <span className="text-subtle">/ {pad(count)}</span>
            </p>
            <div className="flex items-center gap-2" role="group" aria-label="Слайд сонгох">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${i + 1}-р слайд`}
                  aria-current={i === index ? "true" : undefined}
                  className="group flex h-11 items-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-500 ${
                      i === index ? "w-10 bg-text" : "w-2.5 bg-white/35 group-hover:bg-white/70"
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setPaused(!isPaused)} className={controlClass} aria-label={isPaused ? "Тоглуулах" : "Түр зогсоох"}>
                {isPaused ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                )}
              </button>
              <button type="button" onClick={() => go(index - 1)} className={controlClass} aria-label="Өмнөх слайд">
                <Arrow dir="left" />
              </button>
              <button type="button" onClick={() => go(index + 1)} className={controlClass} aria-label="Дараагийн слайд">
                <Arrow dir="right" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
