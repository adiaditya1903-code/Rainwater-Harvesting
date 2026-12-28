import type {
  CylindricalDimensions,
  FarmPondDimensions,
  RechargePitDimensions,
  RectangularDimensions,
  StorageDesignInput,
  StorageDesignResult,
  StructureType,
} from "@/types";
import { roundToTwo } from "./harvest.ts";

export const STRUCTURE_LABELS: Record<StructureType, string> = {
  rectangular_tank: "Rectangular Storage Tank",
  cylindrical_tank: "Cylindrical Storage Tank",
  farm_pond: "Farm Pond (Truncated Pyramid)",
  recharge_pit: "Groundwater Recharge Pit",
};

/**
 * Computes storage volume in m³ and litres (1 m³ = 1000 litres)
 * and compares capacity with estimated annual collection.
 */
export function calculateStorageCapacity(
  input: StorageDesignInput
): StorageDesignResult {
  const { structureType, dimensions, annualCollectionLitres, dailyDemandLitres } =
    input;

  if (!Number.isFinite(annualCollectionLitres) || annualCollectionLitres < 0) {
    throw new Error("Annual collection volume must be zero or greater.");
  }

  let volumeCubicMeters = 0;
  let effectiveStorageLitres = 0;
  let formulaUsed = "";
  let substitutionText = "";
  const caveats: string[] = [
    "Tank sizing depends on rainfall seasonality, dry-spell duration, household demand pattern, available space, and desired supply reliability.",
    "This calculation provides an indicative preliminary capacity estimate and is not a structural or geotechnical engineering design.",
  ];

  switch (structureType) {
    case "rectangular_tank": {
      const d = dimensions as RectangularDimensions;
      if (d.lengthM <= 0 || d.widthM <= 0 || d.heightM <= 0) {
        throw new Error("Length, width, and height must all be greater than zero.");
      }
      volumeCubicMeters = d.lengthM * d.widthM * d.heightM;
      effectiveStorageLitres = volumeCubicMeters * 1000;
      formulaUsed = "Volume = L × W × H  |  Capacity (L) = Volume × 1,000";
      substitutionText = `${d.lengthM} m × ${d.widthM} m × ${d.heightM} m = ${roundToTwo(volumeCubicMeters)} m³ = ${Math.round(effectiveStorageLitres).toLocaleString("en-IN")} L`;
      break;
    }

    case "cylindrical_tank": {
      const d = dimensions as CylindricalDimensions;
      if (d.radiusM <= 0 || d.heightM <= 0) {
        throw new Error("Radius and height must both be greater than zero.");
      }
      volumeCubicMeters = Math.PI * d.radiusM * d.radiusM * d.heightM;
      effectiveStorageLitres = volumeCubicMeters * 1000;
      formulaUsed = "Volume = π × r² × h  |  Capacity (L) = Volume × 1,000";
      substitutionText = `π × (${d.radiusM} m)² × ${d.heightM} m = ${roundToTwo(volumeCubicMeters)} m³ = ${Math.round(effectiveStorageLitres).toLocaleString("en-IN")} L`;
      break;
    }

    case "farm_pond": {
      const d = dimensions as FarmPondDimensions;
      if (
        d.topLengthM <= 0 ||
        d.topWidthM <= 0 ||
        d.bottomLengthM <= 0 ||
        d.bottomWidthM <= 0 ||
        d.depthM <= 0
      ) {
        throw new Error("All farm pond dimensions must be greater than zero.");
      }
      const topArea = d.topLengthM * d.topWidthM;
      const bottomArea = d.bottomLengthM * d.bottomWidthM;
      // Prismoidal / trapezoidal average-area approximation commonly used for farm ponds
      volumeCubicMeters = ((topArea + bottomArea) / 2) * d.depthM;
      effectiveStorageLitres = volumeCubicMeters * 1000;
      formulaUsed =
        "Volume ≈ [(A_top + A_bottom) / 2] × Depth  |  Capacity (L) = Volume × 1,000";
      substitutionText = `[(${roundToTwo(topArea)} + ${roundToTwo(bottomArea)}) / 2] × ${d.depthM} m = ${roundToTwo(volumeCubicMeters)} m³ = ${Math.round(effectiveStorageLitres).toLocaleString("en-IN")} L`;
      caveats.push(
        "Open farm ponds experience evaporation and seepage losses unless lined. Side-slope stability depends on local soil type."
      );
      break;
    }

    case "recharge_pit": {
      const d = dimensions as RechargePitDimensions;
      if (d.lengthM <= 0 || d.widthM <= 0 || d.depthM <= 0) {
        throw new Error("Length, width, and depth must all be greater than zero.");
      }
      if (d.porosityFactor <= 0 || d.porosityFactor > 1) {
        throw new Error("Filter media porosity factor must be between 0.01 and 1.00.");
      }
      volumeCubicMeters = d.lengthM * d.widthM * d.depthM;
      effectiveStorageLitres = volumeCubicMeters * d.porosityFactor * 1000;
      formulaUsed =
        "Pit Volume = L × W × D  |  Effective Void Capacity (L) = Volume × Porosity × 1,000";
      substitutionText = `${d.lengthM} m × ${d.widthM} m × ${d.depthM} m × ${d.porosityFactor.toFixed(2)} = ${roundToTwo(volumeCubicMeters * d.porosityFactor)} m³ void = ${Math.round(effectiveStorageLitres).toLocaleString("en-IN")} L`;
      caveats.push(
        "Recharge pit performance strongly depends on local soil infiltration rate, water table depth, and subsurface geology. A site percolation test is recommended before construction."
      );
      break;
    }

    default:
      throw new Error(`Unsupported structure type: ${String(structureType)}`);
  }

  const capacityLitres = roundToTwo(volumeCubicMeters * 1000);
  const roundedEffective = roundToTwo(effectiveStorageLitres);

  const storageToCollectionRatioPercent =
    annualCollectionLitres > 0
      ? roundToTwo((roundedEffective / annualCollectionLitres) * 100)
      : 0;

  // Simple single-fill annual overflow comparison (note: real tanks cycle multiple times per year)
  const potentialOverflowLitres = roundToTwo(
    Math.max(0, annualCollectionLitres - roundedEffective)
  );

  const daysOfDemandStored =
    dailyDemandLitres && dailyDemandLitres > 0
      ? roundToTwo(roundedEffective / dailyDemandLitres)
      : null;

  let indicativeSuggestion = "";
  if (annualCollectionLitres === 0) {
    indicativeSuggestion =
      "Enter a positive rainwater collection estimate to evaluate storage sizing suitability.";
  } else if (storageToCollectionRatioPercent < 5) {
    indicativeSuggestion =
      "Small buffer storage relative to annual yield (<5%). Multiple refill cycles occur during monsoon; consider pairing with an overflow line to a groundwater recharge pit or larger tank if long dry-spell storage is desired.";
  } else if (storageToCollectionRatioPercent < 15) {
    indicativeSuggestion =
      "Typical household-scale buffer storage (5–15% of annual yield). Practical for regular monsoon replenishment when paired with continuous use and safe overflow routing.";
  } else if (storageToCollectionRatioPercent <= 35) {
    indicativeSuggestion =
      "Substantial seasonal buffer capacity (15–35% of annual yield). Can smooth out mid-monsoon dry breaks, subject to structural cost and space constraints.";
  } else {
    indicativeSuggestion =
      "Large capacity relative to annual catchment yield (>35%). Confirm whether the tank is expected to fill in your climate before investing in excavation or tank cost.";
  }

  return {
    structureType,
    label: STRUCTURE_LABELS[structureType],
    dimensions,
    volumeCubicMeters: roundToTwo(volumeCubicMeters),
    capacityLitres,
    effectiveStorageLitres: roundedEffective,
    formulaUsed,
    substitutionText,
    annualCollectionLitres: roundToTwo(annualCollectionLitres),
    storageToCollectionRatioPercent,
    potentialOverflowLitres,
    daysOfDemandStored,
    indicativeSuggestion,
    caveats,
    createdAt: new Date().toISOString(),
  };
}
