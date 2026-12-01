import { createClient } from "@/lib/supabase/server";
import DistilleryWorld from "./distillery-world";

export const metadata = {
  title: "Distillery World | Rum Collection",
  description: "Explore rum distilleries around the world and the origins represented in your collection.",
};

export default async function DistilleryWorldPage() {
  const supabase = await createClient();
  const [{ data: distilleries, error }, { data: { user } }] = await Promise.all([
    supabase.from("distilleries")
      .select("id,name,country_code,country_name,status,distillation_types,raw_material,location,address,notes,source_url,source_name,aliases,latitude,longitude,coordinate_precision,coordinates_source_url")
      .order("country_name").order("name"),
    supabase.auth.getUser(),
  ]);

  let bottles: { id: string; official_name: string; distillery: string | null; country: string | null }[] = [];
  if (user) {
    const { data: collections } = await supabase.from("collections")
      .select("id").eq("owner_id", user.id);
    const ids = (collections ?? []).map((collection) => collection.id);
    if (ids.length) {
      const { data: items } = await supabase.from("collection_items")
        .select("bottle:bottles(id,official_name,distillery,country)")
        .in("collection_id", ids);
      bottles = (items ?? []).flatMap((item: any) => {
        const bottle = Array.isArray(item.bottle) ? item.bottle[0] : item.bottle;
        return bottle ? [bottle] : [];
      });
    }
  }

  return <DistilleryWorld distilleries={error ? [] : distilleries ?? []} bottles={bottles} />;
}
