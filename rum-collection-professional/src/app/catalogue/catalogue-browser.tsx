"use client";

import { useMemo, useState, type ReactNode } from "react";

type Profile = Record<string, unknown>;
type SourceReference = { publisher?: string; title?: string; url?: string; source_type?: string; supports?: string[]; checked_date?: string };

export type Bottle = {
  id: string; slug: string; official_name: string; producer: string | null; distillery: string | null;
  bottler: string | null; country: string | null; vintage_year: number | null; age_statement: string | null;
  abv: number | null; volume_ml: number | null; series_name: string | null; edition_name: string | null;
  description: string | null; data_confidence: string; technical_profile: Profile | null;
  sensory_profile: Profile | null; collector_profile: Profile | null; source_references: SourceReference[] | null; images?: { id: string; public_url: string; image_kind: string; alt_text: string | null }[];
};

const LABELS: Record<string, string> = {
  mash_bill: "Mash bill", fermentation: "Fermentation", distillation: "Distillation", still_type: "Still type",
  cask_type: "Cask type", cask: "Cask", maturation: "Maturation", ageing: "Ageing", age: "Age",
  vintage: "Vintage", bottling_year: "Bottling year", release_year: "Release year", bottle_count: "Bottle count",
  outturn: "Outturn", edition_size: "Edition size", strength: "Strength", abv: "Alcohol strength",
  nose: "Nose", palate: "Palate", finish: "Finish", colour: "Colour", aroma: "Aroma",
  rarity: "Rarity", significance: "Collector significance", market_value: "Market value",
  investment_potential: "Long-term potential", provenance: "Provenance", distillery: "Distillery",
  producer: "Producer", bottler: "Bottler", country: "Country", region: "Region"
};
const PRIORITY = ["nose", "palate", "finish", "colour", "aroma", "mash_bill", "fermentation", "distillation", "still_type", "cask_type", "maturation", "ageing", "rarity", "significance", "outturn", "edition_size", "market_value", "investment_potential"];

function rumxIdFromSlug(slug: string) {
  const match = slug.match(/(?:^|-)rx(\d+)(?:$|-)/i);
  return match ? `RX${match[1]}` : null;
}

