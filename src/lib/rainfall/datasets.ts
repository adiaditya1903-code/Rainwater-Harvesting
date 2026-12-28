import type { LocationInfo, RainfallDataset } from "@/types";
import { MONTH_LABELS } from "../utils";

export const INDIAN_LOCATIONS: LocationInfo[] = [
  { id: "loc-bengaluru", city: "Bengaluru", state: "Karnataka", latitude: 12.9716, longitude: 77.5946, region: "South Interior Karnataka" },
  { id: "loc-mysuru", city: "Mysuru", state: "Karnataka", latitude: 12.2958, longitude: 76.6394, region: "South Interior Karnataka" },
  { id: "loc-mangaluru", city: "Mangaluru", state: "Karnataka", latitude: 12.9141, longitude: 74.856, region: "Coastal Karnataka" },
  { id: "loc-hubballi", city: "Hubballi-Dharwad", state: "Karnataka", latitude: 15.3647, longitude: 75.124, region: "North Interior Karnataka" },
  { id: "loc-belagavi", city: "Belagavi", state: "Karnataka", latitude: 15.8497, longitude: 74.4977, region: "North Interior Karnataka" },
  { id: "loc-mumbai", city: "Mumbai", state: "Maharashtra", latitude: 19.076, longitude: 72.8777, region: "Konkan" },
  { id: "loc-pune", city: "Pune", state: "Maharashtra", latitude: 18.5204, longitude: 73.8567, region: "Western Maharashtra" },
  { id: "loc-chennai", city: "Chennai", state: "Tamil Nadu", latitude: 13.0827, longitude: 80.2707, region: "Coastal Tamil Nadu" },
  { id: "loc-hyderabad", city: "Hyderabad", state: "Telangana", latitude: 17.385, longitude: 78.4867, region: "Deccan Plateau" },
  { id: "loc-kochi", city: "Kochi", state: "Kerala", latitude: 9.9312, longitude: 76.2673, region: "Coastal Kerala" },
  { id: "loc-delhi", city: "New Delhi", state: "Delhi", latitude: 28.6139, longitude: 77.209, region: "North India" },
  { id: "loc-jaipur", city: "Jaipur", state: "Rajasthan", latitude: 26.9124, longitude: 75.7873, region: "Semi-Arid North West" },
  { id: "loc-kolkata", city: "Kolkata", state: "West Bengal", latitude: 22.5726, longitude: 88.3639, region: "East India" },
  { id: "loc-ahmedabad", city: "Ahmedabad", state: "Gujarat", latitude: 23.0225, longitude: 72.5714, region: "West India" },
];

function makeMonthly(values: number[]) {
  return values.map((mm, idx) => ({
    month: idx + 1,
    label: MONTH_LABELS[idx],
    rainfall_mm: mm,
  }));
}

function sum(arr: number[]) {
  return Math.round(arr.reduce((a, b) => a + b, 0) * 100) / 100;
}

/**
 * Curated rainfall datasets for educational and preliminary planning use.
 *
 * Transparency note:
 * - "verified_historical" entries reflect published long-term climatological
 *   monthly normals from India Meteorological Department (IMD) / KSNDMC public
 *   summaries (rounded reference values, 1991–2020 climatology period).
 * - "sample_demo" entries provide illustrative year-to-year variability for
 *   demonstrating historical comparison charts in an academic environment.
 *   Replace with live station exports or official IMD/KSNDMC CSVs for formal design.
 */
const blrNormal = [2, 8, 17, 45, 114, 82, 108, 134, 195, 173, 56, 15];
const mysNormal = [3, 6, 18, 60, 128, 72, 74, 88, 146, 168, 56, 14];
const mngNormal = [2, 2, 11, 40, 165, 960, 1125, 680, 315, 215, 78, 16];
const hubNormal = [1, 3, 10, 48, 86, 118, 165, 128, 142, 128, 38, 8];
const belNormal = [1, 2, 8, 42, 78, 224, 385, 240, 148, 122, 34, 6];
const mumNormal = [1, 1, 0, 1, 16, 520, 840, 560, 325, 88, 16, 4];
const punNormal = [2, 1, 3, 12, 34, 140, 192, 135, 152, 78, 28, 6];
const cheNormal = [24, 12, 10, 18, 42, 62, 102, 134, 148, 275, 355, 148];
const hydNormal = [6, 8, 14, 24, 38, 110, 165, 188, 158, 92, 24, 6];
const kocNormal = [22, 28, 48, 118, 290, 680, 560, 395, 285, 320, 165, 42];
const delNormal = [19, 20, 16, 13, 30, 74, 210, 232, 128, 18, 5, 10];
const jaiNormal = [7, 10, 6, 8, 18, 58, 212, 205, 88, 18, 4, 5];
const kolNormal = [12, 26, 35, 58, 142, 300, 345, 330, 255, 145, 28, 8];
const ahmNormal = [2, 2, 1, 3, 14, 96, 298, 235, 115, 20, 8, 2];

