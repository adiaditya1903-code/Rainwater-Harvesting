"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import {
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  RotateCcw,
  Search,
  MapPin,
  Droplets,
  Layers,
  CloudRain,
  Container,
  Compass,
  Loader2,
  CheckCircle2,
  X,
} from "lucide-react";
import type { GisDistrict, GisTaluk, GisVillage } from "@/lib/gis/villages";
import { recommendStorageSystem } from "@/lib/rainfall/karnataka";
import { getDefaultRunoffCoefficient } from "@/lib/calculations/harvest";
import { formatLitres, formatNumber } from "@/lib/utils";
import type { RoofType } from "@/types";

interface DistrictGeoFeature extends GeoJSON.Feature {
  properties: { c: number; n: string };
}

interface TalukGeoFeature extends GeoJSON.Feature {
  properties: { c: number; n: string; d: number };
}

interface VillageGeoFeature extends GeoJSON.Feature {
  properties: { c: string; n: string; d: string; t: string; p: number | null; a: number | null };
}

interface GisSummary {
  totalDistricts: number;
  totalTaluks: number;
  totalVillages: number;
  inhabitedVillages: number;
  villagesWithVerifiedCoordinates: number;
  villagesWithOfficialPolygonBoundaries: number;
}

const KARNATAKA_CENTER: [number, number] = [14.85, 75.8];

function rainfallColor(mm: number): string {
  if (mm >= 2500) return "#0F766E";
  if (mm >= 1400) return "#0D9488";
  if (mm >= 900) return "#14B8A6";
  if (mm >= 700) return "#2DD4BF";
  return "#5EEAD4";
}

function suitableMethods(annualRainfallMm: number): string[] {
  if (annualRainfallMm >= 2000) {
    return [
      "Covered rooftop storage tank with high-capacity overflow pipe",
      "Multiple filtered groundwater recharge pits / trenches",
      "First-flush diverter + dual leaf/mesh filtration",
    ];
  }
  if (annualRainfallMm >= 900) {
    return [
      "Underground RCC sump or rooftop tank for seasonal use",
      "Overflow routing to a filtered recharge pit",
      "Contour bunding / small farm pond for agricultural plots",
    ];
  }
  return [
    "Covered rainwater storage tank to maximize every shower",
    "Lined farm pond / check dam to reduce evaporation loss",
    "Targeted recharge pit near permeable zones / borewells",
  ];
}

