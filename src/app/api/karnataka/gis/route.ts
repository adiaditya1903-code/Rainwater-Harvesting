import { NextRequest, NextResponse } from "next/server";
import {
  GIS_DISTRICTS,
  GIS_SUMMARY,
  getTaluksByDistrict,
  getVillageByCode,
  getVillagesByTaluk,
  searchVillages,
} from "@/lib/gis/villages";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const villageCode = searchParams.get("village");
    const talukCode = searchParams.get("taluk");
    const districtCode = searchParams.get("district");
    const q = searchParams.get("q");
    const limit = Number(searchParams.get("limit") ?? 40);

    if (action === "meta") {
      return NextResponse.json({
        summary: GIS_SUMMARY,
        districts: GIS_DISTRICTS,
      });
    }

    if (villageCode) {
      const village = getVillageByCode(villageCode);
      if (!village) {
        return NextResponse.json({ error: "Village not found." }, { status: 404 });
      }
      const district = GIS_DISTRICTS.find((d) => d.districtCode === village.districtCode);
      return NextResponse.json({
        village,
        district: district ?? null,
      });
    }

    if (q !== null && q.trim().length > 0) {
      const results = searchVillages(q, {
        districtCode: districtCode ?? undefined,
        talukCode: talukCode ?? undefined,
        limit: Number.isFinite(limit) ? limit : 40,
      });
      return NextResponse.json({
        count: results.length,
        villages: results,
      });
    }

    if (talukCode) {
      const villages = getVillagesByTaluk(talukCode);
      return NextResponse.json({
        talukCode,
        count: villages.length,
        villages,
      });
    }

    if (districtCode) {
      const taluks = getTaluksByDistrict(districtCode);
      const district = GIS_DISTRICTS.find((d) => d.districtCode === districtCode);
      return NextResponse.json({
        district: district ?? null,
        count: taluks.length,
        taluks,
      });
    }

    return NextResponse.json({
      summary: GIS_SUMMARY,
      districts: GIS_DISTRICTS,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "GIS lookup failed." },
      { status: 500 }
    );
  }
}
