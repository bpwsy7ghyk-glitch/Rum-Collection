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

  useEffect(() => {
    if (focus) {
      map.flyTo([focus.lat, focus.lng], focus.zoom, {
        animate: true,
        duration: 1.1,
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
  const center: LatLngExpression = [18, -12];
  const mapped = distilleries.filter((d) => d.latitude !== null && d.longitude !== null);

  return (
    <MapContainer
      center={center}
      zoom={2.35}
      minZoom={2}
      maxZoom={19}
      zoomSnap={0.25}
      zoomDelta={0.5}
      wheelPxPerZoomLevel={85}
      scrollWheelZoom
      zoomAnimation
      fadeAnimation
      markerZoomAnimation
      inertia
      inertiaDeceleration={2200}
      zoomControl={false}
      worldCopyJump={false}
      preferCanvas
      className="distillery-leaflet-map"
    >
      <TileLayer
        attribution='Imagery &copy; <a href="https://www.esri.com/">Esri</a> · Sources: Esri, Maxar, Earthstar Geographics'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        maxZoom={19}
        keepBuffer={5}
        updateWhenIdle
        updateWhenZooming={false}
      />
      <TileLayer
        attribution='Labels &copy; <a href="https://www.esri.com/">Esri</a>'
        url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        maxZoom={19}
        opacity={0.72}
        pane="overlayPane"
      />
      <ZoomControl position="topright" />
      <MapController focus={focus} onZoom={onZoom} />
      {mapped.map((d) => (
        <>
          <CircleMarker
            key={d.id + "-halo"}
            center={[d.latitude as number, d.longitude as number]}
            radius={15}
            interactive={false}
            pathOptions={{
              color: d.status === "active" ? "#e5b45f" : "#bd8582",
              weight: 1,
              opacity: 0.42,
              fillColor: d.status === "active" ? "#e5b45f" : "#bd8582",
              fillOpacity: 0.2,
            }}
          />
          <CircleMarker
            key={d.id}
            center={[d.latitude as number, d.longitude as number]}
            radius={6.5}
            pathOptions={{
              className: d.status === "active" ? "distillery-marker-active" : "distillery-marker-closed",
              color: d.status === "active" ? "#fff0c8" : "#f1d8d5",
              weight: d.coordinate_precision === "locality" || d.coordinate_precision === "region" || d.coordinate_precision === "approximate" ? 2 : 1.8,
              dashArray: d.coordinate_precision === "locality" || d.coordinate_precision === "region" || d.coordinate_precision === "approximate" ? "3 3" : undefined,
              fillColor: d.status === "active" ? "#d69b3f" : "#a86f70",
              fillOpacity: 1,
              opacity: 1,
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
        </>
      ))}
    </MapContainer>
  );
}
