import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryBrowser } from "@/components/InventoryBrowser";

export const metadata: Metadata = {
  title: "Дуудлагын автомашинууд | AUTOBRIDGE",
  description:
    "Pickles Live Salvage дуудлагын автомашинууд — 2015+, 200,000 км хүртэл гүйлттэй бүрэн мэдээлэлтэй сонголт.",
};

export default function InventoryPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fa]">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-16 w-72 animate-pulse rounded-2xl bg-white border border-[#e5eaf1]" />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[340px] animate-pulse rounded-2xl bg-white border border-[#e5eaf1]"
                  />
                ))}
              </div>
            </div>
          }
        >
          <InventoryBrowser />
        </Suspense>
      </div>
    </main>
  );
}
