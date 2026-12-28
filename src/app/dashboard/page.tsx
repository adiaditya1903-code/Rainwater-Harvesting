"use client";

import React from "react";
import Link from "next/link";
import {
  Calculator,
  CloudRain,
  Droplets,
  Layers,
  MapPin,
  ArrowRight,
  FileDown,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Button,
  Card,
  DataSourceBadge,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { MonthlyHarvestChart } from "@/components/charts/RainfallCharts";
import { useRainWise } from "@/lib/context/RainWiseContext";
import { formatDate, formatLitres, formatNumber } from "@/lib/utils";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { downloadRainWisePdfReport } from "@/lib/pdf/report";
import { useToast } from "@/components/ui/ToastProvider";

export default function DashboardPage() {
  const { activeCalculation, activeStorage, history } = useRainWise();
  const { showToast } = useToast();

  const handleExportPdf = () => {
    if (!activeCalculation) return;
    const feasibility = assessFeasibility(activeCalculation, activeStorage);
    downloadRainWisePdfReport({
      calculation: activeCalculation,
      feasibility,
      storage: activeStorage,
    });
    showToast("PDF downloaded", "Your report has been saved.", "success");
  };

  return (
    <AppShell>
      <PageHeader
        title="Dashboard"
        description="Overview of your rooftop rainwater harvesting potential."
        actions={
          <>
            {activeCalculation && (
              <Button variant="outline" onClick={handleExportPdf}>
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </Button>
            )}
            <Link href="/calculator">
              <Button>
                <Calculator className="h-4 w-4" aria-hidden="true" />
                Calculator
              </Button>
            </Link>
          </>
        }
      />

      {!activeCalculation ? (
        <EmptyState
          icon={<Droplets className="h-6 w-6" aria-hidden="true" />}
          title="No calculation yet"
          description="Use the calculator to estimate how much rainwater your rooftop can collect and see your monthly chart here."
          action={
            <Link href="/calculator">
              <Button size="lg">
                <Calculator className="h-4 w-4" aria-hidden="true" />
                Calculate My Potential
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6 animate-fade-up">
          {/* Selected Location Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE8E6] bg-white px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-[#102B35]">
                  {activeCalculation.input.locationName}
                  {activeCalculation.input.state
                    ? `, ${activeCalculation.input.state}`
                    : ""}
                </p>
                {activeCalculation.input.latitude !== null &&
                  activeCalculation.input.longitude !== null && (
                    <p className="text-xs text-[#64748B]">
                      {activeCalculation.input.latitude.toFixed(4)}°,{" "}
                      {activeCalculation.input.longitude.toFixed(4)}°
                    </p>
                  )}
              </div>
            </div>
            <DataSourceBadge
              sourceType={activeCalculation.input.rainfallSourceType}
              compact
            />
          </div>

          {/* 4 Main Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-[#102B35] text-white border-[#102B35]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-[#CCFBF1]/85">
                  Rainwater Potential
                </p>
                <Droplets className="h-4.5 w-4.5 text-[#5EEAD4]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold">
                {formatLitres(activeCalculation.estimatedAnnualWaterLitres)}
              </p>
              <p className="mt-1 text-xs text-slate-300">per year</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-[#475569]">Roof Area</p>
                <Layers className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#102B35]">
                {formatNumber(activeCalculation.input.roofAreaM2)} m²
              </p>
              <p className="mt-1 text-xs text-[#64748B] capitalize">
                {activeCalculation.input.roofType} roof
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-[#475569]">Annual Rainfall</p>
                <CloudRain className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#102B35]">
                {formatNumber(activeCalculation.input.annualRainfallMm, 0)} mm
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {activeCalculation.input.rainfallYear
                  ? `Year ${activeCalculation.input.rainfallYear}`
                  : "Manual input"}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-[#475569]">Water Demand</p>
                <Clock className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#102B35]">
                {activeCalculation.input.dailyWaterDemandLitres
                  ? `${formatNumber(activeCalculation.input.dailyWaterDemandLitres)} L`
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {activeCalculation.input.dailyWaterDemandLitres
                  ? `${Math.round(
                      activeCalculation.estimatedAnnualWaterLitres /
                        activeCalculation.input.dailyWaterDemandLitres
                    )} days supported`
                  : "per day"}
              </p>
            </Card>
          </div>

          {/* Monthly Collection Chart */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-semibold text-[#102B35]">
                Monthly Collection
              </h2>
              <Link
                href="/rainfall"
                className="text-xs font-semibold text-[#0D9488] hover:underline"
              >
                View Rainfall Details →
              </Link>
            </div>
            {activeCalculation.monthlyBreakdown.length === 12 ? (
              <MonthlyHarvestChart
                data={activeCalculation.monthlyBreakdown}
                height={290}
              />
            ) : (
              <p className="text-sm text-[#64748B] py-4">
                Choose a historical dataset or enter monthly rainfall in the
                calculator to display the monthly chart.
              </p>
            )}
          </Card>

          {/* Recent Saved Runs */}
          {history.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#102B35]">
                  Recent Calculations
                </h2>
                <Link
                  href="/history"
                  className="text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  View All →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5EEEC] text-xs text-[#64748B]">
                      <th className="py-2 pr-4 font-medium">Date</th>
                      <th className="py-2 pr-4 font-medium">Location</th>
                      <th className="py-2 pr-4 font-medium">Roof</th>
                      <th className="py-2 font-medium text-right">Potential</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F4]">
                    {history.slice(0, 4).map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2.5 pr-4 text-xs text-[#64748B] whitespace-nowrap">
                          {formatDate(rec.created_at)}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-[#102B35]">
                          {rec.location_name}
                        </td>
                        <td className="py-2.5 pr-4 text-[#475569] whitespace-nowrap">
                          {rec.roof_area} m²
                        </td>
                        <td className="py-2.5 text-right font-semibold text-[#0F766E] whitespace-nowrap">
                          {formatLitres(rec.estimated_water_litres)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
