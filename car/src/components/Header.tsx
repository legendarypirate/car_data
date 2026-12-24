"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { apiPath } from "@/lib/api-url";
import type { FooterCms, HeaderCms } from "@/lib/cms";

const fallback: HeaderCms = {
  brand: "AUTOBRIDGE",
  tagline: "GLOBAL AUTO AUCTIONS",
  links: [
    { href: "/", label: "Шууд дуудлага" },
    { href: "/inventory", label: "Машинууд" },
    { href: "/loan-calculator", label: "Зээл тооцоолох" },
    { href: "/contact", label: "Захиалга" },
  ],
  ctaLabel: "Захиалгын хуудас",
  ctaHref: "/contact",
  showSearch: true,
  langPrimary: "MN",
  langSecondary: "EN",
};

export function Header({ data }: { data?: HeaderCms | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [header, setHeader] = useState<HeaderCms>(data || fallback);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    fetch(apiPath("/api/cms/chrome"))
      .then((response) => (response.ok ? response.json() : null))
      .then((json: { header?: HeaderCms; footer?: FooterCms } | null) => {
        if (json?.header) setHeader(json.header);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (pathname === "/inventory") {
      setQuery(searchParams.get("q") ?? "");
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function submitSearch(event?: FormEvent) {
    event?.preventDefault();
    const q = query.trim();
    setMenuOpen(false);
    router.push(q ? `/inventory?q=${encodeURIComponent(q)}` : "/inventory");
  }

  const brandInitial = (header.brand || "A").trim().charAt(0).toUpperCase();

  function linkActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e8e3d9] bg-[#faf8f3]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 lg:gap-7">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b3b24] text-[15px] font-extrabold text-white shadow-sm transition-transform group-hover:scale-105">
              {brandInitial}
            </span>
            <span className="text-[17px] font-extrabold tracking-tight text-[#141a15] leading-none">
              {header.brand}
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Үндсэн цэс">
            {header.links.map((link) => {
              const isActive = linkActive(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`relative px-3.5 py-2 text-[13px] transition-colors ${
                    isActive
                      ? "font-bold text-[#141a15] after:absolute after:bottom-0.5 after:left-3.5 after:right-3.5 after:h-[2px] after:rounded-full after:bg-[#0b3b24]"
                      : "font-medium text-[#6b6f68] hover:text-[#141a15]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {header.showSearch && (
            <form
              onSubmit={submitSearch}
              className="hidden sm:flex items-center gap-2 rounded-full border border-[#e2ddd2] bg-white px-3.5 py-1.5 shadow-[0_1px_2px_rgba(20,26,21,0.03)] focus-within:border-[#0b3b24]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="text-[#8e9289] shrink-0"
                aria-hidden
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Марк, загвар, лот хайх..."
                className="h-7 w-40 md:w-52 bg-transparent text-[12px] text-[#141a15] outline-none placeholder:text-[#8e9289]"
                aria-label="Машин хайх"
              />
            </form>
          )}

          {!authLoading && (
            <Link
              href={user ? "/profile" : "/login"}
              className="hidden sm:inline-flex h-10 items-center rounded-full border border-[#e2ddd2] bg-white px-4 text-[12px] font-semibold text-[#141a15] hover:border-[#0b3b24]"
            >
              {user ? user.name.split(" ")[0] : "Нэвтрэх"}
            </Link>
          )}

          {header.ctaLabel && header.ctaHref && (
            <Link
              href={header.ctaHref}
              className="hidden lg:inline-flex h-10 items-center gap-2 rounded-full bg-[#0b3b24] px-5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#082d1b]"
            >
              <span>{header.ctaLabel}</span>
              <span aria-hidden>→</span>
            </Link>
          )}

          <button
            type="button"
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#e2ddd2] bg-white text-[#141a15] shadow-sm hover:border-[#0b3b24]"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Цэс хаах" : "Цэс нээх"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 top-[70px] z-40 bg-[#141a15]/40 backdrop-blur-[2px] lg:hidden"
            aria-label="Цэс хаах"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id="mobile-nav"
            className="absolute left-0 right-0 top-full z-50 border-b border-[#e8e3d9] bg-[#faf8f3] shadow-lg lg:hidden"
            aria-label="Гар утасны цэс"
          >
            <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 sm:px-6">
              {header.showSearch && (
                <form onSubmit={submitSearch} className="flex items-center gap-2 rounded-2xl border border-[#e2ddd2] bg-white px-4 py-2.5">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="text-[#8e9289] shrink-0" aria-hidden>
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Марк, загвар, лот хайх..."
                    className="min-w-0 flex-1 bg-transparent text-[14px] text-[#141a15] outline-none placeholder:text-[#8e9289]"
                    aria-label="Машин хайх"
                  />
                </form>
              )}

              <ul className="divide-y divide-[#ece7dc] rounded-2xl border border-[#e8e3d9] bg-white overflow-hidden">
                {header.links.map((link) => {
                  const isActive = linkActive(link.href);
                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3.5 text-[15px] ${
                          isActive
                            ? "bg-[#f7f5ef] font-bold text-[#0b3b24]"
                            : "font-medium text-[#141a15] active:bg-[#f7f5ef]"
                        }`}
                      >
                        {link.label}
                        <span className="text-[#8e9289]" aria-hidden>
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="grid grid-cols-2 gap-2">
                {!authLoading && (
                  <Link
                    href={user ? "/profile" : "/login"}
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-[#e2ddd2] bg-white text-[13px] font-semibold text-[#141a15]"
                  >
                    {user ? user.name.split(" ")[0] : "Нэвтрэх"}
                  </Link>
                )}
                {header.ctaLabel && header.ctaHref && (
                  <Link
                    href={header.ctaHref}
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-[#0b3b24] text-[13px] font-semibold text-white"
                  >
                    {header.ctaLabel}
                  </Link>
                )}
              </div>

              {header.tagline && (
                <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-[#8e9289] uppercase">
                  {header.tagline}
                </p>
              )}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}