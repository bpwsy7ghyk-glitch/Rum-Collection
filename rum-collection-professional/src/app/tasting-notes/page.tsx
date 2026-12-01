import SectionPage from "@/components/section-page";
export const metadata = { title: "Tasting Notes | Rum Collection" };
export default function TastingNotesPage() {
  return <SectionPage active="/tasting-notes" eyebrow="Sensory archive" title="Tasting Notes." intro="Record structured tasting experiences and compare aroma, palate, finish, balance and overall impressions across producers, vintages and styles." status="Tasting workspace · Personal notes remain private by default" features={["Aroma and palate", "Finish and balance", "Personal score", "Blind tasting records", "Side-by-side comparisons", "Bottle-linked tasting history"]} />;
}
