"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";

const pin = (html: string, size = 40) =>
  L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

const labelled = (bg: string, svg: string, label: string) =>
  L.divIcon({
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;transform:translateY(-6px)">
      <div style="width:44px;height:44px;border-radius:9999px;background:${bg};border:3px solid #fff;display:grid;place-items:center;box-shadow:0 12px 32px rgba(15,94,91,.18)">${svg}</div>
      <span style="font:800 13px 'Be Vietnam Pro',system-ui,sans-serif;background:#fff;color:#1c2a2a;padding:2px 8px;border-radius:9999px;white-space:nowrap;box-shadow:0 1px 2px rgba(28,42,42,.12)">${label}</span>
    </div>`,
    className: "",
    iconSize: [96, 72],
    iconAnchor: [48, 28],
  });

const truckIcon = labelled(
  "#0f5e5b",
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
  "Xe đang đến",
);
const homeIcon = labelled(
  "#f59e0b",
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1f1300" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
  "Nhà bạn",
);
const warehouseIcon = pin(
  `<div style="width:30px;height:30px;border-radius:8px;background:#0b4744;color:#fff;display:grid;place-items:center;font:800 12px 'Be Vietnam Pro',sans-serif;border:2px solid #fff">AV</div>`,
  30,
);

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
      <Polyline positions={route} pathOptions={{ color: "#0f5e5b", weight: 5, opacity: 0.9 }} />
      <Marker position={origin} icon={warehouseIcon} />
      <Marker position={destination} icon={homeIcon} />
      <Marker position={position} icon={truckIcon} />
    </MapContainer>
  );
}
