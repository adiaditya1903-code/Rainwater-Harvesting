"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  CalculationResult,
  FeasibilityAssessment,
  StorageDesignResult,
} from "@/types";
import { DATA_SOURCE_LABELS, formatDate } from "@/lib/utils";
import { ROOF_TYPE_CONFIGS } from "@/lib/calculations/harvest";

export interface PdfReportOptions {
  calculation: CalculationResult;
  feasibility: FeasibilityAssessment;
  storage?: StorageDesignResult | null;
}

export function downloadRainWisePdfReport({
  calculation,
  feasibility,
  storage,
}: PdfReportOptions): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(16, 43, 53); // #102B35
  doc.rect(0, 0, pageWidth, 32, "F");
  doc.setFillColor(13, 148, 136); // #0D9488 accent bar
  doc.rect(0, 32, pageWidth, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("RainWise", margin, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(204, 251, 241); // #CCFBF1
  doc.text("Rainwater Harvesting Feasibility & Awareness Tool — Preliminary Report", margin, 21);

  doc.setFontSize(8.5);
  doc.setTextColor(220, 232, 235);
  doc.text(`Generated: ${formatDate(new Date().toISOString())}`, pageWidth - margin, 14, {
    align: "right",
  });
  doc.text("Estimate Only — Not an Engineering Approval", pageWidth - margin, 21, {
    align: "right",
  });

  let y = 44;

  // Section 1: Summary KPI Strip
  doc.setFillColor(245, 249, 248);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "F");
  doc.setDrawColor(204, 226, 222);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "S");

  const kpis = [
    {
      label: "Annual Estimated Yield",
      val: `${Math.round(calculation.estimatedAnnualWaterLitres).toLocaleString("en-IN")} L`,
    },
    {
      label: "Catchment Area",
      val: `${calculation.input.roofAreaM2} m²`,
    },
    {
      label: "Annual Rainfall",
      val: `${Math.round(calculation.input.annualRainfallMm).toLocaleString("en-IN")} mm`,
    },
    {
      label: "Feasibility Rating",
      val: `${feasibility.rating} (${feasibility.overallScore}/100)`,
    },
  ];

  const colW = contentWidth / kpis.length;
  kpis.forEach((k, i) => {
    const x = margin + i * colW + 4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x, y + 8);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(16, 43, 53);
    doc.text(k.val, x, y + 17);
  });

  y += 32;

  // Section 2: Site & Input Parameters
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(16, 43, 53);
  doc.text("1. Catchment, Location & Rainfall Parameters", margin, y);
  y += 4;

  const sourceMeta = DATA_SOURCE_LABELS[calculation.input.rainfallSourceType];
  const roofLabel = ROOF_TYPE_CONFIGS[calculation.input.roofType]?.label ?? calculation.input.roofType;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: { fillColor: [16, 43, 53], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 58 } },
    head: [["Parameter", "Value"]],
    body: [
      [
        "Location",
        `${calculation.input.locationName}${calculation.input.state ? `, ${calculation.input.state}` : ""}`,
      ],
      [
        "Coordinates",
        calculation.input.latitude !== null && calculation.input.longitude !== null
          ? `${calculation.input.latitude.toFixed(4)}, ${calculation.input.longitude.toFixed(4)}`
          : "Not specified",
      ],
      ["Roof / Catchment Area", `${calculation.input.roofAreaM2} m²`],
      ["Roof Surface Type", roofLabel],
      [
        "Runoff Coefficient (C)",
        `${calculation.input.runoffCoefficient.toFixed(2)} (planning assumption based on roof type & condition)`,
      ],
      [
        "Annual Rainfall (R)",
        `${Math.round(calculation.input.annualRainfallMm).toLocaleString("en-IN")} mm/year`,
      ],
      [
        "Rainfall Source",
        `${calculation.input.rainfallSource || "Manual input"}${calculation.input.rainfallYear ? ` (${calculation.input.rainfallYear})` : ""}`,
      ],
      ["Data Classification", sourceMeta.label],
      [
        "Daily Water Demand",
        calculation.input.dailyWaterDemandLitres
          ? `${calculation.input.dailyWaterDemandLitres.toLocaleString("en-IN")} L/day (${Math.round(calculation.annualDemandLitres ?? 0).toLocaleString("en-IN")} L/year)`
          : "Not specified",
      ],
    ],
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;

  // Section 3: Formula & Calculation Breakdown
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(16, 43, 53);
  doc.text("2. Scientific Formula & Calculation", margin, y);
  y += 5;

  doc.setFillColor(230, 251, 246);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(13, 148, 136);
  doc.text("Formula: Q = A × R × C   (1 mm rain on 1 m² = 1 litre)", margin + 4, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(16, 43, 53);
  doc.text(`Gross Annual Yield: ${calculation.substitutionText}`, margin + 4, y + 14);
  const netLine =
    calculation.firstFlushDeductionLitres > 0
      ? `First-Flush Deduction: -${Math.round(calculation.firstFlushDeductionLitres).toLocaleString("en-IN")} L/yr  |  Net Estimated Yield: ${Math.round(calculation.estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/yr`
      : `Net Estimated Yield: ${Math.round(calculation.estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/yr  (Yield efficiency: ${calculation.effectiveYieldLitresPerM2} L/m²/yr)`;
  doc.text(netLine, margin + 4, y + 20);

  y += 32;

  // Section 4: Monthly Bar Chart + Table (if monthly data exists)
  if (calculation.monthlyBreakdown.length === 12) {
    if (y > 195) {
      doc.addPage();
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(16, 43, 53);
    doc.text("3. Monthly Rainfall & Harvestable Water Estimate", margin, y);
    y += 5;

    // Draw clean vector bar chart
    const chartH = 42;
    const chartX = margin + 8;
    const chartW = contentWidth - 12;
    const maxVal = Math.max(
      ...calculation.monthlyBreakdown.map((m) => m.harvestedLitres),
      1
    );

    doc.setDrawColor(203, 213, 225);
    doc.line(chartX, y + chartH, chartX + chartW, y + chartH);
    doc.line(chartX, y, chartX, y + chartH);

    const slotW = chartW / 12;
    const barW = slotW * 0.58;

    calculation.monthlyBreakdown.forEach((m, idx) => {
      const h = (m.harvestedLitres / maxVal) * (chartH - 5);
      const bx = chartX + idx * slotW + (slotW - barW) / 2;
      const by = y + chartH - h;
      doc.setFillColor(13, 148, 136);
      doc.rect(bx, by, barW, Math.max(h, 0.5), "F");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.8);
      doc.setTextColor(71, 85, 105);
      doc.text(m.label, bx + barW / 2, y + chartH + 4, { align: "center" });
    });

    y += chartH + 9;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "striped",
      headStyles: { fillColor: [13, 148, 136], textColor: 255, fontSize: 8 },
      bodyStyles: { fontSize: 7.8, textColor: [30, 41, 59] },
      head: [["Month", "Rainfall (mm)", "Estimated Harvest (L)", "Est. Demand (L)", "Balance (L)"]],
      body: calculation.monthlyBreakdown.map((m) => [
        m.label,
        m.rainfallMm.toFixed(1),
        Math.round(m.harvestedLitres).toLocaleString("en-IN"),
        m.demandLitres !== undefined
          ? Math.round(m.demandLitres).toLocaleString("en-IN")
          : "—",
        m.surplusDeficitLitres !== undefined
          ? `${m.surplusDeficitLitres >= 0 ? "+" : ""}${Math.round(m.surplusDeficitLitres).toLocaleString("en-IN")}`
          : "—",
      ]),
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
  }

  // Section 5: Storage Comparison
  if (storage) {
    if (y > 230) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(16, 43, 53);
    doc.text("4. Preliminary Storage Structure Comparison", margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [16, 43, 53], textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8.3, textColor: [30, 41, 59] },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 62 } },
      head: [["Metric", "Result"]],
      body: [
        ["Structure Type", storage.label],
        ["Formula", storage.formulaUsed],
        ["Calculation", storage.substitutionText],
        ["Gross Volume", `${storage.volumeCubicMeters.toFixed(2)} m³ (${Math.round(storage.capacityLitres).toLocaleString("en-IN")} L)`],
        ["Effective Capacity", `${Math.round(storage.effectiveStorageLitres).toLocaleString("en-IN")} L`],
        ["Storage-to-Collection Ratio", `${storage.storageToCollectionRatioPercent.toFixed(1)}% of annual yield`],
        ["Single-Fill Overflow Estimate", `${Math.round(storage.potentialOverflowLitres).toLocaleString("en-IN")} L`],
        [
          "Days of Demand Stored",
          storage.daysOfDemandStored !== null
            ? `${storage.daysOfDemandStored.toFixed(1)} days`
            : "Demand not entered",
        ],
      ],
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  // Section 6: Assumptions & Disclaimer
  if (y > 235) {
    doc.addPage();
    y = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(16, 43, 53);
  doc.text("Assumptions, Limitations & Disclaimer", margin, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);

  const lines = doc.splitTextToSize(
    [
      ...feasibility.assumptions.map((a) => `• ${a}`),
      "",
      `DISCLAIMER: ${feasibility.disclaimer}`,
    ].join("\n"),
    contentWidth
  );
  doc.text(lines, margin, y);

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `RainWise — Preliminary Rainwater Harvesting Feasibility Report  |  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  const safeCity = calculation.input.city.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`rainwise-report-${safeCity || "estimate"}.pdf`);
}
