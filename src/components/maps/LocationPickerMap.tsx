"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";

interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  onSelect: (lat: number, lng: number) => void;
  height?: number;
  label?: string;
  sublabel?: string;
}

function createPinIcon() {
  return L.divIcon({
    className: "rainwise-map-pin",
    html: `<div style="position:relative;width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 3px 6px rgba(16,43,53,0.35));">
        <path d="M14 1C6.82 1 1 6.82 1 14C1 23.25 14 35 14 35C14 35 27 23.25 27 14C27 6.82 21.18 1 14 1Z" fill="#0D9488" stroke="#102B35" stroke-width="2"/>
        <circle cx="14" cy="14" r="5" fill="#FFFFFF"/>
      </svg>
    </div>`,
    iconSize: [28, 36],
    iconAnchor: [14, 35],
    popupAnchor: [0, -32],
    tooltipAnchor: [0, -30],
  });
}

function buildPopupContent(label: string, lat: number, lng: number, sublabel?: string) {
  const safeLat = `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? "N" : "S"}`;
  const safeLng = `${Math.abs(lng).toFixed(4)}°${lng >= 0 ? "E" : "W"}`;
  return `
    <div style="font-family:Inter,system-ui,sans-serif;line-height:1.4;min-width:150px;">
      <div style="font-size:13px;font-weight:700;color:#102B35;">${label}</div>
      ${sublabel ? `<div style="font-size:11px;color:#0F766E;margin-top:2px;">${sublabel}</div>` : ""}
      <div style="font-size:11px;color:#475569;margin-top:3px;">${safeLat}, ${safeLng}</div>
    </div>
  `;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  zoom = 11,
  onSelect,
  height = 320,
  label = "Selected Location",
  sublabel,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  const lastViewRef = useRef<{ lat: number; lng: number; zoom: number }>({
    lat: latitude,
    lng: longitude,
    zoom,
  });

  // Always call latest onSelect handler inside Leaflet listener
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    const marker = L.marker([latitude, longitude], {
      icon: createPinIcon(),
      title: label,
      alt: label,
    }).addTo(map);

    marker.bindTooltip(label, { direction: "top", permanent: false });
    marker.bindPopup(buildPopupContent(label, latitude, longitude, sublabel));
    marker.openPopup();

    map.on("click", (e: L.LeafletMouseEvent) => {
      const lat = Math.round(e.latlng.lat * 10000) / 10000;
      const lng = Math.round(e.latlng.lng * 10000) / 10000;
      onSelectRef.current(lat, lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure map tiles fill container accurately across desktop/tablet/mobile resizes
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync marker position, popup, tooltip, and smooth pan/zoom whenever location changes
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    marker.setLatLng([latitude, longitude]);
    marker.unbindTooltip();
    marker.bindTooltip(label, { direction: "top", permanent: false });
    marker.unbindPopup();
    marker.bindPopup(buildPopupContent(label, latitude, longitude, sublabel));

    const prev = lastViewRef.current;
    const moved =
      Math.abs(prev.lat - latitude) > 0.0001 ||
      Math.abs(prev.lng - longitude) > 0.0001 ||
      prev.zoom !== zoom;

    if (moved) {
      map.flyTo([latitude, longitude], zoom, {
        animate: true,
        duration: 0.75,
      });
      marker.openPopup();
      lastViewRef.current = { lat: latitude, lng: longitude, zoom };
    }
  }, [latitude, longitude, zoom, label, sublabel]);

  return (
    <div
      ref={containerRef}
      style={{ height, width: "100%" }}
      aria-label={`Interactive map centered on ${label}`}
      className="rounded-xl border border-[#CBDAD7] overflow-hidden bg-[#E9F2F0]"
    />
  );
}
