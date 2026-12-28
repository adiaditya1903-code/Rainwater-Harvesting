"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  History,
  Trash2,
  Eye,
  Calculator,
  X,
  FileDown,
  HardDrive,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Badge,
  Button,
  Card,
  DataSourceBadge,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { useRainWise } from "@/lib/context/RainWiseContext";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate, formatLitres } from "@/lib/utils";
import { calculateRainwaterHarvesting } from "@/lib/calculations/harvest";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { downloadRainWisePdfReport } from "@/lib/pdf/report";
import type { SavedCalculationRecord } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const {
    history,
    historyLoading,
    deleteCalculationRecord,
    clearAllHistory,
    setActiveCalculation,
  } = useRainWise();
  const { showToast } = useToast();
  const [selected, setSelected] = useState<SavedCalculationRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Close modal with Escape key
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const reconstructCalculation = (rec: SavedCalculationRecord) =>
    calculateRainwaterHarvesting({
      locationName: rec.location_name,
      city: rec.city,
      state: rec.state,
      latitude: rec.latitude,
      longitude: rec.longitude,
      roofAreaM2: rec.roof_area,
      roofType: rec.roof_type,
      runoffCoefficient: rec.runoff_coefficient,
      rainfallInputMode:
        rec.monthly_data?.length === 12 ? "manual_monthly" : "manual_annual",
      rainfallSource: rec.rainfall_source,
      rainfallSourceType: rec.rainfall_source_type,
      rainfallYear: rec.rainfall_year ?? undefined,
      annualRainfallMm: rec.rainfall_mm,
      monthlyRainfall:
        rec.monthly_data?.length === 12
          ? rec.monthly_data.map((m) => ({
              month: m.month,
              label: m.label,
              rainfall_mm: m.rainfallMm,
            }))
          : undefined,
      dailyWaterDemandLitres: rec.daily_demand_litres ?? undefined,
    });

  const handleDelete = async (rec: SavedCalculationRecord) => {
    setDeletingId(rec.id);
    const out = await deleteCalculationRecord(rec);
    setDeletingId(null);
    if (selected?.id === rec.id) setSelected(null);
    showToast(out.ok ? "Removed" : "Error", out.message, out.ok ? "success" : "error");
  };

  const handleClearAll = () => {
    clearAllHistory();
    setSelected(null);
    showToast("History Cleared", "All saved calculations on this device were removed.", "info");
  };

  const handleLoadAndExport = (rec: SavedCalculationRecord) => {
    const reconstructed = reconstructCalculation(rec);
    const feasibility = assessFeasibility(reconstructed);
    downloadRainWisePdfReport({ calculation: reconstructed, feasibility });
    showToast("PDF Exported", "Preliminary report downloaded from saved record.", "success");
  };

  const handleOpenOnDashboard = (rec: SavedCalculationRecord) => {
    const reconstructed = reconstructCalculation(rec);
    setActiveCalculation(reconstructed);
    showToast(
      "Loaded to Dashboard",
      `${rec.location_name} is now active across Dashboard and Feasibility.`,
      "success"
    );
    router.push("/dashboard");
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Saved Records"
        title="Calculation History"
        description="Review past rooftop rainwater harvesting estimates, load any record back to your dashboard, export PDF reports, or remove entries."
        actions={
          <>
            {history.length > 0 && (
              <Button variant="outline" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear All
              </Button>
            )}
            <Link href="/calculator">
              <Button>
                <Calculator className="h-4 w-4" aria-hidden="true" />
                New Calculation
              </Button>
            </Link>
          </>
        }
      />

      {/* Helpful Browser Storage Note (No Account Needed) */}
      <div className="mb-6 rounded-2xl border border-[#DCE8E6] bg-white px-4 py-3.5 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
          <HardDrive className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          <strong className="text-[#102B35]">No account required.</strong> Saved
          calculations are stored directly in this browser&apos;s local storage so you
          can revisit, compare, and export them anytime on this device.
        </p>
      </div>

      {historyLoading ? (
        <Card className="py-12 text-center text-sm text-[#475569]">
          Loading saved calculations…
        </Card>
      ) : history.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" aria-hidden="true" />}
          title="No Saved Calculations Yet"
          description="Run a rooftop rainwater calculation and click 'Save to History' to keep a record here for review, comparison, or PDF export."
          action={
            <Link href="/calculator">
              <Button size="lg">
                <Calculator className="h-4 w-4" aria-hidden="true" />
                Open Calculator
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Mobile Card List (< md) */}
          <div className="space-y-3 md:hidden">
            {history.map((rec) => (
              <Card key={rec.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#102B35]">{rec.location_name}</p>
                    <p className="text-xs text-[#475569] mt-0.5">
                      {formatDate(rec.created_at)} • {rec.roof_type} (C ={" "}
                      {rec.runoff_coefficient.toFixed(2)})
                    </p>
                  </div>
                  <DataSourceBadge sourceType={rec.rainfall_source_type} compact />
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F9F8] p-3 text-center">
                  <div>
                    <p className="text-[11px] text-[#475569]">Area</p>
                    <p className="text-xs font-bold text-[#102B35]">{rec.roof_area} m²</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#475569]">Rainfall</p>
                    <p className="text-xs font-bold text-[#102B35]">{Math.round(rec.rainfall_mm)} mm</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#475569]">Est. Water</p>
                    <p className="text-xs font-bold text-[#0F766E]">
                      {formatLitres(rec.estimated_water_litres, true)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelected(rec)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Details
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Export PDF for ${rec.location_name}`}
                    onClick={() => handleLoadAndExport(rec)}
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${rec.location_name}`}
                    disabled={deletingId === rec.id}
                    onClick={() => handleDelete(rec)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <Card className="hidden md:block p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F9F8] border-b border-[#DCE8E6] text-xs text-[#475569]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Date</th>
                    <th className="px-5 py-3.5 font-semibold">Location</th>
                    <th className="px-5 py-3.5 font-semibold">Roof Area</th>
                    <th className="px-5 py-3.5 font-semibold">Rainfall</th>
                    <th className="px-5 py-3.5 font-semibold">Estimated Water</th>
                    <th className="px-5 py-3.5 font-semibold">Source</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F2]">
                  {history.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F5F9F8]/70 transition-colors">
                      <td className="px-5 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                        {formatDate(rec.created_at)}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#102B35]">{rec.location_name}</p>
                        <p className="text-xs text-[#475569] capitalize">
                          {rec.roof_type} • C = {rec.runoff_coefficient.toFixed(2)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-[#334155] whitespace-nowrap">
                        {rec.roof_area} m²
                      </td>
                      <td className="px-5 py-3.5 text-[#334155] whitespace-nowrap">
                        {Math.round(rec.rainfall_mm)} mm
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#0F766E] whitespace-nowrap">
                        {formatLitres(rec.estimated_water_litres)}
                      </td>
                      <td className="px-5 py-3.5">
                        <DataSourceBadge sourceType={rec.rainfall_source_type} compact />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(rec)}
                            aria-label={`View details for ${rec.location_name}`}
                            title="View details"
                            className="rounded-lg p-2 text-[#334155] hover:bg-[#CCFBF1] hover:text-[#102B35] transition-colors cursor-pointer"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLoadAndExport(rec)}
                            aria-label={`Download PDF report for ${rec.location_name}`}
                            title="Download PDF"
                            className="rounded-lg p-2 text-[#334155] hover:bg-[#CCFBF1] hover:text-[#102B35] transition-colors cursor-pointer"
                          >
                            <FileDown className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(rec)}
                            disabled={deletingId === rec.id}
                            aria-label={`Delete calculation for ${rec.location_name}`}
                            title="Delete calculation"
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Accessible Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B35]/55 p-4 backdrop-blur-[1px]"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-detail-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#DCE8E6] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <Badge variant="teal">Saved on This Device</Badge>
                <h3
                  id="history-detail-title"
                  className="mt-2 text-lg font-bold text-[#102B35]"
                >
                  {selected.location_name}
                </h3>
                <p className="text-xs text-[#475569]">
                  Saved on {formatDate(selected.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details dialog"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#102B35] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm mb-5">
              <div className="rounded-xl bg-[#F5F9F8] p-3">
                <dt className="text-xs text-[#475569]">Estimated Water</dt>
                <dd className="font-bold text-[#0F766E]">
                  {formatLitres(selected.estimated_water_litres)}/yr
                </dd>
              </div>
              <div className="rounded-xl bg-[#F5F9F8] p-3">
                <dt className="text-xs text-[#475569]">Annual Rainfall</dt>
                <dd className="font-bold text-[#102B35]">{selected.rainfall_mm} mm</dd>
              </div>
              <div className="rounded-xl bg-[#F5F9F8] p-3">
                <dt className="text-xs text-[#475569]">Catchment Area</dt>
                <dd className="font-bold text-[#102B35]">{selected.roof_area} m²</dd>
              </div>
              <div className="rounded-xl bg-[#F5F9F8] p-3">
                <dt className="text-xs text-[#475569]">Roof / Coeff.</dt>
                <dd className="font-bold text-[#102B35] capitalize">
                  {selected.roof_type} (C = {selected.runoff_coefficient.toFixed(2)})
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#475569] mb-5">
              <strong className="text-[#102B35]">Rainfall Source:</strong>{" "}
              {selected.rainfall_source}
            </p>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => handleOpenOnDashboard(selected)}>
                Open on Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleLoadAndExport(selected)}
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                Export PDF
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(selected)}
                className="sm:ml-auto"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
