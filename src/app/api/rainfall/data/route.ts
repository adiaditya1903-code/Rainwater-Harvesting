import { NextRequest, NextResponse } from "next/server";
import { RAINFALL_DATASETS } from "@/lib/rainfall/datasets";
import {
  computeSeasonalBreakdown,
  getDatasetById,
  getDatasetsByCity,
} from "@/lib/rainfall/service";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const city = searchParams.get("city");

    if (id) {
      const dataset = getDatasetById(id);
      if (!dataset) {
        return NextResponse.json({ error: "Rainfall dataset not found." }, { status: 404 });
      }
      return NextResponse.json({
        dataset,
        seasonal: computeSeasonalBreakdown(dataset.monthly),
      });
    }

    if (city) {
      const datasets = getDatasetsByCity(city);
      return NextResponse.json({
        city,
        count: datasets.length,
        datasets: datasets.map((d) => ({
          ...d,
          seasonal: computeSeasonalBreakdown(d.monthly),
        })),
        dataOrigin: "bundled_reference",
      });
    }

    // Check if Supabase has additional records when configured
    let supabaseStatus: "configured" | "not_configured" = "not_configured";
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      supabaseStatus = "configured";
    }

    return NextResponse.json({
      count: RAINFALL_DATASETS.length,
      supabaseStatus,
      datasets: RAINFALL_DATASETS,
      disclaimer:
        "Reference datasets represent approximate long-term IMD/KSNDMC climatology normals or explicitly flagged sample scenarios. No live rainfall telemetry is fabricated.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to retrieve rainfall data." },
      { status: 500 }
    );
  }
}
