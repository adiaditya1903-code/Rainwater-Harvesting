import { NextRequest, NextResponse } from "next/server";
import { calculateRainwaterHarvesting } from "@/lib/calculations/harvest";
import { assessFeasibility } from "@/lib/calculations/feasibility";
import { calculationInputSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = calculationInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = calculateRainwaterHarvesting(parsed.data);
    const feasibility = assessFeasibility(result);

    return NextResponse.json({
      calculation: result,
      feasibility,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Calculation failed." },
      { status: 400 }
    );
  }
}
