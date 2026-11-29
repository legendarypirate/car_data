import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getSiteChrome } from "@/lib/cms";
import "./globals.css";

const inter = Inter({
  variable: "--font-exo",
  subsets: ["latin", "cyrillic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  weight: ["600", "700", "800"],
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: {
    default: "NDA AUTO — Дэлхийн шилдэг автомашинууд",
    template: "%s · NDA AUTO",
  },
  description:
    "NDA AUTO нь дэлхийн шилдэг автомашинуудыг Монголын хэрэглэгчдэд хүргэх зорилготой. Бид чанар, технологи, тогтвортой хөгжлийг эрхэмлэн, таны итгэлтэй түнш байна.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const chrome = await getSiteChrome();

  return (
    <html lang="mn" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg font-sans text-ink">
        <SmoothScroll />
        <Header data={chrome?.header} phone={chrome?.footer?.phone} />
        {children}
        <Footer data={chrome?.footer} />
      </body>
    </html>
  );
}
