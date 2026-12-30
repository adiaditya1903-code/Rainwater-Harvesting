import { NextRequest, NextResponse } from "next/server";
import {
  KARNATAKA_DISTRICTS,
  KARNATAKA_METADATA,
  getKarnatakaUlbByCode,
  searchKarnatakaUlbs,
} from "@/lib/rainfall/karnataka";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lgdCode = searchParams.get("lgdCode");
    const districtCode = searchParams.get("district") ?? undefined;
    const query = searchParams.get("q") ?? "";

    if (lgdCode) {
      const ulb = getKarnatakaUlbByCode(lgdCode);
      if (!ulb) {
        return NextResponse.json({ error: "ULB not found." }, { status: 404 });
      }
      const district = KARNATAKA_DISTRICTS.find(
        (d) => d.districtCode === ulb.districtCode
      );
      return NextResponse.json({
        ulb,
        district: district ?? null,
      });
    }

    const ulbs = searchKarnatakaUlbs(query, districtCode);
    return NextResponse.json({
      metadata: KARNATAKA_METADATA,
      districtCount: KARNATAKA_DISTRICTS.length,
      districts: KARNATAKA_DISTRICTS,
      count: ulbs.length,
      ulbs,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load Karnataka ULB data." },
      { status: 500 }
    );
  }
}
