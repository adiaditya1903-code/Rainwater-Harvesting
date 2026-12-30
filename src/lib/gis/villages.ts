import gisMetaRaw from "@/data/karnataka-gis-meta.json";
import villagesIndexRaw from "@/data/karnataka-villages-index.json";

export interface GisDistrict {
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
  talukCount: number;
  villageCount: number;
  mappedVillageCount: number;
}

export interface GisTaluk {
  talukCode: string;
  name: string;
  localName: string;
  districtCode: string;
  districtName: string;
  census2011Code: string;
  villageCount: number;
  mappedPolygonCount: number;
}

export interface GisVillage {
  code: string;
  name: string;
  districtCode: string;
  districtName: string;
  talukCode: string;
  talukName: string;
  lat: number | null;
  lng: number | null;
  status: "Inhabitant" | "Uninhabited / Other";
  hasPolygon: boolean;
  population: number | null;
  annualRainfallMm: number;
  rainfallSource: string;
}

type IndexTuple = [
  string, // 0 code
  string, // 1 name
  string, // 2 districtCode
  string, // 3 talukCode
  number | null, // 4 lat
  number | null, // 5 lng
  number, // 6 statusCode (1=Inhabitant)
  number, // 7 hasPoly (1/0)
  number | null, // 8 pop
];

export const GIS_DISTRICTS = gisMetaRaw.districts as GisDistrict[];
export const GIS_TALUKS = gisMetaRaw.taluks as GisTaluk[];

export const GIS_SUMMARY = {
  source: gisMetaRaw.source,
  boundariesSource: gisMetaRaw.boundariesSource,
  state: gisMetaRaw.state,
  stateCode: gisMetaRaw.stateCode,
  totalDistricts: gisMetaRaw.totalDistricts,
  totalTaluks: gisMetaRaw.totalTaluks,
  totalVillages: gisMetaRaw.totalVillages,
  inhabitedVillages: gisMetaRaw.inhabitedVillages,
  uninhabitedOrOtherVillages: gisMetaRaw.uninhabitedOrOtherVillages,
  villagesWithVerifiedCoordinates: gisMetaRaw.villagesWithVerifiedCoordinates,
  villagesWithOfficialPolygonBoundaries: gisMetaRaw.villagesWithOfficialPolygonBoundaries,
  talukGeojsonFiles: gisMetaRaw.talukGeojsonFiles,
};

const districtMap = new Map(GIS_DISTRICTS.map((d) => [d.districtCode, d]));
const talukMap = new Map(GIS_TALUKS.map((t) => [t.talukCode, t]));
const rows = villagesIndexRaw as IndexTuple[];

// Build lazy O(1) lookup maps on module load
let villageByCode: Map<string, IndexTuple> | null = null;
let villagesByTaluk: Map<string, IndexTuple[]> | null = null;

function ensureMaps() {
  if (villageByCode && villagesByTaluk) return;
  villageByCode = new Map();
  villagesByTaluk = new Map();
  for (const r of rows) {
    villageByCode.set(r[0], r);
    let arr = villagesByTaluk.get(r[3]);
    if (!arr) {
      arr = [];
      villagesByTaluk.set(r[3], arr);
    }
    arr.push(r);
  }
}

function hydrate(r: IndexTuple): GisVillage {
  const dist = districtMap.get(r[2]);
  const taluk = talukMap.get(r[3]);
  return {
    code: r[0],
    name: r[1],
    districtCode: r[2],
    districtName: dist?.name ?? "",
    talukCode: r[3],
    talukName: taluk?.name ?? "",
    lat: r[4],
    lng: r[5],
    status: r[6] === 1 ? "Inhabitant" : "Uninhabited / Other",
    hasPolygon: r[7] === 1,
    population: r[8],
    annualRainfallMm: dist?.annualRainfallMm ?? 0,
    rainfallSource: dist?.rainfallSource ?? "",
  };
}

export function getTaluksByDistrict(districtCode: string): GisTaluk[] {
  return GIS_TALUKS.filter((t) => t.districtCode === districtCode);
}

export function getVillagesByTaluk(talukCode: string): GisVillage[] {
  ensureMaps();
  const list = villagesByTaluk?.get(talukCode) ?? [];
  return list.map(hydrate).sort((a, b) => a.name.localeCompare(b.name));
}

export function getVillageByCode(code: string): GisVillage | null {
  ensureMaps();
  const r = villageByCode?.get(code);
  return r ? hydrate(r) : null;
}

export function searchVillages(
  query: string,
  options?: { districtCode?: string; talukCode?: string; limit?: number }
): GisVillage[] {
  const limit = Math.min(Math.max(options?.limit ?? 40, 1), 200);
  const q = query.trim().toLowerCase();
  const dCode = options?.districtCode && options.districtCode !== "all" ? options.districtCode : null;
  const tCode = options?.talukCode && options.talukCode !== "all" ? options.talukCode : null;

  const prefixMatches: IndexTuple[] = [];
  const containsMatches: IndexTuple[] = [];

  for (const r of rows) {
    if (dCode && r[2] !== dCode) continue;
    if (tCode && r[3] !== tCode) continue;

    if (!q) {
      prefixMatches.push(r);
      if (prefixMatches.length >= limit) break;
      continue;
    }

    const nameLower = r[1].toLowerCase();
    if (nameLower.startsWith(q) || r[0] === q) {
      prefixMatches.push(r);
    } else if (nameLower.includes(q)) {
      containsMatches.push(r);
    }
    if (prefixMatches.length >= limit) break;
  }

  return [...prefixMatches, ...containsMatches].slice(0, limit).map(hydrate);
}
