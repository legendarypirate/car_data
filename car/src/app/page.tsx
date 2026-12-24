import { CmsSections } from "@/components/CmsSections";
import { HomeAuctionShowcase } from "@/components/HomeAuctionShowcase";
import { HomeVehicleSearch } from "@/components/HomeVehicleSearch";
import { getBrands } from "@/lib/brands";
import { getLiveCars } from "@/lib/cars";
import { getCmsPage } from "@/lib/cms";

export default async function Home() {
  const [page, auctionCars, brands] = await Promise.all([
    getCmsPage("home"),
    getLiveCars({ status: "auction", limit: 24 }),
    getBrands({ source: "pickles", status: "auction" }),
  ]);

  const remainingSections = (page?.sections || []).filter(
    (section) =>
      section.visible !== false &&
      section.type !== "featuredCars" &&
      section.type !== "hero" &&
      section.type !== "vehicleSearch",
  );

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <HomeVehicleSearch brands={brands} />
      <HomeAuctionShowcase cars={auctionCars} />
      {remainingSections.length > 0 && <CmsSections sections={remainingSections} />}
    </div>
  );
}
