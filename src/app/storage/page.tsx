"use client";

import React, { useState } from "react";
import {
  Container,
  Calculator,
  Info,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Badge,
  Button,
  Card,
  DisclaimerBanner,
  PageHeader,
} from "@/components/ui";
import { StorageComparisonChart } from "@/components/charts/RainfallCharts";
import { useRainWise } from "@/lib/context/RainWiseContext";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCubicMeters, formatLitres } from "@/lib/utils";
import type { StorageDesignResult, StructureType } from "@/types";

const STRUCTURE_OPTIONS: {
  id: StructureType;
  label: string;
  formula: string;
  hint: string;
}[] = [
  {
    id: "rectangular_tank",
    label: "Rectangular Tank",
    formula: "V = L × W × H",
    hint: "Common for underground RCC/masonry sumps and terrace boxes.",
  },
  {
    id: "cylindrical_tank",
    label: "Cylindrical Tank",
    formula: "V = π × r² × h",
    hint: "Common for overhead/surface HDPE or ferrocement tanks.",
  },
  {
    id: "farm_pond",
    label: "Farm Pond",
    formula: "V ≈ [(A_top + A_bot) / 2] × D",
    hint: "Trapezoidal open storage for rural plots and campuses.",
  },
  {
    id: "recharge_pit",
    label: "Recharge Pit",
    formula: "V_void = L × W × D × Porosity",
    hint: "Filter-filled pit routing surplus runoff into permeable soil.",
  },
];

