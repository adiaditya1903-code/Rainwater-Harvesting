import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { calculateStorageCapacity } from "@/lib/calculations/storage";
import { storageDesignInputSchema } from "@/lib/validation/schemas";
import type { StorageDimensions } from "@/types";

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured.", configured: false },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = storageDesignInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const computed = calculateStorageCapacity({
      structureType: parsed.data.structureType,
      dimensions: parsed.data.dimensions as StorageDimensions,
      annualCollectionLitres: parsed.data.annualCollectionLitres,
      dailyDemandLitres: parsed.data.dailyDemandLitres,
      calculationId: parsed.data.calculationId,
    });

    const { data, error } = await supabase
      .from("storage_designs")
      .insert({
        user_id: user.id,
        calculation_id: parsed.data.calculationId ?? null,
        structure_type: parsed.data.structureType,
        dimensions: parsed.data.dimensions,
        capacity_litres: computed.effectiveStorageLitres,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ record: data, storage: computed }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save storage design." },
      { status: 400 }
    );
  }
}
