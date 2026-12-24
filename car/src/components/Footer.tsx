import Link from "next/link";
import type { FooterCms } from "@/lib/cms";

const fallback: FooterCms = {
  brand: "AUTOBRIDGE",
  tagline: "GLOBAL AUTO AUCTIONS",
  description: "Баталгаат автомашины дуудлага худалдаа ба Захиалгын төв.",
  columns: [
    {
      links: [
        { href: "/", label: "Шууд дуудлага" },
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
  email: "info@autobridge.mn",
  address: "Улаанбаатар, Монгол",
  socials: [
    { name: "Facebook", href: "#" },
    { name: "Instagram", href: "#" },
    { name: "YouTube", href: "#" },
  ],
  slogan: ["CLEAN", "SMART", "TOGETHER"],
  copyright: "© 2026 AUTOBRIDGE. Бүх эрх хуулиар хамгаалагдсан.",
  legal: [
    { label: "Нууцлалын бодлого", href: "/about" },
    { label: "Үйлчилгээний нөхцөл", href: "/about" },
  ],
};

export function Footer({ data }: { data?: FooterCms | null }) {
  const footer = data || fallback;

  return (
    <footer className="mt-auto border-t border-[#e8e3d9] bg-[#faf8f3] text-[#141a15]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 items-start">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b3b24] text-[13px] font-extrabold text-white">
                {(footer.brand || "A").charAt(0).toUpperCase()}
              </span>
              <span className="text-[16px] font-extrabold tracking-tight text-[#141a15]">
                {footer.brand}
              </span>
            </Link>
            <p className="mt-3 text-[12px] text-[#6b6f68] leading-relaxed max-w-xs">
              {footer.description}
            </p>
          </div>

          {footer.columns.map((column, index) => (
            <div key={index} className="flex flex-col gap-2 text-[13px] text-[#6b6f68]">
              {column.links.map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  className="transition-colors hover:text-[#0b3b24] w-fit"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}

          <div className="text-[13px] text-[#6b6f68] space-y-1.5">
            <p className="font-semibold text-[#141a15]">{footer.phone}</p>
            <p>{footer.email}</p>
            <p>{footer.address}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#e8e3d9] py-4">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-[12px] text-[#8e9289]">
          <p>{footer.copyright}</p>
          <div className="flex items-center gap-5">
            {footer.legal.map((link) => (
              <Link key={link.label} href={link.href} className="hover:text-[#141a15] transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
