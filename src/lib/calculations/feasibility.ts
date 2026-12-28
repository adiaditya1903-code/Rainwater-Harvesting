import type {
  CalculationResult,
  FeasibilityAssessment,
  FeasibilityFactor,
  FeasibilityLevel,
  StorageDesignResult,
} from "@/types";

/**
 * Transparent rule-based preliminary feasibility scoring.
 * Never makes unsupported claims such as guaranteed savings or guaranteed recharge.
 */
export function assessFeasibility(
  calculation: CalculationResult,
  storage?: StorageDesignResult | null
): FeasibilityAssessment {
  const { input, estimatedAnnualWaterLitres, demandCoveragePercent, monthlyBreakdown } =
    calculation;
  const factors: FeasibilityFactor[] = [];

  // 1. Annual Rainfall Availability (Weight 30%)
  const r = input.annualRainfallMm;
  let rainScore = 30;
  let rainStatus: FeasibilityLevel = "Limited";
  let rainExp = "";
  if (r >= 900) {
    rainScore = 92;
    rainStatus = "High";
    rainExp = `${r} mm/year provides strong rainwater availability across the catchment.`;
  } else if (r >= 600) {
    rainScore = 72;
    rainStatus = "Moderate";
    rainExp = `${r} mm/year offers meaningful seasonal harvesting potential with appropriate storage.`;
  } else if (r >= 350) {
    rainScore = 50;
    rainStatus = "Moderate";
    rainExp = `${r} mm/year is modest; harvesting works best as a supplementary water source.`;
  } else {
    rainScore = 28;
    rainStatus = "Limited";
    rainExp = `${r} mm/year is relatively low; prioritize drought-resilient storage or recharge pits for intense events.`;
  }
  factors.push({
    criterion: "Annual Rainfall Availability",
    valueLabel: `${Math.round(r).toLocaleString("en-IN")} mm/yr`,
    status: rainStatus,
    score: rainScore,
    weight: 0.3,
    explanation: rainExp,
  });

  // 2. Catchment Area Scale (Weight 25%)
  const area = input.roofAreaM2;
  let areaScore = 40;
  let areaStatus: FeasibilityLevel = "Limited";
  let areaExp = "";
  if (area >= 150) {
    areaScore = 90;
    areaStatus = "High";
    areaExp = `${area} m² catchment captures substantial volume even during moderate storms.`;
  } else if (area >= 75) {
    areaScore = 74;
    areaStatus = "Moderate";
    areaExp = `${area} m² is typical for a residential rooftop and supports practical household storage.`;
  } else if (area >= 35) {
    areaScore = 55;
    areaStatus = "Moderate";
    areaExp = `${area} m² is compact; compact modular tanks or drum arrays are generally easiest to fit.`;
  } else {
    areaScore = 35;
    areaStatus = "Limited";
    areaExp = `${area} m² limits total harvest volume; focus on direct non-potable reuse.`;
  }
  factors.push({
    criterion: "Catchment Area Scale",
    valueLabel: `${area} m²`,
    status: areaStatus,
    score: areaScore,
    weight: 0.25,
    explanation: areaExp,
  });

  // 3. Runoff Surface Efficiency (Weight 20%)
  const c = input.runoffCoefficient;
  let cScore = 45;
  let cStatus: FeasibilityLevel = "Limited";
  if (c >= 0.85) {
    cScore = 92;
    cStatus = "High";
  } else if (c >= 0.75) {
    cScore = 75;
    cStatus = "Moderate";
  } else {
    cScore = 52;
    cStatus = "Limited";
  }
  factors.push({
    criterion: "Roof Runoff Coefficient (Assumed)",
    valueLabel: `C = ${c.toFixed(2)}`,
    status: cStatus,
    score: cScore,
    weight: 0.2,
    explanation: `Assumed coefficient for ${input.roofType} roof; actual efficiency depends on cleanliness, slope, cracks, and gutter capture.`,
  });

  // 4. Demand Coverage Potential OR Annual Yield (Weight 25%)
  if (demandCoveragePercent !== null) {
    let dScore = 35;
    let dStatus: FeasibilityLevel = "Limited";
    if (demandCoveragePercent >= 40) {
      dScore = 90;
      dStatus = "High";
    } else if (demandCoveragePercent >= 20) {
      dScore = 70;
      dStatus = "Moderate";
    } else if (demandCoveragePercent >= 10) {
      dScore = 52;
      dStatus = "Moderate";
    }
    factors.push({
      criterion: "Indicative Annual Demand Coverage",
      valueLabel: `${Math.min(demandCoveragePercent, 999).toFixed(1)}%`,
      status: dStatus,
      score: dScore,
      weight: 0.25,
      explanation: `Compares gross-adjusted annual yield against entered daily demand (ignores timing mismatches between monsoon supply and dry-season demand).`,
    });
  } else {
    let yScore = 40;
    let yStatus: FeasibilityLevel = "Limited";
    if (estimatedAnnualWaterLitres >= 100_000) {
      yScore = 92;
      yStatus = "High";
    } else if (estimatedAnnualWaterLitres >= 40_000) {
      yScore = 72;
      yStatus = "Moderate";
    } else if (estimatedAnnualWaterLitres >= 15_000) {
      yScore = 52;
      yStatus = "Moderate";
    }
    factors.push({
      criterion: "Estimated Annual Collection Volume",
      valueLabel: `${Math.round(estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/yr`,
      status: yStatus,
      score: yScore,
      weight: 0.25,
      explanation:
        "Add a daily water demand estimate in the calculator to refine demand-coverage scoring.",
    });
  }

  const overallScore = Math.round(
    factors.reduce((sum, f) => sum + f.score * f.weight, 0)
  );
  const rating: FeasibilityLevel =
    overallScore >= 75 ? "High" : overallScore >= 52 ? "Moderate" : "Limited";

  // Check seasonality concentration if monthly data is available
  let peakMonthShare = 0;
  if (monthlyBreakdown.length === 12 && estimatedAnnualWaterLitres > 0) {
    const sorted = [...monthlyBreakdown].sort(
      (a, b) => b.harvestedLitres - a.harvestedLitres
    );
    const top3 = sorted.slice(0, 3).reduce((s, m) => s + m.harvestedLitres, 0);
    peakMonthShare = Math.round((top3 / calculation.grossAnnualWaterLitres) * 100);
  }

  const summary =
    rating === "High"
      ? `Preliminary assessment indicates strong harvesting potential (~${Math.round(estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/year). Site inspection of gutters, downpipes, storage space, and water quality filtration is recommended before implementation.`
      : rating === "Moderate"
        ? `Preliminary assessment indicates moderate, practical harvesting potential (~${Math.round(estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/year) as a supplementary water source. Combining modest storage with overflow routing may improve utilization.`
        : `Preliminary assessment indicates limited volume potential (~${Math.round(estimatedAnnualWaterLitres).toLocaleString("en-IN")} L/year) under the entered parameters. Consider targeted non-potable reuse or shared institutional/community catchment planning.`;

  const recommendedStructures: FeasibilityAssessment["recommendedStructures"] = [
    {
      type: area >= 100 ? "rectangular_tank" : "cylindrical_tank",
      title: area >= 100 ? "Rectangular / Underground Sump" : "Cylindrical Storage Tank",
      suitability:
        estimatedAnnualWaterLitres >= 25_000 ? "Recommended" : "Suitable Option",
      reason:
        area >= 100
          ? "Efficient footprint for higher rooftop volumes and underground masonry/RCC sumps."
          : "Compact modular tanks (e.g., HDPE/ferrocement) are well suited for smaller roofs and gradual expansion.",
    },
    {
      type: "recharge_pit",
      title: "Groundwater Recharge Pit",
      suitability:
        peakMonthShare >= 50 || estimatedAnnualWaterLitres >= 50_000
          ? "Recommended"
          : "Conditional",
      reason:
        peakMonthShare >= 50
          ? `Approximately ${peakMonthShare}% of rainfall falls in just 3 peak months, making overflow diversion to a recharge pit a practical complement (subject to soil percolation testing).`
          : "Useful for managing monsoon overflow where local soil is permeable and groundwater depth is safe.",
    },
    {
      type: "farm_pond",
      title: "Farm Pond",
      suitability:
        area >= 200 || estimatedAnnualWaterLitres >= 150_000
          ? "Suitable Option"
          : "Conditional",
      reason:
        "More appropriate for agricultural plots, rural campuses, or larger multi-building catchments where open land is available.",
    },
  ];

  const assumptions = [
    `Runoff coefficient (${c.toFixed(2)}) is an engineering planning assumption; it accounts for evaporation, wetting, and minor splash losses on the roof surface.`,
    calculation.firstFlushDeductionLitres > 0
      ? `First-flush diversion (${Math.round(calculation.firstFlushDeductionLitres).toLocaleString("en-IN")} L/year) is modeled separately from C to avoid double-counting.`
      : "No separate first-flush diversion volume was deducted in this run.",
    storage
      ? `Single-cycle overflow estimate compares annual collection to a static ${Math.round(storage.effectiveStorageLitres).toLocaleString("en-IN")} L capacity; actual overflow is lower when water is used continuously between rain events.`
      : "Monthly balance assumes even daily water demand if entered.",
  ];

  return {
    overallScore,
    rating,
    summary,
    recommendedStructures,
    factors,
    assumptions,
    disclaimer:
      "This feasibility output is a preliminary educational and planning estimate based solely on the entered parameters and assumed coefficients. It does not constitute structural, hydrological, plumbing, or potable water safety certification. Consult a qualified civil engineer or hydrogeologist before construction.",
  };
}
