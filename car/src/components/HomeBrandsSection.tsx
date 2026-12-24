import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import type { Brand } from "@/lib/brands";

export function HomeBrandsSection({
  brands,
  eyebrow,
  ctaLabel,
  ctaHref,
}: {
  brands: Brand[];
  eyebrow: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  if (!brands.length) return null;

  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-10 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-amber-600 uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-ink md:text-2xl">
              Дуудлагын брэндүүд
            </h2>
          </div>
          <Link
            href={ctaHref}
            className="inline-flex h-10 items-center rounded-xl border border-line bg-[#f8fafc] px-4 text-[13px] font-semibold text-[#0b1220] transition hover:border-amber-300 hover:bg-amber-50"
          >
            {ctaLabel} →
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {brands.map((brand) => (
            <li key={brand.slug || brand.name}>
              <Link
                href={`/inventory?brand=${encodeURIComponent(brand.name)}`}
                className="group flex h-full min-h-[112px] flex-col items-center justify-center rounded-2xl border border-line bg-[#fafbfc] px-3 py-4 text-center transition hover:border-amber-300 hover:bg-white hover:shadow-md"
              >
                <div className="flex min-h-[52px] w-full items-center justify-center">
                  <BrandLogo
                    brand={brand.name}
                    theme="dark"
                    className="justify-center [&_span]:text-[13px] md:[&_span]:text-[14px]"
                  />
                </div>
                <span className="mt-2 text-[10px] font-semibold tracking-wide text-mute uppercase">
                  {typeof brand.carCount === "number" ? `${brand.carCount} машин` : "Дуудлага"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}