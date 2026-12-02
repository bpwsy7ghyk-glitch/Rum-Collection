"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import Link from "next/link";

export type MapDistillery = {
  id: string;
  name: string;
  country_code: string;
  country_name: string;
  status: "active" | "closed";
  distillation_types: string[];
  latitude: number | null;
  longitude: number | null;
  coordinate_precision?: string | null;
};

function MapController({ focus, onZoom }: {
  focus: { lat: number; lng: number; zoom: number; token: string } | null;
  onZoom: (zoom: number) => void;
}) {
  const map = useMap();

  // Move only when an explicit focus request changes; ordinary React renders
  // (including marker/filter updates) must never reset the user's map position.
  useEffect(() => {
    if (focus) {
      map.flyTo([focus.lat, focus.lng], focus.zoom, {
        animate: true,
        duration: 0.85,
        easeLinearity: 0.25,
      });
    }
  }, [focus?.token, map]);

  useEffect(() => {
    const update = () => onZoom(map.getZoom());
    map.on("zoomend", update);
    update();
    return () => { map.off("zoomend", update); };
  }, [map, onZoom]);

  return null;
}

export default function DistilleryMap({
  distilleries, focus, onSelect, onZoom,
}: {
  distilleries: MapDistillery[];
  focus: { lat: number; lng: number; zoom: number; token: string } | null;
  onSelect: (d: MapDistillery) => void;
  onZoom: (zoom: number) => void;
}) {
  const center: LatLngExpression = [17, -18];
  const mapped = distilleries.filter((d) => d.latitude !== null && d.longitude !== null);

  return (
    <MapContainer
      center={center}
      zoom={2}
      minZoom={2}
      maxZoom={19}
      zoomSnap={0.25}
      zoomDelta={0.5}
      wheelPxPerZoomLevel={100}
      scrollWheelZoom
      zoomAnimation
      fadeAnimation
      markerZoomAnimation
      inertia
      inertiaDeceleration={3000}
      zoomControl={false}
      worldCopyJump={false}
      preferCanvas
      className="distillery-leaflet-map"
    >
      {/* CARTO provides a visual fallback if an OpenStreetMap tile fails to load. */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        maxZoom={20}
        keepBuffer={4}
        updateWhenIdle
        updateWhenZooming={false}
      />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        keepBuffer={4}
        updateWhenIdle
        updateWhenZooming={false}
      />
      <ZoomControl position="topright" />
      <MapController focus={focus} onZoom={onZoom} />
      {mapped.map((d) => (
        <CircleMarker
          key={d.id}
          center={[d.latitude as number, d.longitude as number]}
          radius={7}
          pathOptions={{
            color: "#211b12",
            weight: d.coordinate_precision === "locality" || d.coordinate_precision === "region" || d.coordinate_precision === "approximate" ? 2.5 : 2,
            dashArray: d.coordinate_precision === "locality" || d.coordinate_precision === "region" || d.coordinate_precision === "approximate" ? "3 3" : undefined,
            fillColor: d.status === "active" ? "#e0a83f" : "#b86f64",
            fillOpacity: 0.96,
          }}
          eventHandlers={{ click: () => onSelect(d) }}
        >
          <Popup>
            <div className="distillery-map-popup">
              <strong><Link href={`/distillery-world/${d.id}`}>{d.name}</Link></strong>
              <span>{d.country_name} · {d.status === "active" ? "Active" : "Closed"} · {d.coordinate_precision === "locality" || d.coordinate_precision === "region" || d.coordinate_precision === "approximate" ? "Approximate city location" : "Facility location"}</span>
              {d.distillation_types.length > 0 && <small>{d.distillation_types.join(" · ")}</small>}
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
