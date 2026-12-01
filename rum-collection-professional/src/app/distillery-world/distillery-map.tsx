"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import type { LatLngExpression, Map as LeafletMap } from "leaflet";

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
      maxZoom={20}
      scrollWheelZoom
      zoomControl={false}
      worldCopyJump
      preferCanvas
      className="distillery-leaflet-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        maxZoom={20}
        subdomains="abcd"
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
              <strong>{d.name}</strong>
              <span>{d.country_name} · {d.status === "active" ? "Active" : "Closed"}</span>
              {d.distillation_types.length > 0 && <small>{d.distillation_types.join(" · ")}</small>}
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
