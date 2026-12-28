import type { LocationInfo, RainfallDataset } from "@/types";
import { INDIAN_LOCATIONS, RAINFALL_DATASETS } from "./datasets";

export interface SeasonalSummary {
  season: string;
  months: string;
  rainfallMm: number;
  sharePercent: number;
}

export function getAllLocations(): LocationInfo[] {
  return INDIAN_LOCATIONS;
}

export function searchLocations(query: string): LocationInfo[] {
  const q = query.trim().toLowerCase();
  if (!q) return INDIAN_LOCATIONS;
  return INDIAN_LOCATIONS.filter(
    (loc) =>
      loc.city.toLowerCase().includes(q) ||
      loc.state.toLowerCase().includes(q) ||
      (loc.region ?? "").toLowerCase().includes(q)
  );
}

export function getDatasetsByCity(city: string): RainfallDataset[] {
  const q = city.trim().toLowerCase();
  return RAINFALL_DATASETS.filter(
    (d) =>
      d.city.toLowerCase() === q ||
      d.locationId.toLowerCase() === q
  );
}

export function getDatasetById(id: string): RainfallDataset | undefined {
  return RAINFALL_DATASETS.find((d) => d.id === id);
}

export function getPrimaryDatasetForCity(city: string): RainfallDataset | undefined {
  const matches = getDatasetsByCity(city);
  return (
    matches.find((m) => m.sourceType === "verified_historical") ?? matches[0]
  );
}

/**
 * Finds the nearest available dataset by simple Euclidean/Haversine distance.
 * Always reports distance so the user knows it's a nearby reference station.
 */
export function findNearestLocation(
  latitude: number,
  longitude: number
): { location: LocationInfo; distanceKm: number; dataset: RainfallDataset | undefined } {
  let best = INDIAN_LOCATIONS[0];
  let bestDist = Infinity;

  for (const loc of INDIAN_LOCATIONS) {
    const dist = haversineKm(latitude, longitude, loc.latitude, loc.longitude);
    if (dist < bestDist) {
      bestDist = dist;
      best = loc;
    }
  }

  return {
    location: best,
    distanceKm: Math.round(bestDist * 10) / 10,
    dataset: getPrimaryDatasetForCity(best.city),
  };
}

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Indian meteorological seasons:
 * Winter (Jan–Feb), Pre-Monsoon (Mar–May), SW Monsoon (Jun–Sep), Post-Monsoon (Oct–Dec)
 */
export function computeSeasonalBreakdown(
  monthly: { month: number; rainfall_mm: number }[]
): SeasonalSummary[] {
  const sumMonths = (months: number[]) =>
    monthly
      .filter((m) => months.includes(m.month))
      .reduce((s, m) => s + m.rainfall_mm, 0);

  const winter = sumMonths([1, 2]);
  const preMonsoon = sumMonths([3, 4, 5]);
  const swMonsoon = sumMonths([6, 7, 8, 9]);
  const postMonsoon = sumMonths([10, 11, 12]);
  const total = winter + preMonsoon + swMonsoon + postMonsoon;

  const pct = (val: number) =>
    total > 0 ? Math.round((val / total) * 1000) / 10 : 0;

  return [
    { season: "Winter", months: "Jan–Feb", rainfallMm: Math.round(winter * 10) / 10, sharePercent: pct(winter) },
    { season: "Pre-Monsoon", months: "Mar–May", rainfallMm: Math.round(preMonsoon * 10) / 10, sharePercent: pct(preMonsoon) },
    { season: "SW Monsoon", months: "Jun–Sep", rainfallMm: Math.round(swMonsoon * 10) / 10, sharePercent: pct(swMonsoon) },
    { season: "Post-Monsoon", months: "Oct–Dec", rainfallMm: Math.round(postMonsoon * 10) / 10, sharePercent: pct(postMonsoon) },
  ];
}
