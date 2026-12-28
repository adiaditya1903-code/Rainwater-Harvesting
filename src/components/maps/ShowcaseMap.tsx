"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import {
  Building2,
  GraduationCap,
  Home,
  Landmark,
  MapPin,
  Search,
  Sprout,
  ArrowRight,
  Info,
} from "lucide-react";
import { INDIAN_LOCATIONS } from "@/lib/rainfall/datasets";
import { findNearestLocation } from "@/lib/rainfall/service";
import { Badge } from "@/components/ui";

export type DemoMarkerCategory =
  | "residential"
  | "education"
  | "commercial"
  | "farm"
  | "public";

interface DemoLocationMarker {
  id: string;
  title: string;
  category: DemoMarkerCategory;
  categoryLabel: string;
  city: string;
  latitude: number;
  longitude: number;
  color: string;
  usefulness: string;
}

/**
 * Explicitly illustrative demonstration markers (not real verified installations).
 */
const DEMO_MARKERS: DemoLocationMarker[] = [
  {
    id: "demo-res-1",
    title: "Independent Home — Illustration",
    category: "residential",
    categoryLabel: "Residential Building",
    city: "Bengaluru",
    latitude: 12.9716,
    longitude: 77.5946,
    color: "#0D9488",
    usefulness:
      "Rooftop runoff routed via first-flush diverters to covered sumps or overhead tanks can supplement gardening, flushing, and non-potable household demand.",
  },
  {
    id: "demo-edu-1",
    title: "Educational Campus — Illustration",
    category: "education",
    categoryLabel: "School / College",
    city: "Mysuru",
    latitude: 12.2958,
    longitude: 76.6394,
    color: "#0284C7",
    usefulness:
      "Large academic roof spans capture substantial monsoon volume for washroom flushing, landscape irrigation, and student sustainability awareness.",
  },
  {
    id: "demo-com-1",
    title: "Office / Commercial Roof — Illustration",
    category: "commercial",
    categoryLabel: "Commercial Building",
    city: "Pune",
    latitude: 18.5204,
    longitude: 73.8567,
    color: "#102B35",
    usefulness:
      "Wide flat RCC or metal roofs enable centralized filtration and storage for cooling towers, housekeeping, and controlled stormwater peak reduction.",
  },
  {
    id: "demo-farm-1",
    title: "Agricultural Plot — Illustration",
    category: "farm",
    categoryLabel: "Farm",
    city: "Hubballi-Dharwad",
    latitude: 15.3647,
    longitude: 75.124,
    color: "#D97706",
    usefulness:
      "Catchment runoff stored in lined farm ponds helps bridge mid-season dry spells for supplemental irrigation and livestock water resilience.",
  },
  {
    id: "demo-pub-1",
    title: "Civic / Public Facility — Illustration",
    category: "public",
    categoryLabel: "Public Building",
    city: "Hyderabad",
    latitude: 17.385,
    longitude: 78.4867,
    color: "#7C3AED",
    usefulness:
      "Municipal halls, libraries, and transit hubs can pair rooftop collection with filtered groundwater recharge pits to demonstrate public stewardship.",
  },
  {
    id: "demo-res-2",
    title: "Coastal Residence — Illustration",
    category: "residential",
    categoryLabel: "Residential Building",
    city: "Mangaluru",
    latitude: 12.9141,
    longitude: 74.856,
    color: "#0D9488",
    usefulness:
      "Heavy monsoon rainfall makes well-planned overflow routing and recharge pits especially valuable alongside covered domestic storage.",
  },
  {
    id: "demo-pub-2",
    title: "Public Park Pavilion — Illustration",
    category: "public",
    categoryLabel: "Public Building",
    city: "Chennai",
    latitude: 13.0827,
    longitude: 80.2707,
    color: "#7C3AED",
    usefulness:
      "Capturing Northeast monsoon showers supports park irrigation and helps reduce localized waterlogging around civic spaces.",
  },
];

