"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Calculator,
  ClipboardCheck,
  Container,
  FileDown,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Badge,
  Button,
  Card,
  DataSourceBadge,
  DisclaimerBanner,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { MonthlyHarvestChart, StorageComparisonChart } from "@/components/charts/RainfallCharts";
import { useRainWise } from "@/lib/context/RainWiseContext";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { downloadRainWisePdfReport } from "@/lib/pdf/report";
import { formatLitres } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

export default function FeasibilityPage() {
  const { activeCalculation, activeStorage } = useRainWise();
  const { showToast } = useToast();

  const assessment = useMemo(() => {
    if (!activeCalculation) return null;
    return assessFeasibility(activeCalculation, activeStorage);
  }, [activeCalculation, activeStorage]);

  const handleDownload = () => {
    if (!activeCalculation || !assessment) return;
    downloadRainWisePdfReport({
      calculation: activeCalculation,
      feasibility: assessment,
      storage: activeStorage,
    });
    showToast("PDF Report Exported", "Preliminary feasibility report downloaded.", "success");
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Decision Support"
        title="Preliminary Feasibility Analysis"
        description="Transparent rule-based evaluation across rainfall availability, catchment scale, roof runoff coefficient assumption, storage capacity, and demand coverage."
        actions={
          activeCalculation && (
            <Button onClick={handleDownload}>
              <FileDown className="h-4 w-4" />
              Download PDF Report
            </Button>
          )
        }
      />

      {!activeCalculation || !assessment ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="Run a Calculation First"
          description="Feasibility evaluation uses your actual calculated catchment area, rainfall source, runoff coefficient, and optional water demand. Complete a calculation to view your transparent assessment."
          action={
            <Link href="/calculator">
              <Button size="lg">
                <Calculator className="h-4 w-4" />
                Go to Rainwater Calculator
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6 animate-fade-up">
          {/* Score Card */}
          <Card className="bg-[#102B35] text-white border-[#102B35]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge
                    variant={
                      assessment.rating === "High"
                        ? "teal"
                        : assessment.rating === "Moderate"
                          ? "amber"
                          : "rose"
                    }
                  >
                    Preliminary Rating: {assessment.rating}
                  </Badge>
                  <DataSourceBadge
                    sourceType={activeCalculation.input.rainfallSourceType}
                    compact
                  />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                  {activeCalculation.input.locationName} —{" "}
                  {formatLitres(activeCalculation.estimatedAnnualWaterLitres)}/year
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {assessment.summary}
                </p>
              </div>
              <div className="md:col-span-4 flex md:justify-end">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-center min-w-[160px]">
                  <p className="text-xs uppercase tracking-wider text-[#CCFBF1]/80 font-medium">
                    Criteria Index
                  </p>
                  <p className="mt-1 text-4xl font-bold text-white">
                    {assessment.overallScore}
                    <span className="text-lg font-normal text-slate-300">/100</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Indicative weighted score
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Criteria Breakdown */}
          <Card>
            <h3 className="text-base font-semibold text-[#102B35] mb-1">
              Transparent Assessment Criteria
            </h3>
            <p className="text-xs text-[#64748B] mb-5">
              Each criterion contributes a documented weight toward the preliminary index. No unsupported claims (e.g., guaranteed monetary savings or guaranteed aquifer recharge) are made.
            </p>
            <div className="space-y-4">
              {assessment.factors.map((f) => (
                <div
                  key={f.criterion}
                  className="rounded-xl border border-[#DCE8E6] bg-[#F5F9F8]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#102B35]">
                        {f.criterion}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        (Weight {Math.round(f.weight * 100)}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#102B35]">{f.valueLabel}</span>
                      <Badge
                        variant={
                          f.status === "High"
                            ? "teal"
                            : f.status === "Moderate"
                              ? "amber"
                              : "rose"
                        }
                      >
                        {f.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#DCE8E6] overflow-hidden mb-2">
                    <div
                      className="h-full rounded-full bg-[#0D9488] transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, f.score))}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">{f.explanation}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-base font-semibold text-[#102B35] mb-1">
                Monthly Harvesting vs Demand
              </h3>
              <p className="text-xs text-[#64748B] mb-4">
                {activeCalculation.monthlyBreakdown.length === 12
                  ? "Shows seasonal surplus and dry-spell deficits."
                  : "Monthly breakdown unavailable (manual annual total used)."}
              </p>
              {activeCalculation.monthlyBreakdown.length === 12 ? (
                <MonthlyHarvestChart data={activeCalculation.monthlyBreakdown} />
              ) : (
                <div className="rounded-xl bg-[#F5F9F8] p-6 text-xs text-[#64748B]">
                  Choose a city dataset or enter monthly rainfall in the calculator to visualize seasonal demand balance.
                </div>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-base font-semibold text-[#102B35]">
                  Storage & Overflow Comparison
                </h3>
                <Link
                  href="/storage"
                  className="text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  Adjust Storage →
                </Link>
              </div>
              <p className="text-xs text-[#64748B] mb-4">
                Compares annual yield against your active storage structure calculation.
              </p>
              {activeStorage ? (
                <StorageComparisonChart
                  annualCollectionLitres={activeCalculation.estimatedAnnualWaterLitres}
                  storageCapacityLitres={activeStorage.effectiveStorageLitres}
                  potentialOverflowLitres={activeStorage.potentialOverflowLitres}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-[#CBDAD7] bg-[#F5F9F8] p-6 text-center">
                  <Container className="h-6 w-6 text-[#0D9488] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#102B35]">
                    No Storage Tank Modeled Yet
                  </p>
                  <p className="text-xs text-[#64748B] mt-1 mb-4">
                    Model a rectangular tank, cylindrical tank, farm pond, or recharge pit to see overflow potential.
                  </p>
                  <Link href="/storage">
                    <Button size="sm">
                      Open Storage Calculator <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>

          {/* Preliminary Structure Suggestions */}
          <Card>
            <h3 className="text-base font-semibold text-[#102B35] mb-4">
              Indicative Structure Suggestions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assessment.recommendedStructures.map((s) => (
                <div
                  key={s.title}
                  className="rounded-xl border border-[#DCE8E6] bg-white p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-[#102B35]">{s.title}</h4>
                      <Badge
                        variant={
                          s.suitability === "Recommended"
                            ? "teal"
                            : s.suitability === "Suitable Option"
                              ? "sky"
                              : "neutral"
                        }
                      >
                        {s.suitability}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#64748B] leading-relaxed">{s.reason}</p>
                  </div>
                  <Link
                    href="/storage"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline"
                  >
                    Estimate dimensions <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          {/* Assumptions */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
              <h3 className="text-base font-semibold text-[#102B35]">
                Modeling Assumptions & Limitations
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-[#475569]">
              {assessment.assumptions.map((a, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </Card>

          <DisclaimerBanner text={assessment.disclaimer} />
        </div>
      )}
    </AppShell>
  );
}
