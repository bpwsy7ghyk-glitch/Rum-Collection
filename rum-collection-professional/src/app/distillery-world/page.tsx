import { createClient } from "@/lib/supabase/server";
import DistilleryWorld from "./distillery-world";

export const metadata = {
  title: "Distillery World | Rum Collection",
  description: "Explore rum distilleries around the world, their operating status and distillation methods.",
};

export default async function DistilleryWorldPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("distilleries")
    .select("id,name,country_code,country_name,status,distillation_types,raw_material,location,notes,source_url,source_name")
    .order("country_name").order("name");
  return <DistilleryWorld distilleries={error ? [] : data ?? []} />;
}
