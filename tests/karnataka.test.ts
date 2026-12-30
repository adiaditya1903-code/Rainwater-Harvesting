import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const db = JSON.parse(
  fs.readFileSync(new URL("../src/data/karnataka-ulbs.json", import.meta.url), "utf8")
);

describe("Karnataka Official LGD Urban Local Bodies Database", () => {
  it("contains all 31 official Karnataka districts", () => {
    assert.equal(db.districts.length, 31);
    const distCodes = new Set(db.districts.map((d: { districtCode: string }) => d.districtCode));
    assert.equal(distCodes.size, 31);
  });

  it("contains exactly 330 official Urban Local Bodies with zero duplicate LGD codes", () => {
    assert.equal(db.ulbs.length, 330);
    const ulbCodes = new Set(db.ulbs.map((u: { lgdCode: string }) => u.lgdCode));
    assert.equal(ulbCodes.size, 330);
  });

  it("maps every single ULB to a valid Karnataka district with municipal classification", () => {
    const validDistricts = new Set(db.districts.map((d: { districtCode: string }) => d.districtCode));
    for (const u of db.ulbs) {
      assert.ok(validDistricts.has(u.districtCode), `Invalid districtCode for ${u.name}`);
      assert.ok(u.classification && u.classification.length > 0, `Missing classification for ${u.name}`);
      assert.ok(u.annualRainfallMm > 0, `Invalid rainfall for ${u.name}`);
    }
  });

  it("includes accurate 12-month district rainfall distributions summing to annual totals", () => {
    for (const d of db.districts) {
      assert.equal(d.monthlyRainfallMm.length, 12, `Expected 12 months for ${d.name}`);
      const sum = d.monthlyRainfallMm.reduce((a: number, b: number) => a + b, 0);
      assert.equal(sum, d.annualRainfallMm, `Annual total mismatch for ${d.name}`);
    }
  });

  it("distinguishes the two official Vijayapura ULBs across Bengaluru Rural and Vijayapura districts", () => {
    const matches = db.ulbs.filter((u: { name: string }) => u.name.toLowerCase() === "vijayapura");
    assert.equal(matches.length, 2);
    const dists = matches.map((u: { districtName: string }) => u.districtName).sort();
    assert.deepEqual(dists, ["Bengaluru Rural", "Vijayapura"]);
  });
});
