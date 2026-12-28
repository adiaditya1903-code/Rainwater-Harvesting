"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import {
  Calculator,
  Calendar,
  ChevronDown,
  CloudRain,
  Container,
  Droplets,
  FileDown,
  MapPin,
  Save,
  Search,
  AlertCircle,
  Clock,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Button,
  Card,
  DataSourceBadge,
  PageHeader,
} from "@/components/ui";
import { DynamicLocationMap } from "@/components/maps/MapLoader";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { INDIAN_LOCATIONS, RAINFALL_DATASETS } from "@/lib/rainfall/datasets";
import { findNearestLocation, getDatasetsByCity } from "@/lib/rainfall/service";
import { getDefaultRunoffCoefficient } from "@/lib/calculations/harvest";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { calculationInputSchema } from "@/lib/validation/schemas";
import { useRainWise } from "@/lib/context/RainWiseContext";
import { useToast } from "@/components/ui/ToastProvider";
import { downloadRainWisePdfReport } from "@/lib/pdf/report";
import { MONTH_LABELS, formatLitres, formatNumber } from "@/lib/utils";
import type { CalculationResult, MonthlyRainfallPoint, RoofType } from "@/types";

interface FormValues {
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  roofAreaM2: number;
  roofType: RoofType;
  runoffCoefficient: number;
  rainfallInputMode: "dataset" | "manual_annual" | "manual_monthly";
  datasetId: string;
  annualRainfallMm: number;
  dailyWaterDemandLitres: number;
  firstFlushLossLitresPerRainEvent: number;
  estimatedRainEventsPerYear: number;
}

const DEFAULT_CITY = INDIAN_LOCATIONS[0]; // Bengaluru
const DEFAULT_DATASET = RAINFALL_DATASETS[0];

const ROOF_OPTIONS: { value: RoofType; label: string; coeff: number }[] = [
  { value: "concrete", label: "RCC Concrete", coeff: 0.85 },
  { value: "metal", label: "Metal Sheet", coeff: 0.9 },
  { value: "tile", label: "Clay / Mangalore Tiles", coeff: 0.8 },
  { value: "other", label: "Other", coeff: 0.7 },
];

