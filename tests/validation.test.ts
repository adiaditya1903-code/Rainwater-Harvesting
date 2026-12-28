import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculationInputSchema,
  storageDesignInputSchema,
} from "../src/lib/validation/schemas.ts";

describe("Zod Validation Schemas", () => {
  it("accepts valid manual annual calculation input", () => {
    const res = calculationInputSchema.safeParse({
      locationName: "Bengaluru",
      city: "Bengaluru",
      state: "Karnataka",
      latitude: 12.9716,
      longitude: 77.5946,
      roofAreaM2: 100,
      roofType: "tile",
      runoffCoefficient: 0.8,
      rainfallInputMode: "manual_annual",
      rainfallSourceType: "user_entered",
      annualRainfallMm: 800,
    });
    assert.equal(res.success, true);
  });

  it("rejects negative roof area and missing rainfall", () => {
    const badArea = calculationInputSchema.safeParse({
      locationName: "Test",
      city: "Test",
      roofAreaM2: -25,
      roofType: "concrete",
      runoffCoefficient: 0.85,
      rainfallInputMode: "manual_annual",
      annualRainfallMm: 800,
    });
    assert.equal(badArea.success, false);

    const zeroRain = calculationInputSchema.safeParse({
      locationName: "Test",
      city: "Test",
      roofAreaM2: 100,
      roofType: "concrete",
      runoffCoefficient: 0.85,
      rainfallInputMode: "manual_annual",
      annualRainfallMm: 0,
    });
    assert.equal(zeroRain.success, false);
  });

  it("rejects invalid storage dimensions", () => {
    const res = storageDesignInputSchema.safeParse({
      structureType: "rectangular_tank",
      dimensions: { lengthM: -3, widthM: 2, heightM: 2 },
      annualCollectionLitres: 50000,
    });
    assert.equal(res.success, false);
  });
});
