"use client";

import React, { useMemo, useState } from "react";
import { CloudRain, Calendar, Database, MapPin } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Badge,
  Card,
  DataSourceBadge,
  DisclaimerBanner,
  PageHeader,
} from "@/components/ui";
import {
  HistoricalComparisonChart,
  MonthlyRainfallChart,
  SeasonalComparisonChart,
} from "@/components/charts/RainfallCharts";
import { INDIAN_LOCATIONS, RAINFALL_DATASETS } from "@/lib/rainfall/datasets";
import { computeSeasonalBreakdown, getDatasetsByCity } from "@/lib/rainfall/service";
import { formatNumber } from "@/lib/utils";

export default function RainfallAnalysisPage() {
  const [selectedCity, setSelectedCity] = useState("Bengaluru");

  const cityDatasets = useMemo(
    () => getDatasetsByCity(selectedCity),
    [selectedCity]
  );

  const primaryDataset = useMemo(
    () =>
      cityDatasets.find((d) => d.sourceType === "verified_historical") ??
      cityDatasets[0] ??
      RAINFALL_DATASETS[0],
    [cityDatasets]
  );

  const seasonal = useMemo(
    () => computeSeasonalBreakdown(primaryDataset.monthly),
    [primaryDataset]
  );

  const peakMonth = useMemo(() => {
    return [...primaryDataset.monthly].sort((a, b) => b.rainfall_mm - a.rainfall_mm)[0];
  }, [primaryDataset]);

  const driestMonth = useMemo(() => {
    return [...primaryDataset.monthly].sort((a, b) => a.rainfall_mm - b.rainfall_mm)[0];
  }, [primaryDataset]);

  const comparisonSeries = useMemo(() => {
    const colors = ["#0D9488", "#102B35", "#D97706", "#0284C7"];
    return cityDatasets.map((d, idx) => ({
      label:
        d.sourceType === "sample_demo"
          ? `${d.year} (${d.source.includes("Wet") ? "Wet Demo" : "Deficit Demo"})`
          : `${d.year} Normal Ref.`,
      color: colors[idx % colors.length],
      data: d.monthly,
    }));
  }, [cityDatasets]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Climate & Hydrology"
        title="Rainfall Analysis"
        description="Explore annual, monthly, and seasonal rainfall profiles across reference stations with transparent source attribution. No live rainfall telemetry is fabricated."
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="city-select" className="text-xs font-medium text-[#64748B]">
              City:
            </label>
            <select
              id="city-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="rounded-xl border border-[#CBDAD7] bg-white px-3.5 py-2 text-sm font-medium text-[#102B35] focus:border-[#0D9488] focus:outline-none"
            >
              {INDIAN_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.city}>
                  {loc.city}, {loc.state}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Source Metadata Banner */}
      <div className="mb-6 rounded-2xl border border-[#DCE8E6] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] shrink-0">
            <Database className="h-4.5 w-4.5" />
          </span>
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-[#102B35] text-sm">
              {primaryDataset.city}, {primaryDataset.state} — {primaryDataset.source}
            </p>
            <p className="text-[#64748B]">
              Reference year/period ending: <strong>{primaryDataset.year}</strong> •
              Retrieved: <strong>{primaryDataset.retrievalDate}</strong> • Unit: mm
            </p>
            {primaryDataset.notes && (
              <p className="text-[#475569]">{primaryDataset.notes}</p>
            )}
          </div>
        </div>
        <div className="shrink-0">
          <DataSourceBadge sourceType={primaryDataset.sourceType} />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <p className="text-xs font-medium text-[#64748B]">Annual Total</p>
          <p className="mt-2 text-2xl font-bold text-[#102B35]">
            {formatNumber(primaryDataset.annualRainfallMm, 1)} mm
          </p>
          <p className="mt-1 text-xs text-[#0D9488] flex items-center gap-1">
            <CloudRain className="h-3.5 w-3.5" />
            {(primaryDataset.annualRainfallMm / 12).toFixed(1)} mm avg / month
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[#64748B]">Peak Wet Month</p>
          <p className="mt-2 text-2xl font-bold text-[#102B35]">
            {peakMonth.label}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {peakMonth.rainfall_mm} mm (
            {((peakMonth.rainfall_mm / primaryDataset.annualRainfallMm) * 100).toFixed(1)}% of annual)
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[#64748B]">Driest Month</p>
          <p className="mt-2 text-2xl font-bold text-[#102B35]">
            {driestMonth.label}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {driestMonth.rainfall_mm} mm average
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[#64748B]">Station Coordinates</p>
          <p className="mt-2 text-lg font-bold text-[#102B35] flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#0D9488]" />
            {primaryDataset.latitude.toFixed(2)}°, {primaryDataset.longitude.toFixed(2)}°
          </p>
          <p className="mt-1 text-xs text-[#64748B] flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {cityDatasets.length} dataset{cityDatasets.length > 1 ? "s" : ""} available
          </p>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <h2 className="text-base font-semibold text-[#102B35] mb-1">
            Monthly Rainfall Distribution ({primaryDataset.city})
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Long-term climatology monthly normal in millimetres (mm)
          </p>
          <MonthlyRainfallChart data={primaryDataset.monthly} />
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-[#102B35] mb-1">
            Seasonal Comparison
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Grouped into standard Indian meteorological seasons
          </p>
          <SeasonalComparisonChart data={seasonal} />
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {seasonal.map((s) => (
              <div key={s.season} className="rounded-xl bg-[#F5F9F8] p-2.5 text-center">
                <p className="font-semibold text-[#102B35]">{s.season}</p>
                <p className="text-[11px] text-[#64748B]">{s.months}</p>
                <p className="mt-1 font-bold text-[#0F766E]">{s.sharePercent}%</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Historical / Scenario Comparison */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#102B35]">
              Historical / Year-to-Year Comparison
            </h2>
            <p className="text-xs text-[#64748B]">
              Multi-year overlay is displayed when additional comparison datasets exist for the selected city.
            </p>
          </div>
          {cityDatasets.length > 1 ? (
            <Badge variant="amber">Includes Clearly Labeled Demo Scenarios</Badge>
          ) : (
            <Badge variant="neutral">Single Reference Normal Available</Badge>
          )}
        </div>

        {cityDatasets.length > 1 ? (
          <HistoricalComparisonChart series={comparisonSeries} />
        ) : (
          <div className="rounded-xl border border-dashed border-[#CBDAD7] bg-[#F5F9F8] p-6 text-sm text-[#64748B]">
            Only the long-term climatology normal reference is currently bundled for{" "}
            <strong className="text-[#102B35]">{selectedCity}</strong>. Select{" "}
            <button
              onClick={() => setSelectedCity("Bengaluru")}
              className="font-semibold text-[#0D9488] underline cursor-pointer"
            >
              Bengaluru
            </button>{" "}
            to inspect the multi-year wet/normal/deficit illustrative comparison chart, or import official IMD/KSNDMC station exports into your Supabase <code className="text-xs bg-white px-1.5 py-0.5 rounded">rainfall_records</code> table.
          </div>
        )}
      </Card>

      {/* Monthly Data Table */}
      <Card className="mb-6">
        <h2 className="text-base font-semibold text-[#102B35] mb-3">
          Monthly Reference Table — {primaryDataset.city}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5EEEC] text-[#64748B]">
                <th className="py-2 pr-3 font-medium">Month</th>
                {primaryDataset.monthly.map((m) => (
                  <th key={m.month} className="py-2 px-2 font-medium text-right">
                    {m.label}
                  </th>
                ))}
                <th className="py-2 pl-3 font-semibold text-right text-[#102B35]">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#102B35]">Rainfall (mm)</td>
                {primaryDataset.monthly.map((m) => (
                  <td key={m.month} className="py-2.5 px-2 text-right tabular-nums text-[#475569]">
                    {m.rainfall_mm}
                  </td>
                ))}
                <td className="py-2.5 pl-3 text-right font-bold text-[#0F766E] tabular-nums">
                  {primaryDataset.annualRainfallMm}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <DisclaimerBanner text="Bundled climatology profiles represent rounded long-term historical reference normals (IMD / KSNDMC public summaries) and explicitly tagged sample comparison scenarios. RainWise never fabricates live rainfall readings; integrate an authorized meteorological API or import station CSV data for statutory design." />
    </AppShell>
  );
}
