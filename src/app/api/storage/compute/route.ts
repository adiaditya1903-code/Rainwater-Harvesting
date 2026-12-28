import { NextRequest, NextResponse } from "next/server";
import { calculateStorageCapacity } from "@/lib/calculations/storage";
import { storageDesignInputSchema } from "@/lib/validation/schemas";
import type { StorageDimensions } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = storageDesignInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = calculateStorageCapacity({
      structureType: parsed.data.structureType,
      dimensions: parsed.data.dimensions as StorageDimensions,
      annualCollectionLitres: parsed.data.annualCollectionLitres,
      dailyDemandLitres: parsed.data.dailyDemandLitres,
      calculationId: parsed.data.calculationId,
    });

    return NextResponse.json({ storage: result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Storage calculation failed." },
      { status: 400 }
    );
  }
}
