import type { Metadata } from "next";
import { Suspense } from "react";
import { LoanCalculatorPage } from "@/components/LoanCalculatorPage";

export const metadata: Metadata = {
  title: "Зээлийн тооцоолуур | AUTOBRIDGE",
  description:
    "Хаан банкны автомашины зээлийн сарын төлбөр, урьдчилгаа, эргэн төлөлтийн хуваарийг тооцоолох.",
};

export default function LoanCalculatorRoute() {
  return (
    <main className="bg-bg">
      <section className="mx-auto w-full max-w-[1240px] px-6 py-12 md:py-16">
        <Suspense fallback={<div className="py-20 text-center text-sm text-mute">Уншиж байна...</div>}>
          <LoanCalculatorPage />
        </Suspense>
      </section>
    </main>
  );
}
