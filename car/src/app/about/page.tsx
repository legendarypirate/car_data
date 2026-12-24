import type { Metadata } from "next";
import { CmsSections } from "@/components/CmsSections";
import { ABOUT_SECTIONS, hasAboutLayout } from "@/lib/about";
import { getCmsPage } from "@/lib/cms";
import { getPublicStats } from "@/lib/stats";
import type { CmsSection } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Бидний тухай | AUTOBRIDGE",
  description:
    "AUTOBRIDGE — Pickles salvage дуудлагаас автомашин сонгох, захиалах платформ.",
};

export const dynamic = "force-dynamic";

function applyLiveStats(sections: CmsSection[], stats: Awaited<ReturnType<typeof getPublicStats>>) {
  return sections.map((section) => {
    if (section.type !== "stats" || section.visible === false) return section;
    return {
      ...section,
      items: [
        {
          icon: "car",
          value: stats.auction > 0 ? `${stats.auction}+` : "0",
          label: "Дуудлагын автомашин",
        },
        {
          icon: "globe",
          value: stats.brandCount > 0 ? String(stats.brandCount) : "0",
          label: "Брэнд (crawl)",
        },
        {
          icon: "users",
          value: stats.inquiries > 0 ? `${stats.inquiries}+` : "0",
          label: "Хүсэлт",
        },
        {
          icon: "shield",
          value: stats.pickles > 0 ? `${stats.pickles}` : "0",
          label: "Pickles inventory",
        },
      ],
    };
  });
}

export default async function AboutPage() {
  const [page, stats] = await Promise.all([getCmsPage("about"), getPublicStats()]);
  const base = hasAboutLayout(page?.sections) ? page!.sections : ABOUT_SECTIONS;
  const sections = applyLiveStats(base, stats);
  return <CmsSections sections={sections} />;
}