import Link from "next/link";
import type { FooterCms } from "@/lib/cms";

const fallback: FooterCms = {
  brand: "NDA AUTO",
  tagline: "DRIVE A BETTER TOMORROW",
  description: "Илүү цэвэр, илүү ухаалаг, илүү сайн ирээдүй.",
  columns: [
    {
      links: [
        { href: "/", label: "Нүүр" },
        { href: "/inventory", label: "Машинууд" },
        { href: "/brands", label: "Брэндүүд" },
      ],
    },
    {
      links: [
        { href: "/about", label: "Бидний тухай" },
        { href: "/services", label: "Үйлчилгээ" },
        { href: "/contact", label: "Холбоо барих" },
      ],
    },
  ],
  phone: "+976 7777 8688",
  email: "info@ndaauto.mn",
  address: "Улаанбаатар, Монгол",
  socials: [
    { name: "Facebook", href: "#" },
    { name: "Instagram", href: "#" },
    { name: "YouTube", href: "#" },
    { name: "TikTok", href: "#" },
    { name: "WeChat", href: "#" },
  ],
  slogan: ["CLEAN", "SMART", "TOGETHER"],
  copyright: "© 2025 NDA AUTO. Бүх эрх хуулиар хамгаалагдсан.",
  legal: [
    { label: "Нууцлалын бодлого", href: "/about" },
    { label: "Үйлчилгээний нөхцөл", href: "/about" },
  ],
};

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

const headingClass = "mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-subtle";
const linkClass =
  "rounded-sm transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Footer({ data }: { data?: FooterCms | null }) {
  const footer = data || fallback;
  const navLinks = footer.columns.flatMap((column) => column.links);

  return (
    <footer className="mt-auto border-t border-border bg-surface-2 text-text">
      <div className="mx-auto max-w-[1400px] px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className={`inline-flex flex-col ${linkClass}`}>
              <span className="font-display text-[24px] font-extrabold leading-tight text-text">
                {footer.brand}
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase leading-tight tracking-[0.28em] text-subtle">
                {footer.tagline}
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-muted">{footer.description}</p>
            {footer.slogan.length > 0 && (
              <div className="mt-8 flex flex-col">
                {footer.slogan.map((line) => (
                  <span key={line} className="font-display text-[12px] font-bold uppercase tracking-[0.3em] text-text-2">
                    {line}
                  </span>
                ))}
                <div className="mt-3 h-[2px] w-8 bg-accent" />
              </div>
            )}
          </div>

          <div>
            <p className={headingClass}>Цэс</p>
            <nav className="flex flex-col items-start gap-3 text-[14px] text-text-2" aria-label="Доод цэс">
              {navLinks.map((link) => (
                <Link key={`${link.href}-${link.label}`} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <p className={headingClass}>Холбоо барих</p>
            <div className="flex flex-col items-start gap-3 text-[14px] text-text-2">
              {footer.phone && (
                <a href={telHref(footer.phone)} className={linkClass}>
                  {footer.phone}
                </a>
              )}
              {footer.email && (
                <a href={`mailto:${footer.email}`} className={linkClass}>
                  {footer.email}
                </a>
              )}
              {footer.address && <p className="text-muted">{footer.address}</p>}
            </div>
          </div>

          <div>
            <p className={headingClass}>Сошиал</p>
            <div className="flex flex-wrap gap-2">
              {footer.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-10 items-center rounded-full border border-border-strong px-4 text-[13px] font-medium text-text-2 transition-[color,border-color,transform] hover:border-text hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-3 px-6 py-6 text-[12px] text-subtle sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>
          {/* TODO(legal): no privacy/terms pages exist yet; the CMS and this fallback point both links at /about. */}
          <div className="flex flex-wrap items-center gap-6">
            {footer.legal.map((link) => (
              <Link key={link.label} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
