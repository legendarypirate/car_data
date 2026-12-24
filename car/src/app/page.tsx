import { CmsSections } from "@/components/CmsSections";
import { HomeAuctionShowcase } from "@/components/HomeAuctionShowcase";
import { getLiveCars } from "@/lib/cars";
import { getCmsPage } from "@/lib/cms";

export default async function Home() {
  const [page, auctionCars] = await Promise.all([
    getCmsPage("home"),
    getLiveCars({ status: "auction", limit: 24 }),
  ]);

  const remainingSections = (page?.sections || []).filter(
    (section) => section.visible !== false && section.type !== "featuredCars" && section.type !== "hero",
  );

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <HomeAuctionShowcase cars={auctionCars} />
      {remainingSections.length > 0 && <CmsSections sections={remainingSections} />}
    </div>
  );
}