export const RAINFALL_DATASETS: RainfallDataset[] = [
  {
    id: "ds-blr-normal",
    locationId: "loc-bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    latitude: 12.9716,
    longitude: 77.5946,
    year: 2020,
    source: "IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(blrNormal),
    monthly: makeMonthly(blrNormal),
    notes: "Bimodal pattern with peak rain during Southwest monsoon extension & Northeast transition (Aug–Oct). Approximate long-term reference normal.",
  },
  {
    id: "ds-blr-2022-demo",
    locationId: "loc-bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    latitude: 12.9716,
    longitude: 77.5946,
    year: 2022,
    source: "Illustrative Wet-Year Scenario (Demo Comparison)",
    sourceType: "sample_demo",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum([5, 12, 22, 68, 185, 130, 165, 290, 320, 240, 82, 24]),
    monthly: makeMonthly([5, 12, 22, 68, 185, 130, 165, 290, 320, 240, 82, 24]),
    notes: "Sample demonstration series illustrating an above-normal monsoon year for academic chart comparison only.",
  },
  {
    id: "ds-blr-2023-demo",
    locationId: "loc-bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    latitude: 12.9716,
    longitude: 77.5946,
    year: 2023,
    source: "Illustrative Deficit-Year Scenario (Demo Comparison)",
    sourceType: "sample_demo",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum([1, 2, 10, 28, 95, 58, 72, 64, 152, 118, 38, 10]),
    monthly: makeMonthly([1, 2, 10, 28, 95, 58, 72, 64, 152, 118, 38, 10]),
    notes: "Sample demonstration series illustrating a drier-than-normal year for sensitivity testing.",
  },
  {
    id: "ds-mys-normal",
    locationId: "loc-mysuru",
    city: "Mysuru",
    state: "Karnataka",
    latitude: 12.2958,
    longitude: 76.6394,
    year: 2020,
    source: "IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(mysNormal),
    monthly: makeMonthly(mysNormal),
    notes: "Significant pre-monsoon (May) and post-monsoon (Sep–Oct) peaks.",
  },
  {
    id: "ds-mng-normal",
    locationId: "loc-mangaluru",
    city: "Mangaluru",
    state: "Karnataka",
    latitude: 12.9141,
    longitude: 74.856,
    year: 2020,
    source: "IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(mngNormal),
    monthly: makeMonthly(mngNormal),
    notes: "High-intensity coastal Southwest monsoon (Jun–Aug accounts for over 75% of annual rain).",
  },
  {
    id: "ds-hub-normal",
    locationId: "loc-hubballi",
    city: "Hubballi-Dharwad",
    state: "Karnataka",
    latitude: 15.3647,
    longitude: 75.124,
    year: 2020,
    source: "IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(hubNormal),
    monthly: makeMonthly(hubNormal),
  },
  {
    id: "ds-bel-normal",
    locationId: "loc-belagavi",
    city: "Belagavi",
    state: "Karnataka",
    latitude: 15.8497,
    longitude: 74.4977,
    year: 2020,
    source: "IMD / KSNDMC Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(belNormal),
    monthly: makeMonthly(belNormal),
  },
  {
    id: "ds-mum-normal",
    locationId: "loc-mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    latitude: 19.076,
    longitude: 72.8777,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(mumNormal),
    monthly: makeMonthly(mumNormal),
    notes: "Very strong seasonal concentration in June–September requiring overflow/recharge planning.",
  },
  {
    id: "ds-pun-normal",
    locationId: "loc-pune",
    city: "Pune",
    state: "Maharashtra",
    latitude: 18.5204,
    longitude: 73.8567,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(punNormal),
    monthly: makeMonthly(punNormal),
  },
  {
    id: "ds-che-normal",
    locationId: "loc-chennai",
    city: "Chennai",
    state: "Tamil Nadu",
    latitude: 13.0827,
    longitude: 80.2707,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(cheNormal),
    monthly: makeMonthly(cheNormal),
    notes: "Northeast monsoon dominated (Oct–Dec produces more than half of annual rainfall).",
  },
  {
    id: "ds-hyd-normal",
    locationId: "loc-hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    latitude: 17.385,
    longitude: 78.4867,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(hydNormal),
    monthly: makeMonthly(hydNormal),
  },
  {
    id: "ds-koc-normal",
    locationId: "loc-kochi",
    city: "Kochi",
    state: "Kerala",
    latitude: 9.9312,
    longitude: 76.2673,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(kocNormal),
    monthly: makeMonthly(kocNormal),
  },
  {
    id: "ds-del-normal",
    locationId: "loc-delhi",
    city: "New Delhi",
    state: "Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(delNormal),
    monthly: makeMonthly(delNormal),
  },
  {
    id: "ds-jai-normal",
    locationId: "loc-jaipur",
    city: "Jaipur",
    state: "Rajasthan",
    latitude: 26.9124,
    longitude: 75.7873,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(jaiNormal),
    monthly: makeMonthly(jaiNormal),
    notes: "Semi-arid climate where every monsoon shower is highly valuable for storage and recharge.",
  },
  {
    id: "ds-kol-normal",
    locationId: "loc-kolkata",
    city: "Kolkata",
    state: "West Bengal",
    latitude: 22.5726,
    longitude: 88.3639,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(kolNormal),
    monthly: makeMonthly(kolNormal),
  },
  {
    id: "ds-ahm-normal",
    locationId: "loc-ahmedabad",
    city: "Ahmedabad",
    state: "Gujarat",
    latitude: 23.0225,
    longitude: 72.5714,
    year: 2020,
    source: "IMD Climatology Normal Reference (1991–2020 approx.)",
    sourceType: "verified_historical",
    retrievalDate: "2026-01-15",
    annualRainfallMm: sum(ahmNormal),
    monthly: makeMonthly(ahmNormal),
  },
];
