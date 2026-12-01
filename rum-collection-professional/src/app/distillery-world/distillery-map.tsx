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
};

function MapController({ focus, onZoom }: {
  focus: { lat: number; lng: number; zoom: number; token: string } | null;
  onZoom: (zoom: number) => void;
}) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], focus.zoom, { duration: 1.1 });
  }, [focus, map]);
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
      scrollWheelZoom
      zoomControl={false}
      worldCopyJump
      preferCanvas
      className="distillery-leaflet-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        subdomains="abc"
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
            weight: 2,
            fillColor: d.status === "active" ? "#d4a85f" : "#a77d76",
            fillOpacity: 0.96,
          }}
          eventHandlers={{ click: () => onSelect(d) }}
        >
          <Popup>
            <div className="distillery-map-popup">
              <strong><Link href={`/distillery-world/${d.id}`}>{d.name}</Link></strong>
              <span>{d.country_name} · {d.status === "active" ? "Active" : "Closed"}</span>
              {d.distillation_types.length > 0 && <small>{d.distillation_types.join(" · ")}</small>}
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
