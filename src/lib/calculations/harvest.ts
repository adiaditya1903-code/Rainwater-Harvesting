import type {
  CalculationInput,
  CalculationResult,
  MonthlyHarvestPoint,
  MonthlyRainfallPoint,
  RoofType,
  RoofTypeConfig,
} from "@/types";
import { DAYS_IN_MONTH, MONTH_LABELS } from "../utils.ts";

/**
 * Standard indicative runoff coefficients for common roofing surfaces.
 * Note: Values are conservative planning assumptions and depend on roof age,
 * slope, surface cracks, algae growth, gutter sizing, and rainfall intensity.
 */
export const ROOF_TYPE_CONFIGS: Record<RoofType, RoofTypeConfig> = {
  metal: {
    id: "metal",
    label: "Metal Sheet (GI / Aluminium / Colorbond)",
    defaultCoefficient: 0.9,
    minRecommended: 0.8,
    maxRecommended: 0.95,
    description: "Smooth, non-absorbent sloped sheet roofing with low surface retention.",
    conditionNote: "Lower towards 0.80 if corroded, heavily textured, or with leaky gutters.",
  },
  concrete: {
    id: "concrete",
    label: "Reinforced Concrete (RCC Flat Roof)",
    defaultCoefficient: 0.85,
    minRecommended: 0.7,
    maxRecommended: 0.85,
    description: "Common terrace roofing in Indian homes and institutions.",
    conditionNote: "Older porous concrete or ponding terraces typically yield 0.70–0.80.",
  },
  tile: {
    id: "tile",
    label: "Tiled Roof (Clay / Mangalore / Slate)",
    defaultCoefficient: 0.8,
    minRecommended: 0.75,
    maxRecommended: 0.85,
    description: "Sloped overlapping tiles offering good drainage with minor joint retention.",
    conditionNote: "Unsealed porous clay tiles absorb more moisture during light showers.",
  },
  other: {
    id: "other",
    label: "Other / Mixed Surface",
    defaultCoefficient: 0.7,
    minRecommended: 0.5,
    maxRecommended: 0.85,
    description: "Asbestos-free composite sheets, mixed roofs, or weathered terraces.",
    conditionNote: "Use a site-appropriate assumption; green/vegetated roofs are much lower (0.2–0.5).",
  },
};

export function getDefaultRunoffCoefficient(roofType: RoofType): number {
  return ROOF_TYPE_CONFIGS[roofType]?.defaultCoefficient ?? 0.7;
}

/**
 * Scientifically dimensioned rooftop rainwater harvesting calculation.
 *
 * Formula:
 *   Q = A × R × C
 *
 * Because 1 mm of rain falling on 1 m² equals 0.001 m³ = 1 litre,
 * the product directly yields harvestable water in litres.
 */
export function computeHarvestVolumeLitres(
  roofAreaM2: number,
  rainfallMm: number,
  runoffCoefficient: number
): number {
  if (
    !Number.isFinite(roofAreaM2) ||
    !Number.isFinite(rainfallMm) ||
    !Number.isFinite(runoffCoefficient)
  ) {
    throw new Error("All calculation inputs must be finite numbers.");
  }
  if (roofAreaM2 <= 0) {
    throw new Error("Roof catchment area must be greater than zero.");
  }
  if (rainfallMm < 0) {
    throw new Error("Rainfall cannot be negative.");
  }
  if (runoffCoefficient <= 0 || runoffCoefficient > 1) {
    throw new Error("Runoff coefficient must be greater than 0 and at most 1.");
  }

  return roundToTwo(roofAreaM2 * rainfallMm * runoffCoefficient);
}

/**
 * Builds monthly rainfall points from an annual total only when the caller
 * explicitly indicates whether to leave monthly breakdown empty or use a provided array.
 * We NEVER fabricate hidden rainfall distributions silently.
 */
export function normalizeMonthlyRainfall(
  monthlyRainfall?: MonthlyRainfallPoint[]
): MonthlyRainfallPoint[] {
  if (!monthlyRainfall || monthlyRainfall.length === 0) return [];
  const byMonth = new Map<number, number>();
  for (const pt of monthlyRainfall) {
    if (pt.month >= 1 && pt.month <= 12) {
      if (pt.rainfall_mm < 0) {
        throw new Error(`Monthly rainfall for month ${pt.month} cannot be negative.`);
      }
      byMonth.set(pt.month, pt.rainfall_mm);
    }
  }
  return Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1;
    return {
      month,
      label: MONTH_LABELS[idx],
      rainfall_mm: roundToTwo(byMonth.get(month) ?? 0),
    };
  });
}

