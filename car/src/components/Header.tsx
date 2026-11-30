"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { apiPath } from "@/lib/api-url";
import type { FooterCms, HeaderCms } from "@/lib/cms";

const fallback: HeaderCms = {
  brand: "NDA AUTO",
  tagline: "DRIVE A BETTER TOMORROW",
  links: [
    { href: "/", label: "Нүүр" },
    { href: "/inventory", label: "Машинууд" },
    { href: "/brands", label: "Брэндүүд" },
    { href: "/about", label: "Бидний тухай" },
    { href: "/services", label: "Үйлчилгээ" },
  ],
  ctaLabel: "Холбоо барих",
  ctaHref: "/contact",
  showSearch: true,
  langPrimary: "MN",
  langSecondary: "EN",
};

const fallbackPhone = "+976 7777 8688";
const testDriveHref = "/contact?type=testdrive";

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function Header({ data, phone }: { data?: HeaderCms | null; phone?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [header, setHeader] = useState<HeaderCms>(data || fallback);
  const [phoneNumber, setPhoneNumber] = useState(phone || fallbackPhone);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(apiPath("/api/cms/chrome"))
      .then((response) => (response.ok ? response.json() : null))
      .then((json: { header?: HeaderCms; footer?: FooterCms } | null) => {
        if (json?.header) setHeader(json.header);
        if (json?.footer?.phone) setPhoneNumber(json.footer.phone);
      })
      .catch(() => undefined);
  }, []);

  // Close overlays and sync the search box on navigation (adjusting state during render).
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [syncedRoute, setSyncedRoute] = useState<string | null>(null);
  if (routeKey !== syncedRoute) {
    setSyncedRoute(routeKey);
    setSearchOpen(false);
    setMenuOpen(false);
    if (pathname === "/inventory") {
      setQuery(searchParams.get("q") ?? "");
    }
  }

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();

    function onPointerDown(event: MouseEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSearchOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    function onResize() {
      if (window.matchMedia("(min-width: 1024px)").matches) setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.documentElement.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  function submitSearch(event?: FormEvent) {
    event?.preventDefault();
    const q = query.trim();
    router.push(q ? `/inventory?q=${encodeURIComponent(q)}` : "/inventory");
    setSearchOpen(false);
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-[rgba(11,12,14,0.86)] backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-[75px] max-w-[1400px] items-center justify-between gap-4 px-6">
          <Link href="/" className="flex flex-col rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <span className="font-display text-[20px] font-extrabold leading-tight text-text">
              {header.brand}
            </span>
            <span className="mt-0.5 text-[8px] font-semibold uppercase leading-tight tracking-[0.28em] text-subtle">
              {header.tagline}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Үндсэн цэс">
            {header.links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-3 py-2 text-[14px] font-medium xl:px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    active
                      ? "text-text after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-accent"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {header.showSearch && (
              <div ref={searchRef} className="relative">
                {searchOpen ? (
                  <form
                    onSubmit={submitSearch}
                    className="flex items-center gap-1.5 rounded-full border border-border-strong bg-surface p-1 pl-3"
                  >
                    <input
                      ref={inputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Машин хайх..."
                      className="h-9 w-32 bg-transparent text-[13px] text-text outline-none placeholder:text-subtle sm:w-48"
                      aria-label="Машин хайх"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-9 shrink-0 items-center rounded-full bg-text px-4 text-[12px] font-semibold text-bg transition-transform active:scale-[0.97]"
                    >
                      Хайх
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:text-text"
                      aria-label="Хаах"
                    >
                      ×
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    aria-label="Хайх"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </button>
                )}
              </div>
            )}

            {!searchOpen && (
              <>
                <a
                  href={telHref(phoneNumber)}
                  className="hidden items-center gap-2 rounded-full px-2 text-[13px] font-medium text-text-2 transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent xl:inline-flex"
                >
                  <PhoneIcon className="text-accent" />
                  {phoneNumber}
                </a>

                {header.ctaLabel && header.ctaHref && (
                  <Link href={header.ctaHref} className="btn btn-ghost hidden 2xl:inline-flex">
                    {header.ctaLabel}
                  </Link>
                )}

                <Link href={testDriveHref} className="btn btn-primary hidden md:inline-flex">
                  Туршилтын жолоодлого
                </Link>

                <div className="hidden text-[12px] font-medium text-subtle xl:block">
                  <span className="cursor-pointer font-semibold text-text">{header.langPrimary}</span>
                  <span className="mx-1.5 opacity-40">|</span>
                  <span className="cursor-pointer transition-colors hover:text-text">{header.langSecondary}</span>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border-strong text-text transition-colors hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
              aria-label="Цэс нээх"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Rendered outside <header>: its backdrop-filter would trap position:fixed children. */}
      {menuOpen && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Цэс"
          data-lenis-prevent
          className="page-enter fixed inset-0 z-50 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-bg lg:hidden"
        >
          <div className="flex h-[75px] shrink-0 items-center justify-between border-b border-border px-6">
            <Link href="/" onClick={() => setMenuOpen(false)} className="flex flex-col">
              <span className="font-display text-[20px] font-extrabold leading-tight text-text">{header.brand}</span>
              <span className="mt-0.5 text-[8px] font-semibold uppercase leading-tight tracking-[0.28em] text-subtle">
                {header.tagline}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border-strong text-text hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Цэс хаах"
              autoFocus
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <nav className="flex flex-col px-6 py-6" aria-label="Гар утасны цэс">
            {header.links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between border-b border-border py-5 font-display text-[28px] font-bold transition-colors ${
                    active ? "text-text" : "text-muted hover:text-text"
                  }`}
                >
                  {link.label}
                  {active && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-3 px-6 pb-10">
            <Link href={testDriveHref} onClick={() => setMenuOpen(false)} className="btn btn-primary w-full">
              Туршилтын жолоодлого
            </Link>
            {header.ctaLabel && header.ctaHref && (
              <Link href={header.ctaHref} onClick={() => setMenuOpen(false)} className="btn btn-ghost w-full">
                {header.ctaLabel}
              </Link>
            )}
            <a href={telHref(phoneNumber)} className="btn btn-ghost w-full">
              <PhoneIcon className="text-accent" />
              {phoneNumber}
            </a>
            <div className="mt-2 text-center text-[12px] font-medium text-subtle">
              <span className="font-semibold text-text">{header.langPrimary}</span>
              <span className="mx-1.5 opacity-40">|</span>
              <span>{header.langSecondary}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
