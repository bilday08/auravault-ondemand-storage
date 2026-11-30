"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";

const pin = (html: string, size = 40) =>
  L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

const truckIcon = pin(
  `<div style="width:44px;height:44px;border-radius:9999px;background:#f59e0b;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.3);border:3px solid #fff">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1f1300" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
  </div>`,
  44,
);
const warehouseIcon = pin(`<div style="width:30px;height:30px;border-radius:8px;background:#0f5e5b;color:#fff;display:grid;place-items:center;font:700 13px sans-serif;border:2px solid #fff">AV</div>`, 30);
const homeIcon = pin(`<div style="width:30px;height:30px;border-radius:9999px;background:#1d4ed8;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3)"></div>`, 30);

export default function TrackingMapInner({
  route,
  position,
  origin,
  destination,
}: {
  route: [number, number][];
  position: [number, number];
  origin: [number, number];
  destination: [number, number];
}) {
  const bounds = L.latLngBounds(route).pad(0.15);
  return (
    <MapContainer bounds={bounds} scrollWheelZoom={false} className="h-full w-full" attributionControl>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Polyline positions={route} pathOptions={{ color: "#0f5e5b", weight: 5, opacity: 0.75, dashArray: "8 8" }} />
      <Marker position={origin} icon={warehouseIcon} />
      <Marker position={destination} icon={homeIcon} />
      <Marker position={position} icon={truckIcon} />
    </MapContainer>
  );
}
