import type { Metadata } from "next";
import Link from "next/link";
import { CarCard } from "@/components/CarCard";
import { CmsSections } from "@/components/CmsSections";
import { getCmsPage } from "@/lib/cms";
import { getLiveCars } from "@/lib/cars";

export const metadata: Metadata = {
  title: "Үйлчилгээ & Санхүүжилт | AUTOBRIDGE",
  description:
    "AUTOBRIDGE — дуудлагын автомашины санхүүжилт, зөвлөгөө, импортын дэмжлэг.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [page, cars] = await Promise.all([
    getCmsPage("services"),
    getLiveCars({ status: "auction", source: "pickles", limit: 4 }),
  ]);

  return (
    <>
      {cars.length > 0 && (
        <section className="border-b border-line bg-white">
          <div className="mx-auto max-w-[1400px] px-6 py-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-ink">
                  Одоогийн дуудлага
                </h2>
                <p className="mt-1 text-[13px] text-mute">
                  Pickles-ээс татагдсан бодит inventory
                </p>
              </div>
              <Link
                href="/inventory"
                className="text-[13px] font-semibold text-brand hover:underline"
              >
                Бүгдийг үзэх
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cars.map((car) => (
                <CarCard key={car.uuid || car.slug} car={car} />
              ))}
            </div>
          </div>
        </section>
      )}

      {page?.sections?.length ? (
        <CmsSections sections={page.sections} />
      ) : (
        <main className="py-20 text-center text-mute">
          Үйлчилгээний хуудсыг админ панелаас засах боломжтой.
        </main>
      )}
    </>
  );
}