export default function CalculatorPage() {
  const { activeCalculation, setActiveCalculation, activeStorage, saveCalculationToHistory } =
    useRainWise();
  const { showToast } = useToast();
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const [cityQuery, setCityQuery] = useState("");
  const [mapZoom, setMapZoom] = useState(11);
  const [pickedFromMap, setPickedFromMap] = useState(false);
  const [nearestInfo, setNearestInfo] = useState<{
    city: string;
    state: string;
    distanceKm: number;
  } | null>(null);

  const [showCoeffAdvanced, setShowCoeffAdvanced] = useState(false);
  const [showFirstFlush, setShowFirstFlush] = useState(false);
  const [showHowCalculated, setShowHowCalculated] = useState(false);

  const [monthlyInputs, setMonthlyInputs] = useState<number[]>(
    DEFAULT_DATASET.monthly.map((m) => m.rainfall_mm)
  );
  const [result, setResult] = useState<CalculationResult | null>(activeCalculation);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { register, handleSubmit, control, watch, setValue } = useForm<FormValues>({
    defaultValues: {
      city: activeCalculation?.input.city ?? DEFAULT_CITY.city,
      state: activeCalculation?.input.state ?? DEFAULT_CITY.state,
      latitude: activeCalculation?.input.latitude ?? DEFAULT_CITY.latitude,
      longitude: activeCalculation?.input.longitude ?? DEFAULT_CITY.longitude,
      roofAreaM2: activeCalculation?.input.roofAreaM2 ?? 100,
      roofType: activeCalculation?.input.roofType ?? "concrete",
      runoffCoefficient: activeCalculation?.input.runoffCoefficient ?? 0.85,
      rainfallInputMode: activeCalculation?.input.rainfallInputMode ?? "dataset",
      datasetId: activeCalculation?.input.datasetId ?? DEFAULT_DATASET.id,
      annualRainfallMm:
        activeCalculation?.input.annualRainfallMm ?? DEFAULT_DATASET.annualRainfallMm,
      dailyWaterDemandLitres: activeCalculation?.input.dailyWaterDemandLitres ?? 500,
      firstFlushLossLitresPerRainEvent:
        activeCalculation?.input.firstFlushLossLitresPerRainEvent ?? 0,
      estimatedRainEventsPerYear:
        activeCalculation?.input.estimatedRainEventsPerYear ?? 0,
    },
  });

  const watchedCity = watch("city");
  const watchedState = watch("state");
  const watchedLat = watch("latitude");
  const watchedLng = watch("longitude");
  const watchedCoeff = watch("runoffCoefficient");
  const watchedMode = watch("rainfallInputMode");
  const watchedDatasetId = watch("datasetId");

  const filteredLocations = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return INDIAN_LOCATIONS;
    return INDIAN_LOCATIONS.filter(
      (l) => l.city.toLowerCase().includes(q) || l.state.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  const cityDatasets = useMemo(() => {
    const list = getDatasetsByCity(watchedCity);
    return list.length > 0 ? list : [DEFAULT_DATASET];
  }, [watchedCity]);

  const selectedDataset = useMemo(
    () =>
      RAINFALL_DATASETS.find((d) => d.id === watchedDatasetId) ??
      cityDatasets[0],
    [watchedDatasetId, cityDatasets]
  );

  // Keep annual rainfall synced with selected dataset
  useEffect(() => {
    if (watchedMode === "dataset" && selectedDataset) {
      setValue("annualRainfallMm", selectedDataset.annualRainfallMm);
      setMonthlyInputs(selectedDataset.monthly.map((m) => m.rainfall_mm));
    }
  }, [watchedMode, selectedDataset, setValue]);

  const handleSelectCity = (cityName: string) => {
    const loc = INDIAN_LOCATIONS.find((l) => l.city === cityName);
    if (!loc) return;

    setValue("city", loc.city);
    setValue("state", loc.state);
    setValue("latitude", loc.latitude);
    setValue("longitude", loc.longitude);
    setMapZoom(11);
    setPickedFromMap(false);
    setNearestInfo(null);

    const ds = getDatasetsByCity(loc.city)[0];
    if (ds) {
      setValue("datasetId", ds.id);
      setValue("annualRainfallMm", ds.annualRainfallMm);
      setMonthlyInputs(ds.monthly.map((m) => m.rainfall_mm));
    }
  };

  const handleCitySearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (filteredLocations.length > 0) {
        handleSelectCity(filteredLocations[0].city);
      }
    }
  };

  const handleMapSelect = (lat: number, lng: number) => {
    const nearest = findNearestLocation(lat, lng);
    setValue("latitude", lat);
    setValue("longitude", lng);
    setValue("city", nearest.location.city);
    setValue("state", nearest.location.state);
    setMapZoom(nearest.distanceKm < 25 ? 11 : 9);
    setPickedFromMap(true);
    setNearestInfo({
      city: nearest.location.city,
      state: nearest.location.state,
      distanceKm: nearest.distanceKm,
    });
    if (nearest.dataset) {
      setValue("datasetId", nearest.dataset.id);
      if (watchedMode === "dataset") {
        setValue("annualRainfallMm", nearest.dataset.annualRainfallMm);
        setMonthlyInputs(nearest.dataset.monthly.map((m) => m.rainfall_mm));
      }
    }
  };

  const handleRoofMaterialChange = (type: RoofType) => {
    setValue("roofType", type);
    setValue("runoffCoefficient", getDefaultRunoffCoefficient(type));
  };

  const monthlyManualTotal = monthlyInputs.reduce(
    (sum, val) => sum + (Number.isFinite(val) ? val : 0),
    0
  );

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    setFieldErrors({});

    let monthlyRainfall: MonthlyRainfallPoint[] | undefined;
    let annualRainfallMm = Number(values.annualRainfallMm);
    let rainfallSource = "User-entered annual rainfall";
    let rainfallSourceType: "verified_historical" | "user_entered" | "sample_demo" =
      "user_entered";
    let rainfallYear: number | undefined;

    if (values.rainfallInputMode === "dataset" && selectedDataset) {
      monthlyRainfall = selectedDataset.monthly;
      annualRainfallMm = selectedDataset.annualRainfallMm;
      rainfallSource = selectedDataset.source;
      rainfallSourceType =
        selectedDataset.sourceType === "sample_demo"
          ? "sample_demo"
          : "verified_historical";
      rainfallYear = selectedDataset.year;
    } else if (values.rainfallInputMode === "manual_monthly") {
      monthlyRainfall = MONTH_LABELS.map((label, idx) => ({
        month: idx + 1,
        label,
        rainfall_mm: Number(monthlyInputs[idx] ?? 0),
      }));
      annualRainfallMm = monthlyRainfall.reduce((s, m) => s + m.rainfall_mm, 0);
      rainfallSource = "User-entered monthly rainfall";
      rainfallSourceType = "user_entered";
    }

    const locationName = pickedFromMap
      ? `Near ${values.city}`
      : values.city;

    const payload = {
      locationName,
      city: values.city,
      state: values.state,
      latitude: Number(values.latitude),
      longitude: Number(values.longitude),
      roofAreaM2: Number(values.roofAreaM2),
      roofType: values.roofType,
      runoffCoefficient: Number(values.runoffCoefficient),
      rainfallInputMode: values.rainfallInputMode,
      datasetId: values.rainfallInputMode === "dataset" ? values.datasetId : undefined,
      rainfallYear,
      rainfallSource,
      rainfallSourceType,
      annualRainfallMm,
      monthlyRainfall,
      dailyWaterDemandLitres:
        values.dailyWaterDemandLitres > 0
          ? Number(values.dailyWaterDemandLitres)
          : undefined,
      firstFlushLossLitresPerRainEvent:
        values.firstFlushLossLitresPerRainEvent > 0
          ? Number(values.firstFlushLossLitresPerRainEvent)
          : undefined,
      estimatedRainEventsPerYear:
        values.estimatedRainEventsPerYear > 0
          ? Number(values.estimatedRainEventsPerYear)
          : undefined,
    };

    const parsed = calculationInputSchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        errs[String(issue.path[0] ?? "form")] = issue.message;
      }
      setFieldErrors(errs);
      showToast("Check your inputs", Object.values(errs)[0], "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/calculations/compute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to calculate right now.");
        showToast("Calculation failed", data.error || "Please check inputs.", "error");
        return;
      }
      setResult(data.calculation);
      setActiveCalculation(data.calculation);
      showToast(
        "Calculation ready",
        `${formatLitres(data.calculation.estimatedAnnualWaterLitres)}/year estimated.`,
        "success"
      );
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setServerError("Network error while calculating. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    const outcome = await saveCalculationToHistory(result);
    setSaving(false);
    showToast("Saved", outcome.message, "success");
  };

  const handleExportPdf = () => {
    if (!result) return;
    const feasibility = assessFeasibility(result, activeStorage);
    downloadRainWisePdfReport({
      calculation: result,
      feasibility,
      storage: activeStorage,
    });
    showToast("PDF downloaded", "Your report has been saved.", "success");
  };

  const monthlyAvgLitres = result ? result.estimatedAnnualWaterLitres / 12 : 0;
  const daysSupported =
    result &&
    result.input.dailyWaterDemandLitres &&
    result.input.dailyWaterDemandLitres > 0
      ? Math.round(result.estimatedAnnualWaterLitres / result.input.dailyWaterDemandLitres)
      : null;

  return (
    <AppShell>
      <PageHeader
        title="Rainwater Harvesting Calculator"
        description="Calculate how much rainwater you can collect from your rooftop."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* Top Row: Step 1 Location & Map (Full Width Clean Split) */}
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#102B35] text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-lg font-semibold text-[#102B35]">Select Location</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label
                  htmlFor="city-search"
                  className="block text-sm font-medium text-[#334155] mb-1.5"
                >
                  Search city
                </label>
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="city-search"
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    onKeyDown={handleCitySearchKeyDown}
                    placeholder="Type Bengaluru, Mumbai, Kochi..."
                    className="w-full rounded-xl border border-[#CBDAD7] bg-white pl-9 pr-3 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="city-select"
                  className="block text-sm font-medium text-[#334155] mb-1.5"
                >
                  City
                </label>
                <select
                  id="city-select"
                  value={watchedCity}
                  onChange={(e) => handleSelectCity(e.target.value)}
                  className="w-full rounded-xl border border-[#CBDAD7] bg-white px-3 py-2.5 text-sm font-medium text-[#102B35] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                >
                  {filteredLocations.map((loc) => (
                    <option key={loc.id} value={loc.city}>
                      {loc.city}, {loc.state}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clean Selected Location Summary */}
              <div className="rounded-xl border border-[#DCE8E6] bg-[#F5F9F8] p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-[#102B35] font-semibold">
                  <MapPin className="h-4 w-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                  <span>
                    {watchedCity}
                    {watchedState ? `, ${watchedState}` : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1 text-xs text-[#475569]">
                  <div>
                    <span className="block text-[#64748B]">Latitude</span>
                    <span className="font-mono font-semibold text-[#102B35]">
                      {Number(watchedLat).toFixed(4)}°
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#64748B]">Longitude</span>
                    <span className="font-mono font-semibold text-[#102B35]">
                      {Number(watchedLng).toFixed(4)}°
                    </span>
                  </div>
                </div>
                {nearestInfo && (
                  <p className="pt-2 border-t border-[#DCE8E6] text-xs text-[#0F766E]">
                    Nearest rainfall station:{" "}
                    <strong>{nearestInfo.city}</strong> ({nearestInfo.distanceKm} km away)
                  </p>
                )}
              </div>

              <p className="text-xs text-[#64748B]">
                Tip: Click anywhere on the map to move the pin.
              </p>
            </div>

            <div className="lg:col-span-7">
              <DynamicLocationMap
                latitude={Number.isFinite(watchedLat) ? watchedLat : DEFAULT_CITY.latitude}
                longitude={Number.isFinite(watchedLng) ? watchedLng : DEFAULT_CITY.longitude}
                zoom={mapZoom}
                onSelect={handleMapSelect}
                label={pickedFromMap ? `Pin near ${watchedCity}` : watchedCity}
                sublabel={
                  nearestInfo
                    ? `Nearest station: ${nearestInfo.city} (${nearestInfo.distanceKm} km)`
                    : `${selectedDataset.annualRainfallMm} mm/yr ref.`
                }
                height={330}
              />
            </div>
          </div>
        </Card>

        {/* Step 2 – Roof Details */}
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#102B35] text-xs font-bold text-white">
              2
            </span>
            <h2 className="text-lg font-semibold text-[#102B35]">Roof Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
            <div>
              <label
                htmlFor="roof-area"
                className="block text-sm font-medium text-[#334155] mb-1.5"
              >
                Roof Area (m²)
              </label>
              <input
                id="roof-area"
                type="number"
                step="any"
                min="1"
                {...register("roofAreaM2", { valueAsNumber: true })}
                className="w-full rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
              {fieldErrors.roofAreaM2 && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.roofAreaM2}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="roof-material"
                className="block text-sm font-medium text-[#334155] mb-1.5"
              >
                Roof Material
              </label>
              <Controller
                control={control}
                name="roofType"
                render={({ field }) => (
                  <select
                    id="roof-material"
                    value={field.value}
                    onChange={(e) => handleRoofMaterialChange(e.target.value as RoofType)}
                    className="w-full rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {ROOF_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              />
              <div className="mt-2.5 flex items-center justify-between text-xs text-[#475569]">
                <span>
                  Runoff coefficient:{" "}
                  <strong className="text-[#102B35]">
                    {Number(watchedCoeff).toFixed(2)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCoeffAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1 font-medium text-[#0D9488] hover:underline cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  {showCoeffAdvanced ? "Hide" : "Adjust"}
                </button>
              </div>
              {showCoeffAdvanced && (
                <div className="mt-3 rounded-xl bg-[#F5F9F8] border border-[#DCE8E6] p-3.5">
                  <label
                    htmlFor="runoff-coeff"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Custom Runoff Coefficient (0.1 – 1.0)
                  </label>
                  <input
                    id="runoff-coeff"
                    type="number"
                    step="0.01"
                    min="0.05"
                    max="1"
                    {...register("runoffCoefficient", { valueAsNumber: true })}
                    className="w-36 rounded-lg border border-[#CBDAD7] bg-white px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
                  />
                  {fieldErrors.runoffCoefficient && (
                    <p className="mt-1 text-xs text-rose-600">
                      {fieldErrors.runoffCoefficient}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Step 3 – Rainfall Details */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#102B35] text-xs font-bold text-white">
                3
              </span>
              <h2 className="text-lg font-semibold text-[#102B35]">Rainfall Details</h2>
            </div>

            <div className="inline-grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF4F3]">
              {[
                { id: "dataset", label: "Historical Data" },
                { id: "manual_annual", label: "Manual Annual" },
                { id: "manual_monthly", label: "Manual Monthly" },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() =>
                    setValue(
                      "rainfallInputMode",
                      opt.id as FormValues["rainfallInputMode"]
                    )
                  }
                  className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    watchedMode === opt.id
                      ? "bg-white text-[#102B35] shadow-sm"
                      : "text-[#475569] hover:text-[#102B35]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {watchedMode === "dataset" && selectedDataset && (
            <div className="space-y-4">
              {cityDatasets.length > 1 && (
                <div>
                  <label
                    htmlFor="dataset-select"
                    className="block text-sm font-medium text-[#334155] mb-1.5"
                  >
                    Available dataset
                  </label>
                  <select
                    id="dataset-select"
                    {...register("datasetId")}
                    className="w-full sm:max-w-md rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
                  >
                    {cityDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.city} ({d.year}) — {d.annualRainfallMm} mm —{" "}
                        {d.sourceType === "sample_demo"
                          ? "Sample Scenario"
                          : "Historical Normal"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#DCE8E6] bg-[#F5F9F8] p-4">
                <div>
                  <p className="text-xs text-[#64748B]">City</p>
                  <p className="font-semibold text-[#102B35] mt-0.5">
                    {selectedDataset.city}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Annual Rainfall</p>
                  <p className="font-bold text-[#0F766E] mt-0.5">
                    {selectedDataset.annualRainfallMm} mm
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Year</p>
                  <p className="font-semibold text-[#102B35] mt-0.5">
                    {selectedDataset.year}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Data Type</p>
                  <div className="mt-1">
                    <DataSourceBadge sourceType={selectedDataset.sourceType} compact />
                  </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-[#DCE8E6] text-xs text-[#475569]">
                  <strong className="text-[#102B35]">Source:</strong>{" "}
                  {selectedDataset.source}
                </div>
              </div>
            </div>
          )}

          {watchedMode === "manual_annual" && (
            <div className="max-w-xs">
              <label
                htmlFor="manual-annual"
                className="block text-sm font-medium text-[#334155] mb-1.5"
              >
                Annual Rainfall (mm)
              </label>
              <input
                id="manual-annual"
                type="number"
                step="any"
                min="0"
                {...register("annualRainfallMm", { valueAsNumber: true })}
                className="w-full rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
              {fieldErrors.annualRainfallMm && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.annualRainfallMm}
                </p>
              )}
              <div className="mt-2">
                <DataSourceBadge sourceType="user_entered" compact />
              </div>
            </div>
          )}

          {watchedMode === "manual_monthly" && (
            <div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {MONTH_LABELS.map((m, idx) => (
                  <div key={m}>
                    <label
                      htmlFor={`month-${m}`}
                      className="block text-xs font-medium text-[#475569] mb-1"
                    >
                      {m}
                    </label>
                    <input
                      id={`month-${m}`}
                      type="number"
                      min="0"
                      step="any"
                      value={monthlyInputs[idx]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMonthlyInputs((prev) =>
                          prev.map((p, i) =>
                            i === idx ? (Number.isNaN(val) ? 0 : val) : p
                          )
                        );
                      }}
                      className="w-full rounded-lg border border-[#CBDAD7] bg-white px-2.5 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-[#334155]">
                  Total:{" "}
                  <strong className="text-[#0F766E]">
                    {monthlyManualTotal.toFixed(1)} mm/year
                  </strong>
                </span>
                <DataSourceBadge sourceType="user_entered" compact />
              </div>
            </div>
          )}
        </Card>

        {/* Step 4 – Water Requirements */}
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#102B35] text-xs font-bold text-white">
              4
            </span>
            <h2 className="text-lg font-semibold text-[#102B35]">Water Requirements</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
            <div>
              <label
                htmlFor="daily-demand"
                className="block text-sm font-medium text-[#334155] mb-1.5"
              >
                Daily Water Demand (L/day)
              </label>
              <input
                id="daily-demand"
                type="number"
                min="0"
                step="any"
                {...register("dailyWaterDemandLitres", { valueAsNumber: true })}
                className="w-full rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </div>

            <div className="sm:pt-6">
              <button
                type="button"
                onClick={() => setShowFirstFlush((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-[#DCE8E6] bg-[#F5F9F8] px-4 py-2.5 text-sm font-medium text-[#334155] hover:border-[#0D9488]/40 transition-colors cursor-pointer"
              >
                <span>First Flush (Optional)</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showFirstFlush ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {showFirstFlush && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#DCE8E6] bg-[#F5F9F8] p-3.5">
                  <div>
                    <label
                      htmlFor="ff-litres"
                      className="block text-xs font-medium text-[#334155] mb-1"
                    >
                      Litres per rain event
                    </label>
                    <input
                      id="ff-litres"
                      type="number"
                      min="0"
                      step="any"
                      {...register("firstFlushLossLitresPerRainEvent", {
                        valueAsNumber: true,
                      })}
                      className="w-full rounded-lg border border-[#CBDAD7] bg-white px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ff-events"
                      className="block text-xs font-medium text-[#334155] mb-1"
                    >
                      Rain events per year
                    </label>
                    <input
                      id="ff-events"
                      type="number"
                      min="0"
                      max="365"
                      step="1"
                      {...register("estimatedRainEventsPerYear", {
                        valueAsNumber: true,
                      })}
                      className="w-full rounded-lg border border-[#CBDAD7] bg-white px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" isLoading={submitting}>
            {!submitting && <Calculator className="h-4.5 w-4.5" aria-hidden="true" />}
            {submitting ? "Calculating…" : "Calculate Rainwater Potential"}
          </Button>
        </div>
      </form>

      {/* Clean Results Dashboard */}
      {result && (
        <section
          ref={resultsRef}
          aria-label="Calculation results"
          className="mt-10 pt-8 border-t border-[#DCE8E6] space-y-6 animate-fade-up scroll-mt-20"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#102B35]">Your Results</h2>
              <p className="text-sm text-[#475569] mt-0.5">
                {result.input.locationName} • {result.input.roofAreaM2} m² roof •{" "}
                {formatNumber(result.input.annualRainfallMm, 0)} mm/yr
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleSave} isLoading={saving}>
                {!saving && <Save className="h-3.5 w-3.5" aria-hidden="true" />}
                Save to History
              </Button>
              <Button variant="secondary" size="sm" onClick={handleExportPdf}>
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                Download PDF
              </Button>
            </div>
          </div>

          {/* 4 Requested Result Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Card 1 – Estimated Rainwater */}
            <Card className="bg-[#102B35] text-white border-[#102B35]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#CCFBF1]/85">
                  Estimated Rainwater
                </span>
                <Droplets className="h-5 w-5 text-[#5EEAD4]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight">
                {formatLitres(result.estimatedAnnualWaterLitres)}
              </p>
              <p className="mt-1.5 text-xs text-slate-300">
                Total harvestable water
              </p>
            </Card>

            {/* Card 2 – Monthly Potential */}
            <Card>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#475569]">
                  Monthly Potential
                </span>
                <CloudRain className="h-5 w-5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#102B35]">
                {formatLitres(monthlyAvgLitres)}
              </p>
              <p className="mt-1.5 text-xs text-[#64748B]">Average per month</p>
            </Card>

            {/* Card 3 – Annual Potential */}
            <Card>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#475569]">
                  Annual Potential
                </span>
                <Calendar className="h-5 w-5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#102B35]">
                {formatLitres(result.estimatedAnnualWaterLitres, true)}
              </p>
              <p className="mt-1.5 text-xs text-[#64748B]">
                {result.effectiveYieldLitresPerM2} L per m² each year
              </p>
            </Card>

            {/* Card 4 – Water Usage */}
            <Card>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#475569]">
                  Water Usage
                </span>
                <Clock className="h-5 w-5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#0F766E]">
                {daysSupported !== null ? `${daysSupported} days` : "—"}
              </p>
              <p className="mt-1.5 text-xs text-[#64748B]">
                {result.input.dailyWaterDemandLitres
                  ? `At ${formatNumber(result.input.dailyWaterDemandLitres)} L/day`
                  : "Enter daily demand above"}
              </p>
            </Card>
          </div>

          {/* Monthly Rainfall & Collection Chart */}
          {result.monthlyBreakdown.length === 12 ? (
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-base font-semibold text-[#102B35]">
                  Monthly Rainfall & Collection
                </h3>
                <DataSourceBadge sourceType={result.input.rainfallSourceType} compact />
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={result.monthlyBreakdown}
                    margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2ECEA"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#475569", fontSize: 12 }}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fill: "#475569", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        v >= 1000 ? `${(v / 1000).toFixed(0)}kL` : `${v}L`
                      }
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fill: "#64748B", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      unit=" mm"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "#CBDAD7",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(val: number, name: string) =>
                        name === "Rainfall"
                          ? [`${val.toFixed(1)} mm`, name]
                          : [`${Math.round(val).toLocaleString("en-IN")} L`, name]
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      yAxisId="left"
                      dataKey="harvestedLitres"
                      name="Water Collected"
                      fill="#0D9488"
                      radius={[6, 6, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="rainfallMm"
                      name="Rainfall"
                      stroke="#102B35"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ) : (
            <Card className="bg-[#F5F9F8]">
              <p className="text-sm text-[#475569]">
                Monthly chart is available when using historical data or manual monthly rainfall.
              </p>
            </Card>
          )}

          {/* Optional Expandable Methodology */}
          <div className="rounded-2xl border border-[#DCE8E6] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHowCalculated((v) => !v)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#102B35] hover:bg-[#F5F9F8] transition-colors cursor-pointer"
            >
              <span>How is this calculated?</span>
              <ChevronDown
                className={`h-4 w-4 text-[#475569] transition-transform ${
                  showHowCalculated ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {showHowCalculated && (
              <div className="border-t border-[#E8F0EE] px-5 py-4 space-y-2 text-sm text-[#475569]">
                <p>
                  Rainwater collection multiplies roof area, rainfall depth, and the
                  surface runoff coefficient (1 mm of rain on 1 m² equals 1 litre):
                </p>
                <p className="font-mono text-xs bg-[#F5F9F8] border border-[#DCE8E6] rounded-lg px-3 py-2 text-[#102B35]">
                  {result.substitutionText}
                </p>
                {result.firstFlushDeductionLitres > 0 && (
                  <p className="text-xs text-[#475569]">
                    Optional first-flush deduction applied: −
                    {formatLitres(result.firstFlushDeductionLitres)}/year.
                  </p>
                )}
                <p className="text-xs text-[#64748B] pt-1">
                  Source: {result.input.rainfallSource || "User input"}. Results are
                  preliminary estimates and not engineering approvals.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/storage">
              <Button variant="outline">
                <Container className="h-4 w-4" aria-hidden="true" />
                Size Storage Tank
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost">
                Open Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </section>
      )}
    </AppShell>
  );
}
