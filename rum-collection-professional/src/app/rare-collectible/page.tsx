import SectionPage from "@/components/section-page";
export const metadata = { title: "Rare & Collectible | Rum Collection" };
export default function RareCollectiblePage() {
  return <SectionPage active="/rare-collectible" eyebrow="Rarity & collector interest" title="Rare & Collectible." intro="A research-led directory of limited releases, discontinued bottlings, closed distilleries, numbered editions and historically significant rums." status="Editorial archive · Rarity claims require supporting evidence" features={["Limited editions", "Closed distilleries", "Numbered bottlings", "Independent bottlers", "Historical releases", "Collector demand indicators"]} />;
}
