import { createClient } from "@/lib/supabase/server";
import CatalogueBrowser, { type Bottle } from "./catalogue-browser";

export const metadata = {
  title: "Rum Catalogue | Rum Collection",
  description: "Explore an international archive of rum bottles, producers, distilleries and limited editions.",
};

const editorialImage = "https://upload.wikimedia.org/wikipedia/commons/8/8d/Bouteille_de_rhum_Plantation%2C_janvier_2024.jpg";

export default async function CataloguePage() {
  let bottles: Bottle[] = [];
  let loadError = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("bottles")
      .select("id,slug,official_name,producer,distillery,bottler,country,vintage_year,age_statement,abv,volume_ml,series_name,edition_name,description,data_confidence")
      .eq("status", "published")
      .order("official_name", { ascending: true });
    if (error) throw error;
    bottles = (data ?? []) as Bottle[];
  } catch {
    loadError = true;
  }

  return (
    <main className="shell catalogue-shell">
      <header className="topbar">
        <a className="brand" href="/">RUM COLLECTION</a>
        <nav className="nav" aria-label="Main navigation">
          <a href="/catalogue" aria-current="page">Catalogue</a>
          <a href="/login">Sign in</a>
        </nav>
      </header>
      <section className="catalogue-intro">
        <div className="kicker">The international rum collector&apos;s archive</div>
        <h1>Explore the catalogue.</h1>
        <p className="lead">A structured archive of releases, distilleries, origins and bottlers. Search the records and open each bottle for its technical profile.</p>
        <figure style={{ margin: "2rem 0 0", maxWidth: 520 }}>
          <img
            src={editorialImage}
            alt="Close-up of a Plantation Barbados rum bottle; editorial brand reference, not a photograph of a specific catalogue edition."
            loading="lazy"
            style={{ display: "block", width: "100%", maxHeight: 430, objectFit: "cover", objectPosition: "center 52%", borderRadius: 14, border: "1px solid rgba(201,166,107,.35)" }}
          />
          <figcaption style={{ marginTop: 8, fontSize: 12, lineHeight: 1.5, opacity: .76 }}>
            Editorial reference image — Plantation Barbados rum bottle, photographed by Jefunky.
            CC0 1.0 Public Domain Dedication. This is not an exact image of the individual bottles listed below.
            <a href="https://commons.wikimedia.org/wiki/File:Bouteille_de_rhum_Plantation,_janvier_2024.jpg" target="_blank" rel="noreferrer" style={{ textDecoration: "underline", marginLeft: 5 }}>Source and licence</a>.
          </figcaption>
        </figure>
      </section>
      {loadError ? (
        <div className="catalogue-empty" role="alert">
          <h2>Catalogue temporarily unavailable</h2>
          <p>We could not load the bottle records from the archive. Please try again in a moment.</p>
        </div>
      ) : (
        <CatalogueBrowser bottles={bottles} />
      )}
      <footer className="footer">RUM COLLECTION · Catalogue records are progressively verified and enriched.</footer>
    </main>
  );
}
