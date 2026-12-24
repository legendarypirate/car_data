import type { Metadata } from "next";
import { BrandsGrid } from "@/components/BrandsGrid";
import { getBrands } from "@/lib/brands";

export const metadata: Metadata = {
  title: "Брэндүүд | AUTOBRIDGE",
  description:
    "Pickles дуудлагаас татагдсан брэндүүд — бодит тоо, зураг, бэлэн машины тоотой.",
};

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const brands = await getBrands({ source: "pickles", status: "auction" });

  return (
    <main className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <BrandsGrid
          brands={brands}
          title="Дуудлагын брэндүүд"
          subtitle="Бүх брэнд Pickles salvage дуудлагаас татагдсан бодит inventory-ээс автоматаар үүснэ."
        />
      </div>
    </main>
  );
}