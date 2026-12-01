import SectionPage from "@/components/section-page";
export const metadata = { title: "Rum Market | Rum Collection", description: "Verified auction results, retailer asking prices and historical rum market data." };
export default function RumMarketPage() {
  return <SectionPage active="/rum-market" eyebrow="Prices, provenance & performance" title="Rum Market." intro="A transparent market archive that separates completed auction sales, retailer asking prices and indicative estimates. Every record will retain its source and observation date." status="Market data foundation · No unverified prices displayed" features={["Completed auction results", "Retailer asking prices", "Bottle price history", "Comparable releases", "Source and date verification", "Market reports"]} />;
}