export default function StorageCalculatorPage() {
  const { activeCalculation, activeStorage, setActiveStorage } = useRainWise();
  const { showToast } = useToast();

  const [structureType, setStructureType] = useState<StructureType>(
    activeStorage?.structureType ?? "rectangular_tank"
  );
  const [annualCollection, setAnnualCollection] = useState<number>(
    activeCalculation?.estimatedAnnualWaterLitres ?? 64000
  );
  const [dailyDemand, setDailyDemand] = useState<number>(
    activeCalculation?.input.dailyWaterDemandLitres ?? 500
  );

  // Dimensions state
  const [rect, setRect] = useState({ lengthM: 4, widthM: 2.5, heightM: 2 });
  const [cyl, setCyl] = useState({ radiusM: 1.5, heightM: 2.5 });
  const [pond, setPond] = useState({
    topLengthM: 10,
    topWidthM: 8,
    bottomLengthM: 6,
    bottomWidthM: 4,
    depthM: 2.5,
  });
  const [pit, setPit] = useState({
    lengthM: 2,
    widthM: 2,
    depthM: 2.5,
    porosityFactor: 0.4,
  });

  const [result, setResult] = useState<StorageDesignResult | null>(activeStorage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const dimensions =
      structureType === "rectangular_tank"
        ? rect
        : structureType === "cylindrical_tank"
          ? cyl
          : structureType === "farm_pond"
            ? pond
            : pit;

    try {
      const res = await fetch("/api/storage/compute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structureType,
          dimensions,
          annualCollectionLitres: Number(annualCollection),
          dailyDemandLitres: dailyDemand > 0 ? Number(dailyDemand) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          data.error || "Please verify all dimensions are positive numbers.";
        setError(msg);
        showToast("Invalid dimensions", msg, "error");
        return;
      }
      setResult(data.storage);
      setActiveStorage(data.storage);
      showToast(
        "Storage Capacity Computed",
        `${formatLitres(data.storage.effectiveStorageLitres)} effective capacity.`,
        "success"
      );
    } catch {
      setError("Network error while calculating storage capacity.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Structure Sizing"
        title="Storage & Recharge Calculator"
        description="Size rectangular tanks, cylindrical tanks, farm ponds, or groundwater recharge pits (1 m³ = 1,000 litres) and compare capacity against annual rainwater collection."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form onSubmit={handleCalculate} className="xl:col-span-6 space-y-6">
          <Card>
            <h2 className="text-base font-semibold text-[#102B35] mb-3">
              1. Select Structure Type
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STRUCTURE_OPTIONS.map((opt) => {
                const selected = structureType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStructureType(opt.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-[#0D9488] bg-[#E6FBF6] ring-1 ring-[#0D9488]"
                        : "border-[#DCE8E6] bg-white hover:border-[#0D9488]/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#102B35]">
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-[11px] font-mono text-[#0F766E]">
                      {opt.formula}
                    </p>
                    <p className="mt-1 text-[11px] text-[#64748B] leading-snug">
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-[#102B35] mb-4">
              2. Enter Dimensions (metres)
            </h2>

            {structureType === "rectangular_tank" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { key: "lengthM", label: "Length (m)" },
                  { key: "widthM", label: "Width (m)" },
                  { key: "heightM", label: "Height / Depth (m)" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={rect[f.key as keyof typeof rect]}
                      onChange={(e) =>
                        setRect((p) => ({
                          ...p,
                          [f.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {structureType === "cylindrical_tank" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Inner Radius (m)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    value={cyl.radiusM}
                    onChange={(e) =>
                      setCyl((p) => ({ ...p, radiusM: Number(e.target.value) }))
                    }
                    className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Diameter = {(cyl.radiusM * 2).toFixed(2)} m
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Height / Depth (m)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    value={cyl.heightM}
                    onChange={(e) =>
                      setCyl((p) => ({ ...p, heightM: Number(e.target.value) }))
                    }
                    className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {structureType === "farm_pond" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { key: "topLengthM", label: "Top Length (m)" },
                  { key: "topWidthM", label: "Top Width (m)" },
                  { key: "depthM", label: "Depth (m)" },
                  { key: "bottomLengthM", label: "Bottom Length (m)" },
                  { key: "bottomWidthM", label: "Bottom Width (m)" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={pond[f.key as keyof typeof pond]}
                      onChange={(e) =>
                        setPond((p) => ({
                          ...p,
                          [f.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {structureType === "recharge_pit" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: "lengthM", label: "Length (m)", step: "any", min: "0.1" },
                    { key: "widthM", label: "Width (m)", step: "any", min: "0.1" },
                    { key: "depthM", label: "Depth (m)", step: "any", min: "0.1" },
                    { key: "porosityFactor", label: "Void Porosity", step: "0.05", min: "0.05" },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="block text-xs font-medium text-[#334155] mb-1">
                        {f.label}
                      </label>
                      <input
                        type="number"
                        step={f.step}
                        min={f.min}
                        max={f.key === "porosityFactor" ? "1" : undefined}
                        value={pit[f.key as keyof typeof pit]}
                        onChange={(e) =>
                          setPit((p) => ({
                            ...p,
                            [f.key]: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#64748B] flex items-start gap-1.5">
                  <Info className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                  Typical void porosity: gravel/boulders 0.35–0.45, coarse sand 0.25–0.35, hollow chamber 0.90–1.00.
                </p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-[#102B35] mb-1">
              3. Collection Reference for Comparison
            </h2>
            <p className="text-xs text-[#64748B] mb-4">
              {activeCalculation
                ? "Pre-filled from your latest rainwater calculation."
                : "Using illustrative 64,000 L/yr baseline (edit freely or run the Rainwater Calculator)."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Annual Rainwater Collection (Litres)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={annualCollection}
                  onChange={(e) => setAnnualCollection(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Daily Water Demand (L/day)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={dailyDemand}
                  onChange={(e) => setDailyDemand(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#CBDAD7] px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            </div>
          </Card>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" size="lg" isLoading={loading}>
            {!loading && <Calculator className="h-4.5 w-4.5" aria-hidden="true" />}
            {loading ? "Computing…" : "Calculate Storage Capacity"}
          </Button>
        </form>

        {/* Results */}
        <div className="xl:col-span-6 space-y-5">
          {!result ? (
            <Card className="text-center py-14">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0D9488]">
                <Container className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-[#102B35]">
                Enter Dimensions to Compare Capacity
              </h3>
              <p className="mt-1.5 text-sm text-[#64748B] max-w-sm mx-auto">
                Click <strong>Calculate Storage Capacity</strong> to convert cubic metres
                into litres and analyze overflow against your estimated annual harvest.
              </p>
            </Card>
          ) : (
            <div className="space-y-5 animate-fade-up">
              <Card className="bg-[#102B35] text-white border-[#102B35]">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="teal">{result.label}</Badge>
                  <span className="text-xs text-[#CCFBF1]/80">1 m³ = 1,000 L</span>
                </div>
                <p className="text-xs uppercase tracking-wider text-[#CCFBF1]/80 font-medium">
                  Effective Storage Capacity
                </p>
                <p className="mt-1 text-3xl sm:text-4xl font-bold">
                  {formatLitres(result.effectiveStorageLitres)}
                </p>
                <p className="mt-1 text-sm text-[#CCFBF1]/80">
                  Gross Volume: {formatCubicMeters(result.volumeCubicMeters)} (
                  {formatLitres(result.capacityLitres)})
                </p>

                <div className="mt-4 rounded-xl bg-white/10 p-3 text-xs font-mono text-[#CCFBF1] space-y-1">
                  <p>{result.formulaUsed}</p>
                  <p className="text-white">{result.substitutionText}</p>
                </div>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="p-4">
                  <p className="text-xs text-[#64748B]">Storage / Annual Yield</p>
                  <p className="mt-1 text-xl font-bold text-[#102B35]">
                    {result.storageToCollectionRatioPercent.toFixed(1)}%
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#64748B]">Single-Fill Overflow</p>
                  <p className="mt-1 text-xl font-bold text-amber-700">
                    {formatLitres(result.potentialOverflowLitres, true)}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#64748B]">Days of Demand Stored</p>
                  <p className="mt-1 text-xl font-bold text-[#0F766E]">
                    {result.daysOfDemandStored !== null
                      ? `${result.daysOfDemandStored.toFixed(1)} days`
                      : "—"}
                  </p>
                </Card>
              </div>

              <Card>
                <h3 className="text-sm font-semibold text-[#102B35] mb-3">
                  Capacity vs Annual Collection Comparison
                </h3>
                <StorageComparisonChart
                  annualCollectionLitres={result.annualCollectionLitres}
                  storageCapacityLitres={result.effectiveStorageLitres}
                  potentialOverflowLitres={result.potentialOverflowLitres}
                />
              </Card>

              <Card>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#102B35]">
                      Indicative Sizing Guidance
                    </h3>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {result.indicativeSuggestion}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs text-[#64748B] list-disc list-inside">
                      {result.caveats.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>

              <DisclaimerBanner />
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
