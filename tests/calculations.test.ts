import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateRainwaterHarvesting,
  computeHarvestVolumeLitres,
  getDefaultRunoffCoefficient,
} from "../src/lib/calculations/harvest.ts";
import { calculateStorageCapacity } from "../src/lib/calculations/storage.ts";
import { assessFeasibility } from "../src/lib/calculations/feasibility.ts";

describe("Rainwater Harvesting Core Formula", () => {
  it("computes the exact benchmark example: 100 m² × 800 mm × 0.80 = 64,000 litres", () => {
    const q = computeHarvestVolumeLitres(100, 800, 0.8);
    assert.equal(q, 64000);
  });

  it("handles zero rainfall gracefully (0 litres)", () => {
    assert.equal(computeHarvestVolumeLitres(100, 0, 0.85), 0);
  });

  it("rejects zero or negative roof area", () => {
    assert.throws(() => computeHarvestVolumeLitres(0, 800, 0.8));
    assert.throws(() => computeHarvestVolumeLitres(-50, 800, 0.8));
  });

  it("rejects negative rainfall", () => {
    assert.throws(() => computeHarvestVolumeLitres(100, -10, 0.8));
  });

  it("rejects invalid runoff coefficients", () => {
    assert.throws(() => computeHarvestVolumeLitres(100, 800, 0));
    assert.throws(() => computeHarvestVolumeLitres(100, 800, -0.5));
    assert.throws(() => computeHarvestVolumeLitres(100, 800, 1.2));
  });

  it("provides sensible defaults for all roof types", () => {
    assert.equal(getDefaultRunoffCoefficient("metal"), 0.9);
    assert.equal(getDefaultRunoffCoefficient("concrete"), 0.85);
    assert.equal(getDefaultRunoffCoefficient("tile"), 0.8);
    assert.equal(getDefaultRunoffCoefficient("other"), 0.7);
  });

  it("sums monthly harvesting accurately into annual potential without double-counting first-flush", () => {
    const monthly = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
      rainfall_mm: i === 6 ? 200 : i === 7 ? 300 : 50, // total = 1000 mm
    }));
    const res = calculateRainwaterHarvesting({
      locationName: "Test City",
      city: "Test City",
      state: "Karnataka",
      latitude: 12.9,
      longitude: 77.6,
      roofAreaM2: 100,
      roofType: "tile",
      runoffCoefficient: 0.8,
      rainfallInputMode: "manual_monthly",
      rainfallSourceType: "user_entered",
      annualRainfallMm: 0, // computed from monthly sum
      monthlyRainfall: monthly,
      dailyWaterDemandLitres: 200,
      firstFlushLossLitresPerRainEvent: 100,
      estimatedRainEventsPerYear: 10,
    });

    assert.equal(res.input.annualRainfallMm, 1000);
    assert.equal(res.grossAnnualWaterLitres, 80000);
    assert.equal(res.firstFlushDeductionLitres, 1000);
    assert.equal(res.estimatedAnnualWaterLitres, 79000);
    assert.equal(res.monthlyBreakdown.length, 12);
    assert.ok(res.demandCoveragePercent !== null && res.demandCoveragePercent > 100);
  });
});

describe("Storage Capacity Calculations", () => {
  it("computes rectangular tank capacity: 4 × 2.5 × 2 = 20 m³ = 20,000 L", () => {
    const s = calculateStorageCapacity({
      structureType: "rectangular_tank",
      dimensions: { lengthM: 4, widthM: 2.5, heightM: 2 },
      annualCollectionLitres: 64000,
      dailyDemandLitres: 500,
    });
    assert.equal(s.volumeCubicMeters, 20);
    assert.equal(s.capacityLitres, 20000);
    assert.equal(s.effectiveStorageLitres, 20000);
    assert.equal(s.potentialOverflowLitres, 44000);
    assert.equal(s.daysOfDemandStored, 40);
  });

  it("computes cylindrical tank capacity: π × 1² × 2 = 6,283.19 L", () => {
    const s = calculateStorageCapacity({
      structureType: "cylindrical_tank",
      dimensions: { radiusM: 1, heightM: 2 },
      annualCollectionLitres: 10000,
    });
    assert.ok(Math.abs(s.capacityLitres - Math.PI * 2 * 1000) < 0.1);
  });

  it("computes farm pond average-area volume", () => {
    const s = calculateStorageCapacity({
      structureType: "farm_pond",
      dimensions: {
        topLengthM: 10,
        topWidthM: 10,
        bottomLengthM: 6,
        bottomWidthM: 6,
        depthM: 2,
      },
      annualCollectionLitres: 100000,
    });
    // ((100 + 36) / 2) * 2 = 136 m³ = 136,000 L
    assert.equal(s.volumeCubicMeters, 136);
    assert.equal(s.effectiveStorageLitres, 136000);
    assert.equal(s.potentialOverflowLitres, 0);
  });

  it("accounts for porosity in recharge pit effective void capacity", () => {
    const s = calculateStorageCapacity({
      structureType: "recharge_pit",
      dimensions: { lengthM: 2, widthM: 2, depthM: 2.5, porosityFactor: 0.4 },
      annualCollectionLitres: 64000,
    });
    assert.equal(s.volumeCubicMeters, 10);
    assert.equal(s.effectiveStorageLitres, 4000);
  });

  it("rejects zero or negative dimensions", () => {
    assert.throws(() =>
      calculateStorageCapacity({
        structureType: "rectangular_tank",
        dimensions: { lengthM: 0, widthM: 2, heightM: 2 },
        annualCollectionLitres: 10000,
      })
    );
    assert.throws(() =>
      calculateStorageCapacity({
        structureType: "cylindrical_tank",
        dimensions: { radiusM: -1, heightM: 2 },
        annualCollectionLitres: 10000,
      })
    );
  });
});

describe("Feasibility Assessment", () => {
  it("produces transparent criteria and disclaimer without unsupported guarantees", () => {
    const calc = calculateRainwaterHarvesting({
      locationName: "Bengaluru",
      city: "Bengaluru",
      state: "Karnataka",
      latitude: 12.97,
      longitude: 77.59,
      roofAreaM2: 120,
      roofType: "concrete",
      runoffCoefficient: 0.85,
      rainfallInputMode: "manual_annual",
      rainfallSourceType: "user_entered",
      annualRainfallMm: 950,
      dailyWaterDemandLitres: 400,
    });
    const f = assessFeasibility(calc);
    assert.equal(f.rating, "High");
    assert.ok(f.factors.length === 4);
    assert.ok(f.disclaimer.toLowerCase().includes("preliminary"));
  });
});
