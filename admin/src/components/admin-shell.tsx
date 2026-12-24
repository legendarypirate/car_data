"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CarFront,
  Gavel,
  LayoutDashboard,
  MessageSquareMore,
  Tags,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Хянах самбар", icon: LayoutDashboard },
  { href: "/cars", label: "Дуудлага", icon: CarFront },
  { href: "/brands", label: "Брэндүүд", icon: Tags },
  { href: "/inquiries", label: "Хүсэлтүүд", icon: MessageSquareMore },
  { href: "/users", label: "Хэрэглэгчид", icon: Users },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeLink = links.find((link) =>
    link.href === "/" ? pathname === "/" : pathname.startsWith(link.href),
  );

  return (
    <div className="flex min-h-full bg-[#f1f5f9]">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-[#0b1220] text-white">
        <div className="border-b border-white/10 px-5 py-6">
          <p className="text-xl font-extrabold tracking-tight">AUTOBRIDGE</p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-amber-400/90 uppercase">
            Global auto auctions
          </p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-amber-500 font-semibold text-[#0b1220] shadow-sm"
                    : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-[11px] leading-relaxed text-white/45">
          <span className="inline-flex items-center gap-1.5 text-white/55">
            <Gavel className="size-3.5 text-amber-400/80" />
            Pickles · импорт
          </span>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[#e2e8f0] bg-white/95 px-8 py-4 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#64748b] uppercase">
                AUTOBRIDGE админ
              </p>
              <h1 className="text-lg font-bold tracking-tight text-[#0b1220]">
                {activeLink?.label || "Админ"}
              </h1>
            </div>
            <a
              href={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4000"}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#0b1220] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1e293b]"
            >
              Сайтыг харах ↗
            </a>
          </div>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}