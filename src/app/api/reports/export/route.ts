import { NextRequest, NextResponse } from "next/server";
import { calculationInputSchema } from "@/lib/validation/schemas";
import { calculateRainwaterHarvesting } from "@/lib/calculations/harvest";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { DATA_SOURCE_LABELS } from "@/lib/utils";

/**
 * Returns structured report JSON (validated server-side) ready for PDF/CSV rendering.
 * Keeps PDF binary generation lightweight on the client with jsPDF while allowing
 * server-side validation and downloadable structured JSON/CSV exports.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = calculationInputSchema.safeParse(body.input ?? body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid calculation input for report export.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const calculation = calculateRainwaterHarvesting(parsed.data);
    const feasibility = assessFeasibility(calculation, body.storage ?? null);
    const sourceMeta = DATA_SOURCE_LABELS[calculation.input.rainfallSourceType];

    return NextResponse.json({
      report: {
        generatedAt: new Date().toISOString(),
        application: "RainWise – Rainwater Harvesting Feasibility & Awareness Tool",
        sourceClassification: sourceMeta.label,
        calculation,
        feasibility,
        storage: body.storage ?? null,
        disclaimer: feasibility.disclaimer,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Report preparation failed." },
      { status: 400 }
    );
  }
}
