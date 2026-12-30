import karnatakaDb from "@/data/karnataka-ulbs.json";
import type { MonthlyRainfallPoint, RainfallDataset } from "@/types";
import { MONTH_LABELS } from "@/lib/utils";

export interface KarnatakaDistrict {
  districtCode: string;
  name: string;
  localName: string;
  alias: string | null;
  census2011Code: string;
  latitude: number;
  longitude: number;
  annualRainfallMm: number;
  monthlyRainfallMm: number[];
  rainfallSource: string;
}

export interface KarnatakaUlb {
  lgdCode: string;
  name: string;
  officialName: string;
  localName: string;
  classification: string;
  classificationCode: string;
  districtCode: string;
  districtName: string;
  census2011Code: string;
  latitude: number;
  longitude: number;
  annualRainfallMm: number;
  rainfallSource: string;
  mappingSource: "LGD_WARD_COVERAGE" | "OFFICIAL_NOTIFICATION_VERIFIED";
}

export interface StorageRecommendation {
  primarySystem: string;
  suggestedTankLitres: number;
  suggestedDimensions: string;
  secondaryOption: string;
  reason: string;
}

export const KARNATAKA_METADATA = karnatakaDb.metadata;
export const KARNATAKA_DISTRICTS = karnatakaDb.districts as KarnatakaDistrict[];
export const KARNATAKA_ULBS = karnatakaDb.ulbs as KarnatakaUlb[];

export const CLASSIFICATION_SHORT: Record<string, string> = {
  "City Corporation": "CC",
  "City Municipal Council": "CMC",
  "Town Municipal Council": "TMC",
  "Town Panchayat": "TP",
  "Notified Area Committee": "NAC",
};

export function getKarnatakaDistrictByCode(code: string): KarnatakaDistrict | undefined {
  return KARNATAKA_DISTRICTS.find((d) => d.districtCode === code);
}

export function getKarnatakaUlbsByDistrict(districtCode: string): KarnatakaUlb[] {
  if (!districtCode || districtCode === "all") return KARNATAKA_ULBS;
  return KARNATAKA_ULBS.filter((u) => u.districtCode === districtCode);
}

export function getKarnatakaUlbByCode(lgdCode: string): KarnatakaUlb | undefined {
  return KARNATAKA_ULBS.find((u) => u.lgdCode === lgdCode);
}

export function searchKarnatakaUlbs(query: string, districtCode?: string): KarnatakaUlb[] {
  const pool =
    districtCode && districtCode !== "all"
      ? getKarnatakaUlbsByDistrict(districtCode)
      : KARNATAKA_ULBS;
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (u) =>
      u.name.toLowerCase().includes(q) ||
      u.officialName.toLowerCase().includes(q) ||
      u.districtName.toLowerCase().includes(q) ||
      u.classification.toLowerCase().includes(q) ||
      u.lgdCode.includes(q) ||
      (u.districtName === "Bengaluru South" && "ramanagara".includes(q))
  );
}

export function searchKarnatakaDistricts(query: string): KarnatakaDistrict[] {
  const q = query.trim().toLowerCase();
  if (!q) return KARNATAKA_DISTRICTS;
  return KARNATAKA_DISTRICTS.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      (d.alias ?? "").toLowerCase().includes(q) ||
      d.districtCode.includes(q)
  );
}

export function ulbToRainfallDataset(ulb: KarnatakaUlb): RainfallDataset {
  const district = getKarnatakaDistrictByCode(ulb.districtCode);
  const monthlyValues = district?.monthlyRainfallMm ?? Array(12).fill(0);
  const monthly: MonthlyRainfallPoint[] = monthlyValues.map((mm, idx) => ({
    month: idx + 1,
    label: MONTH_LABELS[idx],
    rainfall_mm: mm,
  }));

  return {
    id: `ka-ulb-${ulb.lgdCode}`,
    locationId: `ka-dist-${ulb.districtCode}`,
    city: ulb.name,
    state: "Karnataka",
    latitude: ulb.latitude,
    longitude: ulb.longitude,
    year: 2020,
    source: `${ulb.rainfallSource} — ${ulb.districtName} district`,
    sourceType: "verified_historical",
    retrievalDate: KARNATAKA_METADATA.snapshotDate,
    annualRainfallMm: ulb.annualRainfallMm,
    monthly,
    notes: `${ulb.classification} (LGD Code: ${ulb.lgdCode}) in ${ulb.districtName} district.`,
  };
}

/**
 * Simple indicative rainwater storage recommendation based on annual yield & roof size.
 * Preliminary sizing guidance only (not a final structural engineering design).
 */
export function recommendStorageSystem(
  annualYieldLitres: number,
  roofAreaM2: number
): StorageRecommendation {
  if (annualYieldLitres <= 0) {
    return {
      primarySystem: "Compact Buffer Tank",
      suggestedTankLitres: 1000,
      suggestedDimensions: "1.0 m × 1.0 m × 1.0 m",
      secondaryOption: "Small garden rain barrel",
      reason: "Enter positive rainfall and roof area to receive a tailored storage suggestion.",
    };
  }

  // Round indicative buffer size to nearest 1,000 L (~10% of annual yield, clamped reasonably)
  const rawBuffer = Math.max(2000, Math.round((annualYieldLitres * 0.1) / 1000) * 1000);

  if (annualYieldLitres < 35000 || roofAreaM2 < 65) {
    const cap = Math.min(rawBuffer, 5000);
    return {
      primarySystem: "Cylindrical Storage Tank (HDPE / Ferrocement)",
      suggestedTankLitres: cap,
      suggestedDimensions: cap <= 2000 ? "r ≈ 0.70 m × h ≈ 1.3 m" : "r ≈ 0.90 m × h ≈ 2.0 m",
      secondaryOption: "Filtered garden overflow pit",
      reason: "Compact cylindrical tanks fit small rooftops easily and are cost-effective to maintain.",
    };
  }

  if (annualYieldLitres < 150000 || roofAreaM2 < 200) {
    const cap = Math.min(Math.max(rawBuffer, 5000), 15000);
    const length = Math.round((cap / 1000 / 4) * 10) / 10;
    return {
      primarySystem: "Rectangular Sump / Storage Tank",
      suggestedTankLitres: cap,
      suggestedDimensions: `~${length} m × 2.0 m × 2.0 m`,
      secondaryOption: "Groundwater recharge pit for monsoon overflow",
      reason: "An underground sump stores seasonal buffer water efficiently while freeing yard space.",
    };
  }

  if (roofAreaM2 >= 350 || annualYieldLitres >= 350000) {
    const cap = Math.min(Math.max(rawBuffer, 25000), 100000);
    return {
      primarySystem: "Large Underground Sump or Farm Pond",
      suggestedTankLitres: cap,
      suggestedDimensions: `${Math.round(cap / 1000)} m³ modular RCC sump`,
      secondaryOption: "Multiple filtered groundwater recharge pits",
      reason: "Large rooftops generate substantial monsoon runoff suited for campus/commercial storage and aquifer recharge.",
    };
  }

  const cap = Math.min(Math.max(rawBuffer, 10000), 25000);
  return {
    primarySystem: "Rectangular RCC Sump + Recharge Pit",
    suggestedTankLitres: cap,
    suggestedDimensions: `~${Math.round((cap / 1000 / 5) * 10) / 10} m × 2.5 m × 2.0 m`,
    secondaryOption: "Divert excess overflow to a filtered recharge pit",
    reason: "Pairing covered storage with overflow recharge balances everyday supply with peak monsoon flow.",
  };
}