function labelFor(key: string) {
  return LABELS[key.toLowerCase()] ?? key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
function present(value: unknown) {
  return value !== null && value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0);
}
function Value({ value }: { value: unknown }): ReactNode {
  if (!present(value)) return null;
  if (typeof value === "boolean") return <>{value ? "Yes" : "No"}</>;
  if (Array.isArray(value)) return <ul className="profile-list">{value.map((item, i) => <li key={i}><Value value={item} /></li>)}</ul>;
  if (typeof value === "object") return <dl className="profile-nested">{Object.entries(value as Profile).filter(([, v]) => present(v)).map(([k, v]) => <div key={k}><dt>{labelFor(k)}</dt><dd><Value value={v} /></dd></div>)}</dl>;
  return <>{String(value)}</>;
}
function ProfileSection({ title, eyebrow, data }: { title: string; eyebrow: string; data: Profile | null }) {
  const entries = Object.entries(data ?? {}).filter(([, value]) => present(value));
  if (!entries.length) return null;
  const sorted = [...entries].sort(([a], [b]) => {
    const ai = PRIORITY.indexOf(a.toLowerCase()), bi = PRIORITY.indexOf(b.toLowerCase());
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  return <section className="profile-section">
    <div className="profile-section-heading"><span>{eyebrow}</span><h3>{title}</h3></div>
    <div className="profile-field-grid">{sorted.map(([key, value]) => <article className="profile-field" key={key}>
      <h4>{labelFor(key)}</h4><div className="profile-field-value"><Value value={value} /></div>
    </article>)}</div>
  </section>;
}

export default function CatalogueBrowser({ bottles }: { bottles: Bottle[] }) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("All origins");
  const [selected, setSelected] = useState<Bottle | null>(null);
  const countries = useMemo(() => ["All origins", ...Array.from(new Set(bottles.map((b) => b.country).filter(Boolean) as string[])).sort(),], [bottles]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bottles.filter((b) => {
      const matchesCountry = country === "All origins" || b.country === country;
      const haystack = [b.official_name, b.producer, b.distillery, b.bottler, b.country, b.vintage_year, b.series_name, b.edition_name].join(" ").toLowerCase();
      return matchesCountry && (!q || haystack.includes(q));
    });
  }, [bottles, country, query]);

  return <>
    <section className="catalogue-tools" aria-label="Catalogue filters">
      <label className="search-field"><span>Search bottles</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, distillery, producer, vintage…" /></label>
      <label className="filter-field"><span>Origin</span><select value={country} onChange={(e) => setCountry(e.target.value)}>{countries.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </section>
    <div className="catalogue-summary"><span>{filtered.length} {filtered.length === 1 ? "bottle" : "bottles"}</span><span>Collector&apos;s archive · Verified records</span></div>
    {filtered.length === 0 ? <div className="catalogue-empty"><h2>No bottles found</h2><p>Try another name, distillery or country.</p></div> :
      <section className="bottle-grid" aria-label="Bottle catalogue">{filtered.map((bottle) => <button className="bottle-card" key={bottle.id} onClick={() => setSelected(bottle)}>
        {bottle.images?.[0]?.public_url ? <img className="bottle-card-photo" src={bottle.images[0].public_url} alt={bottle.images[0].alt_text ?? bottle.official_name} loading="lazy" /> : <span className="bottle-card-mark">RC</span>}
        <span className="bottle-country">{bottle.country ?? "Origin not listed"}</span>
        <strong>{bottle.official_name}</strong><span className="bottle-distillery">{bottle.distillery ?? bottle.producer ?? "Producer not listed"}</span>
        <span className="bottle-facts">{bottle.vintage_year ?? "—"} <i>·</i> {bottle.age_statement ?? "Age not stated"} <i>·</i> {bottle.abv != null ? `${bottle.abv}% ABV` : "ABV n/a"}</span>
        <span className="bottle-open">Open collector profile <span aria-hidden="true">↗</span></span>
      </button>)}</section>}
    {selected && <div className="detail-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
      <section className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button className="detail-close" onClick={() => setSelected(null)} aria-label="Close profile">×</button>
        {selected.images?.[0]?.public_url && <img className="detail-bottle-photo" src={selected.images[0].public_url} alt={selected.images[0].alt_text ?? selected.official_name} />}
        <header className="detail-header">
          <div className="kicker">Rum Collection <span> / </span> Bottle dossier</div>
          <p className="detail-origin">{selected.country ?? "Origin not listed"}</p>
          <h2 id="detail-title">{selected.official_name}</h2>
          <p className="detail-lead">{[selected.distillery, selected.producer, selected.bottler].filter(Boolean).join(" · ")}</p>
          <div className="detail-tags">{selected.vintage_year && <span>Vintage {selected.vintage_year}</span>}{selected.age_statement && <span>{selected.age_statement}</span>}{selected.abv != null && <span>{selected.abv}% ABV</span>}</div>
        </header>
        <section className="detail-specs" aria-label="Bottle specifications">
          <div><span>RumX ID</span><strong>{rumxIdFromSlug(selected.slug) ? <a href={`https://www.rumx.com/en/rums/${rumxIdFromSlug(selected.slug)!.slice(2)}/`} target="_blank" rel="noreferrer">{rumxIdFromSlug(selected.slug)} ↗</a> : "—"}</strong></div>
          <div><span>Vintage</span><strong>{selected.vintage_year ?? "—"}</strong></div>
          <div><span>Age statement</span><strong>{selected.age_statement ?? "—"}</strong></div>
          <div><span>Alcohol</span><strong>{selected.abv != null ? `${selected.abv}%` : "—"}</strong></div>
          <div><span>Volume</span><strong>{selected.volume_ml ? `${selected.volume_ml} ml` : "—"}</strong></div>
          <div><span>Bottler</span><strong>{selected.bottler ?? "—"}</strong></div>
          <div><span>Series / edition</span><strong>{selected.series_name ?? selected.edition_name ?? "—"}</strong></div>
        </section>
        {selected.description && <section className="profile-section description-section"><div className="profile-section-heading"><span>01 · Overview</span><h3>About this release</h3></div><p className="profile-description">{selected.description}</p></section>}
        <ProfileSection title="Technical dossier" eyebrow="02 · Production" data={selected.technical_profile} />
        <ProfileSection title="Tasting notes" eyebrow="03 · Sensory profile" data={selected.sensory_profile} />
        <ProfileSection title="Collector perspective" eyebrow="04 · Collectability" data={selected.collector_profile} />
        {!!selected.source_references?.length && <section className="profile-section source-section">
          <div className="profile-section-heading"><span>05 · Documentation</span><h3>Sources & verification</h3></div>
          <ol className="source-list">{selected.source_references.map((source, index) => <li key={index}>
            <div><strong>{source.publisher ?? source.title ?? "Reference source"}</strong>{source.title && source.publisher && <span> — {source.title}</span>}</div>
            {source.checked_date && <small>Checked {source.checked_date}</small>}
            {source.url && <a href={source.url} target="_blank" rel="noreferrer">View reference ↗</a>}
          </li>)}</ol>
        </section>}
        <footer className="profile-note"><span>ARCHIVE STANDARD</span><strong>Data confidence: {selected.data_confidence.replace(/_/g, " ")}</strong><p>Unverified or unavailable facts are deliberately left blank. Technical, sensory and collector details are presented from the records and references available in the archive.</p></footer>
      </section>
    </div>}
  </>;
}
