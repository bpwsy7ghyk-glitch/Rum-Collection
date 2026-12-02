"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import type { MapDistillery } from "./distillery-map";
import SiteHeader from "@/components/site-header";

type D = MapDistillery & {
  location: string | null;
  address: string | null;
  raw_material: string | null;
  notes: string | null;
  source_url: string | null;
  source_name: string | null;
  coordinate_precision: string | null;
  coordinates_source_url: string | null;
  aliases?: string[];
};
type B = { id: string; official_name: string; distillery: string | null; country: string | null };

const DistilleryMap = dynamic(() => import("./distillery-map"), {
  ssr: false,
  loading: () => <div className="distillery-map-loading">Loading detailed world map…</div>,
});

function countryCode(value: string | null) {
  if (!value) return null;
  const key = value.trim().toLowerCase();
  const codes: Record<string, string> = {
    "trinidad & tobago": "TTO", "trinidad and tobago": "TTO",
    "saint lucia": "LCA", "st lucia": "LCA",
    "saint vincent and the grenadines": "VCT",
    "u.s. virgin islands": "VIR", "british virgin islands": "VGB",
    "réunion": "REU", "reunion": "REU", "martinique": "MTQ",
    "guadeloupe": "GLP", "barbados": "BRB", "jamaica": "JAM",
    "guyana": "GUY", "belize": "BLZ", "fiji": "FJI", "mauritius": "MUS",
    "panama": "PAN", "venezuela": "VEN", "australia": "AUS", "peru": "PER",
    "japan": "JPN", "dominican republic": "DOM", "cuba": "CUB",
    "puerto rico": "PRI", "grenada": "GRD", "haiti": "HTI",
    "nicaragua": "NIC", "guatemala": "GTM", "colombia": "COL",
    "suriname": "SUR", "united states": "USA", "south africa": "ZAF",
    "madagascar": "MDG", "mozambique": "MOZ", "kenya": "KEN",
    "seychelles": "SYC", "cambodia": "KHM", "india": "IND",
    "philippines": "PHL", "thailand": "THA", "taiwan": "TWN",
    "nepal": "NPL", "spain": "ESP", "united kingdom": "GBR",
    "germany": "DEU", "denmark": "DNK", "italy": "ITA",
    "the bahamas": "BHS", "bahamas": "BHS", "dominica": "DMA",
    "cayman islands": "CYM",
  };
  return codes[key] ?? null;
}

