import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { getSiteChrome } from "@/lib/cms";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AUTOBRIDGE — Дуудлагын автомашин",
    template: "%s · AUTOBRIDGE",
  },
  description:
    "AUTOBRIDGE нь Австралийн Pickles дуудлагаас автомашин сонгох, захиалах, импортлох нэг цэгийн платформ.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const chrome = await getSiteChrome();

  return (
    <html lang="mn" className={`${inter.variable} h-full font-sans antialiased`}>
      <body
        className={`${inter.className} flex min-h-full flex-col bg-[#f8fafc] font-sans text-ink`}
      >
        <Providers>
          <Header data={chrome?.header} />
          {children}
          <Footer data={chrome?.footer} />
        </Providers>
      </body>
    </html>
  );
}
