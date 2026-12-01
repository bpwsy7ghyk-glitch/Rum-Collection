import SectionPage from "@/components/section-page";
export const metadata = { title: "Rum Encyclopedia | Rum Collection" };
export default function EncyclopediaPage() {
  return <SectionPage active="/encyclopedia" eyebrow="Knowledge & reference" title="Rum Encyclopedia." intro="A structured reference for rum production, raw materials, fermentation, distillation, maturation, styles, terminology and geographical indications." status="Reference library · Entries will be sourced and reviewed" features={["Production methods", "Fermentation and yeast", "Still types", "Ageing and cask influence", "Rum styles and regulations", "Glossary and abbreviations"]} />;
}