export default function DistilleryWorld({ distilleries, bottles }: { distilleries: D[]; bottles: B[] }) {
  const [selected, setSelected] = useState<{ code: string; name: string } | null>(null);
  const [selectedDistillery, setSelectedDistillery] = useState<string | null>(null);
  const [mode, setMode] = useState<"all" | "mine">("all");
  const [zoom, setZoom] = useState(2);
  const [focus, setFocus] = useState<{ lat: number; lng: number; zoom: number; token: string } | null>(null);

  const ownedCodes = useMemo(() => Array.from(new Set(bottles.map((b) => countryCode(b.country)).filter((v): v is string => !!v))), [bottles]);
  const countryOptions = useMemo(() => {
    const map = new Map<string, string>();
    distilleries.forEach((d) => map.set(d.country_code, d.country_name));
    return Array.from(map, ([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [distilleries]);
  const active = selected ? distilleries.filter((d) => d.country_code === selected.code && d.status === "active") : [];
  const closed = selected ? distilleries.filter((d) => d.country_code === selected.code && d.status === "closed") : [];
  const selectedBottles = selected ? bottles.filter((b) => countryCode(b.country) === selected.code) : [];
  const visibleDistilleries = distilleries.filter((d) => {
    const matchesCountry = !selected || d.country_code === selected.code;
    const matchesCollection = mode === "all" || ownedCodes.includes(d.country_code);
    return matchesCountry && matchesCollection;
  });
  const visibleMappedCount = visibleDistilleries.filter((d) => d.latitude !== null && d.longitude !== null).length;
  const visibleWithoutCoordinates = visibleDistilleries.length - visibleMappedCount;

  const onZoom = useCallback((value: number) => setZoom(value), []);
  const selectCountry = (code: string) => {
    const country = countryOptions.find((item) => item.code === code);
    if (country) {
      setSelected(country);
      setSelectedDistillery(null);
      const countryPoints = distilleries.filter((d) => d.country_code === code && d.latitude !== null && d.longitude !== null);
      if (countryPoints.length) {
        const lat = countryPoints.reduce((sum, d) => sum + (d.latitude as number), 0) / countryPoints.length;
        const lng = countryPoints.reduce((sum, d) => sum + (d.longitude as number), 0) / countryPoints.length;
        setFocus({ lat, lng, zoom: 5, token: code + "-" + Date.now() });
      } else {
        setFocus(null);
      }
    } else {
      setSelected(null);
      setSelectedDistillery(null);
      setFocus({ lat: 17, lng: -18, zoom: 2, token: "world-" + Date.now() });
    }
  };
  const focusDistillery = (d: D) => {
    setSelected({ code: d.country_code, name: d.country_name });
    setSelectedDistillery(d.id);
    if (d.latitude !== null && d.longitude !== null) {
      setFocus({ lat: d.latitude, lng: d.longitude, zoom: 15, token: d.id + Date.now() });
    }
  };
  const handleMapSelect = (d: MapDistillery) => {
    setSelected({ code: d.country_code, name: d.country_name });
    setSelectedDistillery(d.id);
  };

  return (
    <main className="shell world-shell">
      <SiteHeader active="/distillery-world" />

      <section className="world-intro">
        <div className="kicker">The geography of rum</div>
        <h1>Distillery World.</h1>
        <p className="lead">Explore rum-producing regions, discover active and historic distilleries, and compare their distillation traditions.</p>
      </section>

      <section className="world-map-card world-map-card-detailed">
        <div className="world-map-head">
          <div>
            <span className="kicker">Interactive world map</span>
            <p>Zoom in to street level · Drag to move · Select a distillery marker. Only sourced coordinates appear as markers.</p>
          </div>
          <div className="world-map-actions">
            <span className="world-zoom-level">Zoom {zoom.toFixed(1)}</span>
            <button type="button" onClick={() => setFocus({ lat: 17, lng: -18, zoom: 2, token: "world-" + Date.now() })}>World view</button>
          </div>
        </div>

        <div className="world-map-toolbar">
          <label htmlFor="world-country-select">Find a country</label>
          <select id="world-country-select" value={selected?.code ?? ""} onChange={(e) => selectCountry(e.target.value)}>
            <option value="">Select country…</option>
            {countryOptions.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
          </select>
          <div className="world-map-data-count" aria-live="polite">
            {visibleMappedCount} of {visibleDistilleries.length} distilleries mapped · {visibleWithoutCoordinates} without coordinates
          </div>
          <div className="world-filter-options">
            <button type="button" className={mode === "all" ? "selected" : ""} onClick={() => setMode("all")}>All distilleries</button>
            <button type="button" className={mode === "mine" ? "selected" : ""} onClick={() => setMode("mine")}>My bottles <b>{bottles.length}</b></button>
          </div>
        </div>

        <div className="world-leaflet-frame">
          <DistilleryMap
            distilleries={visibleDistilleries}
            focus={focus}
            onSelect={handleMapSelect}
            onZoom={onZoom}
          />
        </div>
        <div className="world-map-legend">
          <span><i className="legend-active" /> Active distillery</span>
          <span><i className="legend-closed" /> Closed distillery</span>
          <span>Satellite imagery © Esri · Distillery data curated by Rum Collection</span>
        </div>
      </section>

      <section className="world-results" aria-live="polite">
        {!selected ? (
          <div className="world-empty">
            <span className="kicker">Choose a country or map marker</span>
            <h2>Discover its distilleries.</h2>
            <p>Select a country from the search above or tap a marker on the map to inspect the distillery directory.</p>
          </div>
        ) : (
          <>
            <div className="world-country-title">
              <div>
                <span className="kicker">Selected country</span>
                <h2>{selected.name}</h2>
                <p className="world-country-bottles">{selectedBottles.length} bottles from your collection</p>
              </div>
              <span className="world-country-code">{selected.code}</span>
            </div>
            <div className="world-counts">
              <div><strong>{active.length}</strong><span>Active distilleries</span></div>
              <div><strong>{closed.length}</strong><span>Closed distilleries</span></div>
            </div>
            <div className="world-distillery-columns">
              <section>
                <h3><i className="status-dot active-dot" /> Active distilleries</h3>
                {active.length ? active.map((d) => <Card key={d.id} d={d} onFocus={focusDistillery} selected={selectedDistillery === d.id} />) : <p className="world-no-data">No entries currently verified for this country.</p>}
              </section>
              <section>
                <h3><i className="status-dot closed-dot" /> Closed distilleries</h3>
                {closed.length ? closed.map((d) => <Card key={d.id} d={d} onFocus={focusDistillery} selected={selectedDistillery === d.id} />) : <p className="world-no-data">No historic closed distilleries recorded.</p>}
              </section>
            </div>
          </>
        )}
      </section>
      <footer className="footer">RUM COLLECTION · Distillery directory · Entries are progressively researched and verified.</footer>
    </main>
  );
}

function Card({ d, onFocus, selected }: { d: D; onFocus: (d: D) => void; selected: boolean }) {
  return (
    <article className={"world-distillery-card" + (selected ? " is-selected" : "")}>
      <div className="world-distillery-top">
        <h4><Link href={`/distillery-world/${d.id}`} className="world-distillery-name-link">{d.name}</Link></h4>
        {(d.address || d.location) && <span>{d.address || d.location}</span>}
      </div>
      {d.latitude !== null && d.longitude !== null && (
        <button type="button" className="world-focus-button" onClick={() => onFocus(d)}>Zoom to distillery ↗</button>
      )}
      {d.coordinate_precision && <small>Coordinate precision: {d.coordinate_precision}</small>}
      {d.coordinates_source_url && <a href={d.coordinates_source_url} target="_blank" rel="noreferrer">Coordinate source ↗</a>}
      <div className="world-distillation"><span>Distillation type</span><strong>{d.distillation_types.length ? d.distillation_types.join(" · ") : "Not yet verified"}</strong></div>
      {d.raw_material && <div className="world-distillation"><span>Raw material</span><strong>{d.raw_material}</strong></div>}
      {d.notes && <p>{d.notes}</p>}
      {d.source_url && <a href={d.source_url} target="_blank" rel="noreferrer">Source: {d.source_name ?? "Reference"} ↗</a>}
    </article>
  );
}
