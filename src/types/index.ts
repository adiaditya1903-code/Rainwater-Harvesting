export type RoofType = "concrete" | "metal" | "tile" | "other";

export type DataSourceType =
  | "verified_historical"
  | "user_entered"
  | "sample_demo"
  | "forecast";

export type StructureType =
  | "rectangular_tank"
  | "cylindrical_tank"
  | "farm_pond"
  | "recharge_pit";

export type FeasibilityLevel = "High" | "Moderate" | "Limited";

export interface MonthlyRainfallPoint {
  month: number; // 1-12
  label: string; // Jan, Feb, ...
  rainfall_mm: number;
}

export interface RainfallDataset {
  id: string;
  locationId: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  year: number;
  source: string;
  sourceType: DataSourceType;
  retrievalDate: string; // ISO date
  annualRainfallMm: number;
  monthly: MonthlyRainfallPoint[];
  notes?: string;
}

export interface LocationInfo {
  id: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  region?: string;
}

export interface RoofTypeConfig {
  id: RoofType;
  label: string;
  defaultCoefficient: number;
  minRecommended: number;
  maxRecommended: number;
  description: string;
  conditionNote: string;
}

export interface CalculationInput {
  locationName: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  roofAreaM2: number;
  roofType: RoofType;
  runoffCoefficient: number;
  rainfallInputMode: "dataset" | "manual_annual" | "manual_monthly";
  datasetId?: string;
  rainfallYear?: number;
  rainfallSource?: string;
  rainfallSourceType: DataSourceType;
  annualRainfallMm: number;
  monthlyRainfall?: MonthlyRainfallPoint[];
  dailyWaterDemandLitres?: number;
  householdMembers?: number;
  firstFlushLossLitresPerRainEvent?: number;
  estimatedRainEventsPerYear?: number;
}

export interface MonthlyHarvestPoint {
  month: number;
  label: string;
  rainfallMm: number;
  harvestedLitres: number;
  demandLitres?: number;
  surplusDeficitLitres?: number;
}

export interface CalculationResult {
  id?: string;
  userId?: string | null;
  locationId?: string | null;
  input: CalculationInput;
  grossAnnualWaterLitres: number;
  firstFlushDeductionLitres: number;
  estimatedAnnualWaterLitres: number;
  monthlyBreakdown: MonthlyHarvestPoint[];
  effectiveYieldLitresPerM2: number;
  formulaText: string;
  substitutionText: string;
  demandCoveragePercent: number | null;
  annualDemandLitres: number | null;
  createdAt: string;
  storageDesign?: StorageDesignResult;
}

export interface RectangularDimensions {
  lengthM: number;
  widthM: number;
  heightM: number;
}

export interface CylindricalDimensions {
  radiusM: number;
  heightM: number;
}

export interface FarmPondDimensions {
  topLengthM: number;
  topWidthM: number;
  bottomLengthM: number;
  bottomWidthM: number;
  depthM: number;
}

export interface RechargePitDimensions {
  lengthM: number;
  widthM: number;
  depthM: number;
  porosityFactor: number; // e.g. 0.40 for gravel/boulder fill
}

export type StorageDimensions =
  | RectangularDimensions
  | CylindricalDimensions
  | FarmPondDimensions
  | RechargePitDimensions;

export interface StorageDesignInput {
  structureType: StructureType;
  dimensions: StorageDimensions;
  annualCollectionLitres: number;
  monthlyCollectionLitres?: number[];
  dailyDemandLitres?: number;
  calculationId?: string;
}

export interface StorageDesignResult {
  id?: string;
  structureType: StructureType;
  label: string;
  dimensions: StorageDimensions;
  volumeCubicMeters: number;
  capacityLitres: number;
  effectiveStorageLitres: number; // accounts for porosity in recharge pit
  formulaUsed: string;
  substitutionText: string;
  annualCollectionLitres: number;
  storageToCollectionRatioPercent: number;
  potentialOverflowLitres: number;
  daysOfDemandStored: number | null;
  indicativeSuggestion: string;
  caveats: string[];
  createdAt: string;
}

export interface FeasibilityFactor {
  criterion: string;
  valueLabel: string;
  status: FeasibilityLevel;
  score: number; // 0-100
  weight: number;
  explanation: string;
}

export interface FeasibilityAssessment {
  overallScore: number;
  rating: FeasibilityLevel;
  summary: string;
  recommendedStructures: {
    type: StructureType;
    title: string;
    suitability: "Recommended" | "Suitable Option" | "Conditional";
    reason: string;
  }[];
  factors: FeasibilityFactor[];
  assumptions: string[];
  disclaimer: string;
}

export interface SavedCalculationRecord {
  id: string;
  user_id?: string | null;
  location_name: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  roof_area: number;
  roof_type: RoofType;
  rainfall_mm: number;
  rainfall_source: string;
  rainfall_source_type: DataSourceType;
  rainfall_year: number | null;
  runoff_coefficient: number;
  first_flush_loss_litres: number;
  estimated_water_litres: number;
  monthly_data: MonthlyHarvestPoint[];
  daily_demand_litres: number | null;
  notes?: string | null;
  created_at: string;
  is_local_only?: boolean;
  storage_designs?: StorageDesignResult[];
}