export function calculateRainwaterHarvesting(
  input: CalculationInput
): CalculationResult {
  const {
    roofAreaM2,
    runoffCoefficient,
    rainfallInputMode,
    dailyWaterDemandLitres,
    firstFlushLossLitresPerRainEvent = 0,
    estimatedRainEventsPerYear = 0,
  } = input;

  if (roofAreaM2 <= 0) {
    throw new Error("Roof area must be greater than zero m².");
  }
  if (runoffCoefficient <= 0 || runoffCoefficient > 1) {
    throw new Error("Runoff coefficient must be between 0.01 and 1.00.");
  }

  let annualRainfallMm = input.annualRainfallMm;
  let monthlyBreakdown: MonthlyHarvestPoint[] = [];

  if (
    input.monthlyRainfall &&
    input.monthlyRainfall.length === 12 &&
    (rainfallInputMode === "dataset" || rainfallInputMode === "manual_monthly")
  ) {
    const normalized = normalizeMonthlyRainfall(input.monthlyRainfall);
    annualRainfallMm = roundToTwo(
      normalized.reduce((sum, item) => sum + item.rainfall_mm, 0)
    );
    monthlyBreakdown = normalized.map((m, idx) => {
      const harvestedLitres = computeHarvestVolumeLitres(
        roofAreaM2,
        m.rainfall_mm,
        runoffCoefficient
      );
      const monthlyDemand =
        dailyWaterDemandLitres && dailyWaterDemandLitres > 0
          ? roundToTwo(dailyWaterDemandLitres * DAYS_IN_MONTH[idx])
          : undefined;
      return {
        month: m.month,
        label: m.label,
        rainfallMm: m.rainfall_mm,
        harvestedLitres,
        demandLitres: monthlyDemand,
        surplusDeficitLitres:
          monthlyDemand !== undefined
            ? roundToTwo(harvestedLitres - monthlyDemand)
            : undefined,
      };
    });
  } else {
    if (annualRainfallMm < 0) {
      throw new Error("Annual rainfall cannot be negative.");
    }
  }

  // Sum of monthly harvesting estimates when monthly data exists,
  // otherwise direct annual formula Q = A × R × C.
  const grossAnnualWaterLitres =
    monthlyBreakdown.length === 12
      ? roundToTwo(
          monthlyBreakdown.reduce((sum, item) => sum + item.harvestedLitres, 0)
        )
      : computeHarvestVolumeLitres(roofAreaM2, annualRainfallMm, runoffCoefficient);

  // Transparent optional first-flush diversion deduction.
  // Explicitly kept separate from the runoff coefficient C to prevent double-counting.
  const rawFirstFlush =
    firstFlushLossLitresPerRainEvent > 0 && estimatedRainEventsPerYear > 0
      ? firstFlushLossLitresPerRainEvent * estimatedRainEventsPerYear
      : 0;
  const firstFlushDeductionLitres = roundToTwo(
    Math.min(rawFirstFlush, grossAnnualWaterLitres)
  );
  const estimatedAnnualWaterLitres = roundToTwo(
    Math.max(0, grossAnnualWaterLitres - firstFlushDeductionLitres)
  );

  const annualDemandLitres =
    dailyWaterDemandLitres && dailyWaterDemandLitres > 0
      ? roundToTwo(dailyWaterDemandLitres * 365)
      : null;

  const demandCoveragePercent =
    annualDemandLitres && annualDemandLitres > 0
      ? roundToTwo((estimatedAnnualWaterLitres / annualDemandLitres) * 100)
      : null;

  const effectiveYieldLitresPerM2 = roundToTwo(
    estimatedAnnualWaterLitres / roofAreaM2
  );

  return {
    input: {
      ...input,
      annualRainfallMm: roundToTwo(annualRainfallMm),
    },
    grossAnnualWaterLitres,
    firstFlushDeductionLitres,
    estimatedAnnualWaterLitres,
    monthlyBreakdown,
    effectiveYieldLitresPerM2,
    formulaText: "Q = A × R × C",
    substitutionText: `${roundToTwo(roofAreaM2)} m² × ${roundToTwo(annualRainfallMm)} mm × ${runoffCoefficient.toFixed(2)} = ${Math.round(grossAnnualWaterLitres).toLocaleString("en-IN")} litres/year`,
    demandCoveragePercent,
    annualDemandLitres,
    createdAt: new Date().toISOString(),
  };
}

export function roundToTwo(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}
