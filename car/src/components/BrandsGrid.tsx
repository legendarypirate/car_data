import Image from "next/image";
import Link from "next/link";
import type { Brand } from "@/lib/brands";

function isPicklesImage(src: string) {
  return src.includes("pickles.com.au");
}

export function BrandsGrid({
  brands,
  title = "Брэндүүд",
  subtitle,
}: {
  brands: Brand[];
  title?: string;
  subtitle?: string;
}) {
  if (!brands.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
        <p className="text-[16px] font-bold text-ink">Брэнд олдсонгүй</p>
        <p className="mt-2 text-[13px] text-mute">
          Pickles дуудлага эхлүүлэхийн тулд backend дээр crawl ажиллуулна уу.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-ink sm:text-[32px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-mute">
              {subtitle}
            </p>
          ) : null}
        </div>
        <span className="inline-flex items-center rounded-full bg-[#0c121d] px-3 py-1 text-[12px] font-bold text-white">
          {brands.length.toLocaleString("en-US")} брэнд
        </span>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.slug || brand.name}
            href={`/inventory?brand=${encodeURIComponent(brand.name)}`}
            className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative aspect-[16/10] bg-canvas overflow-hidden">
              <Image
                src={brand.image || "/hero-bg.jpg"}
                alt={brand.name}
                fill
                unoptimized={isPicklesImage(brand.image || "")}
                sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c121d]/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                <p className="text-[18px] font-extrabold tracking-tight text-white">
                  {brand.name}
                </p>
                <span className="shrink-0 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0c121d]">
                  {brand.carCount ?? 0}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-[12px] font-semibold text-mute">
              <span>Дуудлагын машинууд</span>
              <span className="text-ink transition-colors group-hover:text-brand">Үзэх →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}