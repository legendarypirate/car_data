import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AdminShell } from "@/components/admin-shell";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AUTOBRIDGE Админ",
    template: "%s · AUTOBRIDGE Админ",
  },
  description: "Pickles дуудлага, брэнд, хүсэлтийг удирдах.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${inter.variable} h-full font-sans antialiased`} suppressHydrationWarning>
      <body className={`${inter.className} min-h-full font-sans text-[#0b1220]`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AdminShell>{children}</AdminShell>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}