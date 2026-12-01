import SectionPage from "@/components/section-page";
export const metadata = { title: "Community | Rum Collection" };
export default function CommunityPage() {
  return <SectionPage active="/community" eyebrow="Collectors around the world" title="Community." intro="A future space for collectors to publish selected parts of their collections, exchange knowledge and discover specialist releases while keeping private ownership records protected." status="Community roadmap · Public sharing will always be opt-in" features={["Public collector profiles", "Shared bottle lists", "Collector discoveries", "Release discussions", "Collection privacy controls", "Community guidelines"]} />;
}
