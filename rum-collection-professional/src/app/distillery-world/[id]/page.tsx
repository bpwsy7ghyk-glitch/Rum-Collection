import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("distilleries").select("name,country_name").eq("id", id).maybeSingle();
  return { title: data ? `${data.name} | Distillery World` : "Distillery | Rum Collection" };
}

export default async function DistilleryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: d, error } = await supabase.from("distilleries")
    .select("id,name,country_name,country_code,status,location,address,distillation_types,raw_material,notes,source_url,source_name,latitude,longitude,coordinate_precision,coordinates_source_url")
    .eq("id", id).maybeSingle();
  if (error || !d) notFound();

  const { data: bottles } = await supabase.from("bottles")
    .select("id,slug,official_name,distillery,country,vintage_year,age_statement,abv")
    .eq("status", "published").ilike("distillery", d.name).order("official_name");

  return (
    <main className="shell world-shell">
      <header className="topbar">
        <Link className="brand" href="/">RUM COLLECTION</Link>
        <nav className="nav">
          <Link href="/catalogue">Catalogue</Link>
          <Link href="/distillery-world">Distillery World</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>
      <section className="world-intro">
        <div className="kicker"><Link href="/distillery-world">Distillery World</Link> / {d.country_name}</div>
        <h1>{d.name}.</h1>
        <p className="lead">{d.location || d.country_name} · {d.status === "active" ? "Active distillery" : "Historic / closed distillery"}</p>
      </section>
      <section className="world-map-card">
        <div className="world-map-head"><div><span className="kicker">Distillery profile</span><p>Verified information currently available in the Rum Collection archive.</p></div></div>
        <div className="world-distillery-columns">
          <section>
            <h3>Production</h3>
            <div className="world-distillation"><span>Distillation type</span><strong>{d.distillation_types?.length ? d.distillation_types.join(" · ") : "Not yet verified"}</strong></div>
            <div className="world-distillation"><span>Raw material</span><strong>{d.raw_material || "Not yet verified"}</strong></div>
            <div className="world-distillation"><span>Status</span><strong>{d.status === "active" ? "Active" : "Closed"}</strong></div>
            {d.notes && <p>{d.notes}</p>}
          </section>
          <section>
            <h3>Location</h3>
            <p>{d.address || d.location || d.country_name}</p>
            {d.latitude !== null && d.longitude !== null && <p>{Number(d.latitude).toFixed(5)}, {Number(d.longitude).toFixed(5)} · {d.coordinate_precision || "Precision not specified"}</p>}
            {d.coordinates_source_url && <p><a href={d.coordinates_source_url} target="_blank" rel="noreferrer">Coordinate source ↗</a></p>}
            {d.source_url && <p><a href={d.source_url} target="_blank" rel="noreferrer">Research source{d.source_name ? `: ${d.source_name}` : ""} ↗</a></p>}
          </section>
        </div>
      </section>
      <section className="world-results">
        <div className="world-country-title"><div><span className="kicker">Catalogue connection</span><h2>Bottles from this distillery</h2><p className="world-country-bottles">{bottles?.length ?? 0} published records matched by distillery name</p></div></div>
        {bottles?.length ? <div className="world-distillery-columns"><section>{bottles.map((b) => <article className="world-distillery-card" key={b.id}><h4>{b.slug ? <Link href={`/catalogue/${b.slug}`}>{b.official_name}</Link> : b.official_name}</h4><p>{[b.vintage_year, b.age_statement, b.abv ? `${b.abv}% ABV` : null].filter(Boolean).join(" · ")}</p></article>)}</section></div> : <p className="world-no-data">No published bottle records are currently linked to this distillery.</p>}
      </section>
      <p><Link href="/distillery-world">← Back to Distillery World</Link></p>
      <footer className="footer">RUM COLLECTION · Distillery profile · Information is progressively researched and verified.</footer>
    </main>
  );
}
