import SectionPage from "@/components/section-page";
export const metadata = { title: "Wishlist & Opportunities | Rum Collection" };
export default function WishlistPage() {
  return <SectionPage active="/wishlist" eyebrow="Acquisition planning" title="Wishlist & Opportunities." intro="Keep a target list of bottles, define maximum purchase prices and compare opportunities against verified auction results and retailer listings." status="Personal workspace · Sign-in required for saved targets" features={["Wanted bottles", "Target purchase price", "Maximum bid", "Available listings", "Auction watchlist", "Opportunity notes"]} />;
}
