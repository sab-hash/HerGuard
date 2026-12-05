"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import type { Locale, SupportOrganization } from "@/types/domain";

interface SupportMapProps {
  organizations: SupportOrganization[];
  locale: Locale;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function SupportMap({
  organizations,
  locale,
  selectedId,
  onSelect,
}: SupportMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView([9.01, 38.76], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    organizations.forEach((org) => {
      const isVerified = org.verification_status === "verified";
      const isSelected = org.id === selectedId;

      const marker = L.circleMarker([org.latitude, org.longitude], {
        radius: isSelected ? 11 : 8,
        color: isVerified ? "#065f46" : "#b45309",
        fillColor: isVerified ? "#10b981" : "#f59e0b",
        fillOpacity: 0.85,
        weight: isSelected ? 3 : 2,
      });

      const popupEl = document.createElement("div");
      const titleEl = document.createElement("strong");
      titleEl.textContent = locale === "am" && org.name_am ? org.name_am : org.name;
      const metaEl = document.createElement("div");
      metaEl.style.fontSize = "12px";
      metaEl.style.marginTop = "4px";
      metaEl.textContent = `${org.city} • ${
        isVerified ? "Verified" : "Unverified / Pending"
      }`;
      popupEl.appendChild(titleEl);
      popupEl.appendChild(metaEl);

      marker.bindPopup(popupEl);
      marker.on("click", () => onSelect(org.id));
      marker.addTo(group);

      if (isSelected) {
        map.setView([org.latitude, org.longitude], 11, { animate: true });
        marker.openPopup();
      }
    });
  }, [organizations, locale, selectedId, onSelect]);

  return (
    <div
      ref={containerRef}
      className="h-80 w-full rounded-xl border border-slate-200 z-0"
      aria-label="Support services map"
    />
  );
}
