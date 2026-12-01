import { createClient } from "@/lib/supabase/server";
import DistilleryWorld from "./distillery-world";

export const metadata = {
  title: "Distillery World | Rum Collection",
  description: "Explore rum distilleries around the world and the origins represented in your collection.",
};

export default async function DistilleryWorldPage() {
  const supabase = await createClient();
  const [{ data: distilleries, error }, { data: bottles }] = await Promise.all([
    supabase.from("distilleries")
      .select("id,name,country_code,country_name,status,distillation_types,raw_material,location,notes,source_url,source_name,aliases")
      .order("country_name").order("name"),
    supabase.from("bottles")
      .select("id,official_name,distillery,country")
      .eq("status", "published")
      .order("official_name"),
  ]);
  return <DistilleryWorld distilleries={error ? [] : distilleries ?? []} bottles={bottles ?? []} />;
}