const CATEGORY_META: {
  id: DemoMarkerCategory | "all";
  label: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All Examples", color: "#102B35", icon: MapPin },
  { id: "residential", label: "Residential", color: "#0D9488", icon: Home },
  { id: "education", label: "Schools & Colleges", color: "#0284C7", icon: GraduationCap },
  { id: "commercial", label: "Commercial", color: "#102B35", icon: Building2 },
  { id: "farm", label: "Farms", color: "#D97706", icon: Sprout },
  { id: "public", label: "Public Buildings", color: "#7C3AED", icon: Landmark },
];

export default function ShowcaseMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userPinRef = useRef<L.CircleMarker | null>(null);

  const [filter, setFilter] = useState<DemoMarkerCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMarker, setSelectedMarker] = useState<DemoLocationMarker>(DEMO_MARKERS[0]);
  const [pickedPoint, setPickedPoint] = useState<{
    lat: number;
    lng: number;
    nearestCity: string;
    distanceKm: number;
    annualMm?: number;
  } | null>(null);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  const visibleMarkers = useMemo(
    () => (filter === "all" ? DEMO_MARKERS : DEMO_MARKERS.filter((m) => m.category === filter)),
    [filter]
  );

  // Initialize Leaflet map once on client
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [15.5, 76.5],
      zoom: 6,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    markersLayerRef.current = layer;

    map.on("click", (e: L.LeafletMouseEvent) => {
      const lat = Math.round(e.latlng.lat * 10000) / 10000;
      const lng = Math.round(e.latlng.lng * 10000) / 10000;
      const nearest = findNearestLocation(lat, lng);

      if (userPinRef.current) {
        userPinRef.current.setLatLng([lat, lng]);
      } else {
        userPinRef.current = L.circleMarker([lat, lng], {
          radius: 8,
          fillColor: "#FFFFFF",
          color: "#0D9488",
          weight: 3,
          fillOpacity: 1,
        }).addTo(map);
      }

      userPinRef.current
        .bindPopup(
          `<div style="font-size:12px;line-height:1.45"><strong>Selected Point</strong><br/>${lat.toFixed(4)}, ${lng.toFixed(4)}<br/><span style="color:#0F766E">Nearest ref. city: ${nearest.location.city} (~${nearest.distanceKm} km)</span></div>`
        )
        .openPopup();

      setPickedPoint({
        lat,
        lng,
        nearestCity: nearest.location.city,
        distanceKm: nearest.distanceKm,
        annualMm: nearest.dataset?.annualRainfallMm,
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userPinRef.current = null;
    };
  }, []);

  // Render filtered demonstration markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const marker of visibleMarkers) {
      const circle = L.circleMarker([marker.latitude, marker.longitude], {
        radius: 10,
        fillColor: marker.color,
        color: "#FFFFFF",
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const popupHtml = `
        <div style="max-width:230px;font-family:Inter,system-ui,sans-serif;line-height:1.45">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:${marker.color};margin-bottom:2px">
            ${marker.categoryLabel} • Demo Example
          </div>
          <div style="font-size:13px;font-weight:700;color:#102B35;margin-bottom:4px">
            ${marker.city}
          </div>
          <div style="font-size:11.5px;color:#475569">
            ${marker.usefulness}
          </div>
        </div>
      `;

      circle.bindPopup(popupHtml);
      circle.bindTooltip(`${marker.city} — ${marker.categoryLabel}`, {
        direction: "top",
        offset: [0, -8],
      });
      circle.on("click", () => {
        setSelectedMarker(marker);
      });

      circle.addTo(layer);
    }
  }, [visibleMarkers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchStatus(null);
      return;
    }

    const match = INDIAN_LOCATIONS.find(
      (loc) =>
        loc.city.toLowerCase().includes(q) || loc.state.toLowerCase().includes(q)
    );

    if (match && mapRef.current) {
      mapRef.current.setView([match.latitude, match.longitude], 10, {
        animate: true,
      });
      const nearest = findNearestLocation(match.latitude, match.longitude);
      if (userPinRef.current) {
        userPinRef.current.setLatLng([match.latitude, match.longitude]);
      } else {
        userPinRef.current = L.circleMarker([match.latitude, match.longitude], {
          radius: 8,
          fillColor: "#FFFFFF",
          color: "#0D9488",
          weight: 3,
          fillOpacity: 1,
        }).addTo(mapRef.current);
      }
      userPinRef.current
        .bindPopup(
          `<div style="font-size:12px"><strong>${match.city}, ${match.state}</strong><br/>Reference normal: ${nearest.dataset?.annualRainfallMm ?? "—"} mm/yr</div>`
        )
        .openPopup();
      setPickedPoint({
        lat: match.latitude,
        lng: match.longitude,
        nearestCity: match.city,
        distanceKm: 0,
        annualMm: nearest.dataset?.annualRainfallMm,
      });
      setSearchStatus(`Centered on ${match.city}, ${match.state}.`);
      return;
    }

    setSearchStatus(
      "City not found in quick list. Click anywhere on the map to select coordinates."
    );
  };

  return (
    <div className="space-y-5">
      {/* Search + Category Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <form onSubmit={handleSearch} className="flex items-center gap-2 sm:max-w-md w-full">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city (e.g. Bengaluru, Pune, Chennai)..."
              aria-label="Search location on map"
              className="w-full rounded-xl border border-[#CBDAD7] bg-white pl-10 pr-3 py-2.5 text-sm text-[#102B35] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#102B35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#193E4C] transition-colors cursor-pointer shrink-0"
          >
            Locate
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_META.map((cat) => {
            const Icon = cat.icon;
            const active = filter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[#102B35] bg-[#102B35] text-white"
                    : "border-[#CBDAD7] bg-white text-[#334155] hover:border-[#0D9488]"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? "#5EEAD4" : cat.color }}
                />
                <Icon className="h-3.5 w-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {searchStatus && (
        <p className="text-xs text-[#0F766E] font-medium">{searchStatus}</p>
      )}

      {/* Map + Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-[#DCE8E6] bg-white p-2.5 shadow-sm">
          <div
            ref={containerRef}
            className="h-[360px] sm:h-[420px] w-full rounded-xl overflow-hidden bg-[#E9F2F0]"
          />
          <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2 text-xs text-amber-950">
            <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <p>
              <strong>Map markers are demonstration examples, not verified installation locations.</strong>{" "}
              Click any marker to inspect use-case potential, or click anywhere on the map to pick coordinates.
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Selected Demonstration Marker Card */}
          <div className="flex-1 rounded-2xl border border-[#DCE8E6] bg-white p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: selectedMarker.color }}
                >
                  {selectedMarker.categoryLabel}
                </span>
                <Badge variant="amber">Demo Example</Badge>
              </div>
              <h3 className="text-lg font-bold text-[#102B35]">
                {selectedMarker.city}
              </h3>
              <p className="text-xs text-[#64748B] mb-3">
                {selectedMarker.latitude.toFixed(4)}°N, {selectedMarker.longitude.toFixed(4)}°E
              </p>
              <p className="text-sm text-[#475569] leading-relaxed">
                {selectedMarker.usefulness}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E8F0EE]">
              <Link
                href="/calculator"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E] transition-colors"
              >
                Estimate for This Region
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Selected Map Pin Readout */}
          <div className="rounded-2xl border border-[#DCE8E6] bg-[#102B35] text-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#CCFBF1]/80">
              Selected Map Point
            </p>
            {pickedPoint ? (
              <div className="mt-2 space-y-1 text-xs">
                <p className="text-sm font-bold text-white">
                  {pickedPoint.lat.toFixed(4)}°N, {pickedPoint.lng.toFixed(4)}°E
                </p>
                <p className="text-slate-300">
                  Nearest ref. city: <strong className="text-white">{pickedPoint.nearestCity}</strong>
                  {pickedPoint.distanceKm > 0 ? ` (~${pickedPoint.distanceKm} km)` : ""}
                </p>
                {pickedPoint.annualMm !== undefined && (
                  <p className="text-[#5EEAD4] font-medium">
                    Climatology normal: ~{pickedPoint.annualMm} mm/year
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Search a city or click anywhere on the OpenStreetMap canvas to view coordinates and the nearest reference rainfall station.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