export default function KarnatakaGisMap({
  summary,
  districts,
}: {
  summary: GisSummary;
  districts: GisDistrict[];
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const districtLayerRef = useRef<L.GeoJSON | null>(null);
  const talukLayerRef = useRef<L.GeoJSON | null>(null);
  const villageLayerRef = useRef<L.GeoJSON | null>(null);
  const selectedPinRef = useRef<L.CircleMarker | null>(null);

  // Cached GeoJSONs in memory for zero re-fetching
  const districtGeoRef = useRef<GeoJSON.FeatureCollection | null>(null);
  const talukGeoRef = useRef<GeoJSON.FeatureCollection | null>(null);
  const villageGeoCacheRef = useRef<Map<string, GeoJSON.FeatureCollection>>(new Map());

  const [baseMap, setBaseMap] = useState<"dark" | "osm">("dark");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(7);
  const [loadingLayer, setLoadingLayer] = useState<string | null>(null);

  // Hierarchy selection state
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<string>("");
  const [taluks, setTaluks] = useState<GisTaluk[]>([]);
  const [selectedTalukCode, setSelectedTalukCode] = useState<string>("");
  const [villages, setVillages] = useState<GisVillage[]>([]);
  const [selectedVillage, setSelectedVillage] = useState<GisVillage | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GisVillage[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Live rainwater harvesting inputs
  const [roofArea, setRoofArea] = useState(100);
  const [roofType, setRoofType] = useState<RoofType>("concrete");

  const districtByCode = useMemo(
    () => new Map(districts.map((d) => [d.districtCode, d])),
    [districts]
  );

  const activeDistrict = selectedDistrictCode
    ? districtByCode.get(selectedDistrictCode) ?? null
    : null;
  const activeTaluk = useMemo(
    () => taluks.find((t) => t.talukCode === selectedTalukCode) ?? null,
    [taluks, selectedTalukCode]
  );

  // Live formula calculation Q = A × R × C
  const coeff = getDefaultRunoffCoefficient(roofType);
  const activeRainfall = selectedVillage?.annualRainfallMm ?? activeDistrict?.annualRainfallMm ?? 0;
  const harvestLitres =
    roofArea > 0 && activeRainfall > 0 ? Math.round(roofArea * activeRainfall * coeff) : 0;
  const storageRec = useMemo(
    () => recommendStorageSystem(harvestLitres, roofArea),
    [harvestLitres, roofArea]
  );

  // Render districts choropleth
  const renderDistrictLayer = useCallback(
    (geo: GeoJSON.FeatureCollection, highlightCode?: string) => {
      const map = mapRef.current;
      if (!map) return;
      if (districtLayerRef.current) {
        map.removeLayer(districtLayerRef.current);
      }

      const layer = L.geoJSON(geo, {
        style: (feat) => {
          const code = String((feat as DistrictGeoFeature)?.properties?.c ?? "");
          const d = districtByCode.get(code);
          const isSelected = highlightCode && code === highlightCode;
          return {
            color: isSelected ? "#CCFBF1" : "#1E4B59",
            weight: isSelected ? 2.5 : 1.1,
            fillColor: rainfallColor(d?.annualRainfallMm ?? 750),
            fillOpacity: highlightCode ? (isSelected ? 0.14 : 0.08) : 0.36,
          };
        },
        onEachFeature: (feat, lyr) => {
          const props = (feat as DistrictGeoFeature).properties;
          const code = String(props.c);
          const d = districtByCode.get(code);
          const tip = d
            ? `<strong>${d.name}</strong><br/>${d.talukCount} taluks • ${d.villageCount.toLocaleString("en-IN")} villages<br/>Ref. rainfall: ${d.annualRainfallMm} mm/yr`
            : props.n;
          lyr.bindTooltip(tip, { sticky: true, direction: "top" });
          lyr.on({
            mouseover: (e) => {
              const target = e.target as L.Path;
              target.setStyle({ weight: 2.2, color: "#CCFBF1", fillOpacity: 0.5 });
            },
            mouseout: (e) => {
              layer.resetStyle(e.target as L.Path);
            },
            click: () => {
              void selectDistrict(code);
            },
          });
        },
      }).addTo(map);

      districtLayerRef.current = layer;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [districtByCode]
  );

  // Render taluk boundaries inside selected district
  const renderTalukLayer = useCallback(
    async (distCode: string, highlightTalukCode?: string) => {
      const map = mapRef.current;
      if (!map) return;

      if (!talukGeoRef.current) {
        setLoadingLayer("Loading taluk boundaries…");
        const res = await fetch("/gis/karnataka-taluks.geojson");
        talukGeoRef.current = await res.json();
        setLoadingLayer(null);
      }

      if (talukLayerRef.current) {
        map.removeLayer(talukLayerRef.current);
        talukLayerRef.current = null;
      }

      const subset = {
        type: "FeatureCollection" as const,
        features: (talukGeoRef.current?.features ?? []).filter(
          (f) => String((f as TalukGeoFeature).properties?.d) === distCode
        ),
      };

      const layer = L.geoJSON(subset, {
        style: (feat) => {
          const code = String((feat as TalukGeoFeature).properties?.c ?? "");
          const isActive = highlightTalukCode && code === highlightTalukCode;
          return {
            color: isActive ? "#5EEAD4" : "#99F6E4",
            weight: isActive ? 2.5 : 1.2,
            fillColor: isActive ? "#0D9488" : "#102B35",
            fillOpacity: highlightTalukCode ? (isActive ? 0.14 : 0.08) : 0.22,
          };
        },
        onEachFeature: (feat, lyr) => {
          const props = (feat as TalukGeoFeature).properties;
          const code = String(props.c);
          lyr.bindTooltip(`<strong>${props.n}</strong> Taluk<br/>Click to load villages`, {
            sticky: true,
          });
          lyr.on("click", () => {
            void selectTaluk(code, distCode);
          });
        },
      }).addTo(map);

      talukLayerRef.current = layer;
      if (!highlightTalukCode && layer.getBounds().isValid()) {
        map.flyToBounds(layer.getBounds(), { padding: [28, 28], maxZoom: 10, duration: 0.7 });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Lazy-load and render official DataMeet village polygons for selected taluk
  const renderVillageLayer = useCallback(
    async (talukCode: string, highlightVillageCode?: string, flyToVillage = false) => {
      const map = mapRef.current;
      if (!map) return;

      let geo = villageGeoCacheRef.current.get(talukCode);
      if (!geo) {
        setLoadingLayer("Loading village boundaries…");
        const res = await fetch(`/gis/taluks/${talukCode}.geojson`);
        if (res.ok) {
          geo = (await res.json()) as GeoJSON.FeatureCollection;
          villageGeoCacheRef.current.set(talukCode, geo);
        }
        setLoadingLayer(null);
      }

      if (villageLayerRef.current) {
        map.removeLayer(villageLayerRef.current);
        villageLayerRef.current = null;
      }

      if (!geo) return;

      let highlightBounds: L.LatLngBounds | null = null;

      const layer = L.geoJSON(geo, {
        style: (feat) => {
          const c = String((feat as VillageGeoFeature).properties?.c ?? "");
          const isSelected = highlightVillageCode && c === highlightVillageCode;
          return {
            color: isSelected ? "#FFFFFF" : "#2DD4BF",
            weight: isSelected ? 2.8 : 0.85,
            fillColor: isSelected ? "#0D9488" : "#14B8A6",
            fillOpacity: isSelected ? 0.65 : 0.22,
          };
        },
        onEachFeature: (feat, lyr) => {
          const props = (feat as VillageGeoFeature).properties;
          const popLabel = props.p ? ` • Pop: ${props.p.toLocaleString("en-IN")}` : "";
          const areaLabel = props.a ? ` • Area: ${props.a} ha` : "";
          lyr.bindTooltip(
            `<strong>${props.n}</strong><br/>LGD: ${props.c}${popLabel}${areaLabel}`,
            { sticky: true }
          );
          lyr.on({
            mouseover: (e) => {
              const t = e.target as L.Path;
              if (props.c !== highlightVillageCode) {
                t.setStyle({ fillOpacity: 0.45, weight: 1.6, color: "#CCFBF1" });
              }
            },
            mouseout: (e) => {
              layer.resetStyle(e.target as L.Path);
            },
            click: () => {
              void selectVillageByCode(props.c);
            },
          });

          if (highlightVillageCode && props.c === highlightVillageCode && "getBounds" in lyr) {
            highlightBounds = (lyr as L.Polygon).getBounds();
          }
        },
      }).addTo(map);

      villageLayerRef.current = layer;

      if (flyToVillage && highlightBounds && (highlightBounds as L.LatLngBounds).isValid()) {
        map.flyToBounds(highlightBounds, { padding: [55, 55], maxZoom: 13, duration: 0.7 });
      } else if (!highlightVillageCode && layer.getBounds().isValid()) {
        map.flyToBounds(layer.getBounds(), { padding: [26, 26], maxZoom: 11, duration: 0.7 });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Selection handlers
  const selectDistrict = useCallback(
    async (distCode: string) => {
      setSelectedDistrictCode(distCode);
      setSelectedTalukCode("");
      setSelectedVillage(null);
      setVillages([]);

      if (villageLayerRef.current && mapRef.current) {
        mapRef.current.removeLayer(villageLayerRef.current);
        villageLayerRef.current = null;
      }
      if (selectedPinRef.current && mapRef.current) {
        mapRef.current.removeLayer(selectedPinRef.current);
        selectedPinRef.current = null;
      }

      if (!distCode) {
        if (talukLayerRef.current && mapRef.current) {
          mapRef.current.removeLayer(talukLayerRef.current);
          talukLayerRef.current = null;
        }
        setTaluks([]);
        if (districtGeoRef.current) renderDistrictLayer(districtGeoRef.current);
        mapRef.current?.flyTo(KARNATAKA_CENTER, 7, { duration: 0.7 });
        return;
      }

      if (districtGeoRef.current) renderDistrictLayer(districtGeoRef.current, distCode);

      const res = await fetch(`/api/karnataka/gis?district=${distCode}`);
      if (res.ok) {
        const data = await res.json();
        setTaluks(data.taluks ?? []);
      }
      await renderTalukLayer(distCode);
    },
    [renderDistrictLayer, renderTalukLayer]
  );

  const selectTaluk = useCallback(
    async (talukCode: string, explicitDistrictCode?: string) => {
      const distCode = explicitDistrictCode || selectedDistrictCode;
      setSelectedTalukCode(talukCode);
      setSelectedVillage(null);

      if (!talukCode) {
        if (villageLayerRef.current && mapRef.current) {
          mapRef.current.removeLayer(villageLayerRef.current);
          villageLayerRef.current = null;
        }
        setVillages([]);
        if (distCode) await renderTalukLayer(distCode);
        return;
      }

      if (distCode) await renderTalukLayer(distCode, talukCode);

      const res = await fetch(`/api/karnataka/gis?taluk=${talukCode}`);
      if (res.ok) {
        const data = await res.json();
        setVillages(data.villages ?? []);
      }
      await renderVillageLayer(talukCode);
    },
    [selectedDistrictCode, renderTalukLayer, renderVillageLayer]
  );

  const selectVillageByCode = useCallback(
    async (villageCode: string, jumpFromSearch = false) => {
      const res = await fetch(`/api/karnataka/gis?village=${villageCode}`);
      if (!res.ok) return;
      const data = await res.json();
      const v: GisVillage = data.village;
      if (!v) return;

      setSelectedVillage(v);
      setSelectedDistrictCode(v.districtCode);
      setSelectedTalukCode(v.talukCode);
      setShowDropdown(false);

      if (jumpFromSearch) {
        const [tRes, vRes] = await Promise.all([
          fetch(`/api/karnataka/gis?district=${v.districtCode}`),
          fetch(`/api/karnataka/gis?taluk=${v.talukCode}`),
        ]);
        if (tRes.ok) setTaluks((await tRes.json()).taluks ?? []);
        if (vRes.ok) setVillages((await vRes.json()).villages ?? []);
      }

      if (districtGeoRef.current) renderDistrictLayer(districtGeoRef.current, v.districtCode);
      await renderTalukLayer(v.districtCode, v.talukCode);
      await renderVillageLayer(v.talukCode, v.code, true);

      const map = mapRef.current;
      if (map && v.lat !== null && v.lng !== null) {
        if (selectedPinRef.current) map.removeLayer(selectedPinRef.current);
        selectedPinRef.current = L.circleMarker([v.lat, v.lng], {
          radius: 7,
          fillColor: "#CCFBF1",
          color: "#102B35",
          weight: 2.5,
          fillOpacity: 0.95,
        })
          .bindTooltip(`${v.name} (${v.talukName})`, { direction: "top" })
          .addTo(map);

        if (!v.hasPolygon) {
          map.flyTo([v.lat, v.lng], 13, { duration: 0.7 });
        }
      }
    },
    [renderDistrictLayer, renderTalukLayer, renderVillageLayer]
  );

  // Initialize Leaflet map once with high-performance Canvas renderer
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: KARNATAKA_CENTER,
      zoom: 7,
      minZoom: 6,
      maxZoom: 16,
      preferCanvas: true,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    const darkUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    const tile = L.tileLayer(darkUrl, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = tile;
    mapRef.current = map;

    map.on("zoomend", () => setCurrentZoom(map.getZoom()));

    // Load 31-district GeoJSON immediately (only 296 KB!)
    setLoadingLayer("Loading Karnataka boundaries…");
    fetch("/gis/karnataka-districts.geojson")
      .then((r) => r.json())
      .then((geo) => {
        districtGeoRef.current = geo;
        renderDistrictLayer(geo);
        setLoadingLayer(null);
      })
      .catch(() => setLoadingLayer(null));

    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }));
    observer.observe(mapElRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch basemap cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const url =
      baseMap === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const attr =
      baseMap === "dark"
        ? '&copy; OpenStreetMap &copy; CARTO'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    tileLayerRef.current = L.tileLayer(url, { attribution: attr, maxZoom: 19 }).addTo(map);
    tileLayerRef.current.bringToBack();
  }, [baseMap]);

  // Debounced instant search across ALL 30,775 official villages
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const params = new URLSearchParams({ q, limit: "25" });
        if (selectedDistrictCode) params.set("district", selectedDistrictCode);
        if (selectedTalukCode) params.set("taluk", selectedTalukCode);
        const res = await fetch(`/api/karnataka/gis?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.villages ?? []);
          setShowDropdown(true);
        }
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedDistrictCode, selectedTalukCode]);

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      await wrapperRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
    setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 150);
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const currentLevelLabel = selectedVillage
    ? "Village Level"
    : selectedTalukCode
      ? "Taluk Level"
      : selectedDistrictCode
        ? "District Level"
        : "State Level";

  return (
    <div
      ref={wrapperRef}
      className={`rounded-3xl border border-white/10 bg-[#0B1F27] text-white overflow-hidden shadow-2xl ${
        isFullscreen ? "fixed inset-0 z-[999] rounded-none flex flex-col" : ""
      }`}
    >
      {/* Top Command Bar */}
      <div className="border-b border-white/10 bg-[#102B35] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-3 py-1 font-semibold text-white">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            {currentLevelLabel}
          </span>
          <span className="text-[#CCFBF1]/90">
            <strong>{summary.totalDistricts}</strong> Districts •{" "}
            <strong>{summary.totalTaluks}</strong> Taluks •{" "}
            <strong>{summary.totalVillages.toLocaleString("en-IN")}</strong> Official Villages
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/15 bg-black/20 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setBaseMap("dark")}
              className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                baseMap === "dark" ? "bg-[#0D9488] text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Dark GIS
            </button>
            <button
              type="button"
              onClick={() => setBaseMap("osm")}
              className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                baseMap === "osm" ? "bg-[#0D9488] text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              OSM
            </button>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen map" : "Enter fullscreen map"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/15 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Full Screen"}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Map + Sidebar */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 ${isFullscreen ? "flex-1 min-h-0" : ""}`}>
        {/* Interactive Map Area */}
        <div className={`relative lg:col-span-8 ${isFullscreen ? "h-full" : "h-[460px] sm:h-[580px]"}`}>
          <div ref={mapElRef} className="h-full w-full bg-[#09181E]" />

          {/* Floating Search Bar */}
          <div className="absolute top-3 left-3 right-14 sm:right-auto sm:w-80 z-[450]">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any of 30,775 villages..."
                aria-label="Search Karnataka village by name or LGD code"
                className="w-full rounded-xl border border-white/20 bg-[#102B35]/95 backdrop-blur pl-9 pr-9 py-2.5 text-sm text-white placeholder:text-slate-400 shadow-lg focus:border-[#5EEAD4] focus:outline-none"
              />
              {searching ? (
                <Loader2 className="h-4 w-4 text-[#5EEAD4] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setShowDropdown(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            {showDropdown && searchResults.length > 0 && (
              <ul className="mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-white/15 bg-[#102B35]/98 backdrop-blur shadow-2xl divide-y divide-white/10">
                {searchResults.map((v) => (
                  <li key={v.code}>
                    <button
                      type="button"
                      onClick={() => void selectVillageByCode(v.code, true)}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#0D9488]/30 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-white">{v.name}</p>
                      <p className="text-[11px] text-[#CCFBF1]/80">
                        {v.talukName} Taluk • {v.districtName} • {v.annualRainfallMm} mm/yr
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Floating Map Zoom / Reset Controls */}
          <div className="absolute top-3 right-3 z-[450] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#102B35]/95 text-white hover:bg-[#0D9488] transition-colors cursor-pointer shadow-lg"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#102B35]/95 text-white hover:bg-[#0D9488] transition-colors cursor-pointer shadow-lg"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void selectDistrict("")}
              aria-label="Reset view to Karnataka state"
              title="Reset to Karnataka"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#102B35]/95 text-white hover:bg-[#0D9488] transition-colors cursor-pointer shadow-lg"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Loading Pill */}
          {loadingLayer && (
            <div className="absolute bottom-14 left-3 z-[450] inline-flex items-center gap-2 rounded-full bg-[#102B35]/95 border border-[#5EEAD4]/40 px-3.5 py-1.5 text-xs text-[#CCFBF1] shadow-lg">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5EEAD4]" />
              {loadingLayer}
            </div>
          )}

          {/* Legend */}
          <div className="absolute bottom-3 left-3 z-[450] rounded-xl border border-white/15 bg-[#102B35]/90 backdrop-blur px-3 py-2 text-[10px] text-slate-200 hidden sm:block">
            <p className="font-semibold text-[#CCFBF1] mb-1">
              Annual Rainfall Normal (Zoom {currentZoom})
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-[#5EEAD4]" />&lt;700mm</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-[#2DD4BF]" />700–900</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-[#14B8A6]" />900–1400</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-[#0D9488]" />1400–2500</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-[#0F766E]" />&gt;2500</span>
            </div>
          </div>
        </div>

        {/* Right Side Hierarchical Selector + Rainwater Harvesting Panel */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#102B35] p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[620px]">
          {/* State -> District -> Taluk -> Village Selector */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5EEAD4]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>State → District → Taluk → Village</span>
            </div>

            <div>
              <label htmlFor="gis-district" className="block text-[11px] text-slate-300 mb-1">
                District (31)
              </label>
              <select
                id="gis-district"
                value={selectedDistrictCode}
                onChange={(e) => void selectDistrict(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0B1F27] px-3 py-2 text-sm text-white focus:border-[#5EEAD4] focus:outline-none"
              >
                <option value="">All Karnataka (31 Districts)</option>
                {districts.map((d) => (
                  <option key={d.districtCode} value={d.districtCode}>
                    {d.name} ({d.villageCount.toLocaleString("en-IN")} villages)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gis-taluk" className="block text-[11px] text-slate-300 mb-1">
                Taluk {taluks.length > 0 ? `(${taluks.length})` : ""}
              </label>
              <select
                id="gis-taluk"
                disabled={!selectedDistrictCode}
                value={selectedTalukCode}
                onChange={(e) => void selectTaluk(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0B1F27] px-3 py-2 text-sm text-white disabled:opacity-45 focus:border-[#5EEAD4] focus:outline-none"
              >
                <option value="">
                  {selectedDistrictCode ? "Select a taluk…" : "Choose a district first"}
                </option>
                {taluks.map((t) => (
                  <option key={t.talukCode} value={t.talukCode}>
                    {t.name} ({t.villageCount} villages)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gis-village" className="block text-[11px] text-slate-300 mb-1">
                Village {villages.length > 0 ? `(${villages.length})` : ""}
              </label>
              <select
                id="gis-village"
                disabled={!selectedTalukCode}
                value={selectedVillage?.code ?? ""}
                onChange={(e) => {
                  if (e.target.value) void selectVillageByCode(e.target.value);
                }}
                className="w-full rounded-xl border border-white/15 bg-[#0B1F27] px-3 py-2 text-sm text-white disabled:opacity-45 focus:border-[#5EEAD4] focus:outline-none"
              >
                <option value="">
                  {selectedTalukCode ? "Select a village…" : "Choose a taluk first"}
                </option>
                {villages.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.name} {v.hasPolygon ? "" : "(no polygon)"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Location Details & Live Q = A × R × C */}
          <div className="rounded-2xl border border-white/15 bg-[#0B1F27] p-4 space-y-3">
            {selectedVillage ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5EEAD4]">
                      Selected Village
                    </p>
                    <h3 className="text-lg font-bold text-white leading-tight">
                      {selectedVillage.name}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {selectedVillage.talukName} Taluk • {selectedVillage.districtName}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#0D9488]/25 border border-[#5EEAD4]/30 px-2 py-0.5 text-[10px] font-medium text-[#CCFBF1] shrink-0">
                    LGD {selectedVillage.code}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-slate-400 block">Status</span>
                    <span className="font-semibold text-white">{selectedVillage.status}</span>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-slate-400 block">Coordinates</span>
                    <span className="font-mono font-semibold text-white text-[11px]">
                      {selectedVillage.lat !== null && selectedVillage.lng !== null
                        ? `${selectedVillage.lat.toFixed(3)}°, ${selectedVillage.lng.toFixed(3)}°`
                        : "Unavailable"}
                    </span>
                  </div>
                </div>
                {selectedVillage.population && (
                  <p className="text-[11px] text-slate-300">
                    Census Population: <strong>{selectedVillage.population.toLocaleString("en-IN")}</strong>
                  </p>
                )}
              </>
            ) : activeTaluk ? (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5EEAD4]">
                  Selected Taluk
                </p>
                <h3 className="text-lg font-bold text-white">{activeTaluk.name}</h3>
                <p className="text-xs text-slate-300">
                  {activeTaluk.districtName} • {activeTaluk.villageCount} villages ({activeTaluk.mappedPolygonCount} official polygons loaded)
                </p>
              </div>
            ) : activeDistrict ? (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5EEAD4]">
                  Selected District
                </p>
                <h3 className="text-lg font-bold text-white">{activeDistrict.name}</h3>
                <p className="text-xs text-slate-300">
                  {activeDistrict.talukCount} taluks • {activeDistrict.villageCount.toLocaleString("en-IN")} villages
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 text-xs text-slate-300">
                <MapPin className="h-4 w-4 text-[#5EEAD4] shrink-0 mt-0.5" />
                <p>
                  Click any district on the map, or search any village above to explore
                  official boundaries and rainwater harvesting potential.
                </p>
              </div>
            )}

            {/* Rainfall + Live Harvest Estimate */}
            {activeRainfall > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-slate-300 text-xs">
                    <CloudRain className="h-4 w-4 text-[#5EEAD4]" />
                    Annual Rainfall (District Ref.)
                  </span>
                  <strong className="text-[#5EEAD4]">{formatNumber(activeRainfall)} mm</strong>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="gis-roof-area" className="block text-[10px] text-slate-400 mb-1">
                      Roof Area (m²)
                    </label>
                    <input
                      id="gis-roof-area"
                      type="number"
                      min="1"
                      value={roofArea}
                      onChange={(e) => setRoofArea(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-white/15 bg-[#102B35] px-2.5 py-1.5 text-xs text-white focus:border-[#5EEAD4] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="gis-roof-type" className="block text-[10px] text-slate-400 mb-1">
                      Roof Type (C)
                    </label>
                    <select
                      id="gis-roof-type"
                      value={roofType}
                      onChange={(e) => setRoofType(e.target.value as RoofType)}
                      className="w-full rounded-lg border border-white/15 bg-[#102B35] px-2 py-1.5 text-xs text-white focus:border-[#5EEAD4] focus:outline-none"
                    >
                      <option value="concrete">RCC (0.85)</option>
                      <option value="metal">Metal (0.90)</option>
                      <option value="tile">Tile (0.80)</option>
                      <option value="other">Other (0.70)</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0D9488]/20 border border-[#5EEAD4]/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#CCFBF1] flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5" />
                      Estimated Potential
                    </span>
                    <span className="text-[10px] font-mono text-[#CCFBF1]/80">Q = A × R × C</span>
                  </div>
                  <p className="text-xl font-bold text-white mt-0.5">
                    {formatLitres(harvestLitres)}/year
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#CCFBF1] flex items-center gap-1">
                    <Container className="h-3.5 w-3.5" />
                    Recommended Storage
                  </p>
                  <p className="text-xs text-white font-medium">
                    {storageRec.primarySystem} (~{formatLitres(storageRec.suggestedTankLitres)})
                  </p>
                  <p className="text-[11px] text-slate-300">{storageRec.suggestedDimensions}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#CCFBF1]">
                    Suitable Methods
                  </p>
                  {suitableMethods(activeRainfall).map((m) => (
                    <p key={m} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-[#5EEAD4] shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
