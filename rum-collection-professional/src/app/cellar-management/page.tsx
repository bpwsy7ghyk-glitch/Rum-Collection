import SectionPage from "@/components/section-page";
export const metadata = { title: "Cellar Management | Rum Collection" };
export default function CellarManagementPage() {
  return <SectionPage active="/cellar-management" eyebrow="Inventory & preservation" title="Cellar Management." intro="Keep a precise record of where each bottle is stored, its condition, acquisition details, documents and insurance information." status="Private inventory · Ownership data is never part of the public catalogue" features={["Storage location", "Bottle condition", "Purchase records", "Bottle photographs", "Documents and receipts", "Insurance inventory"]} />;
}
