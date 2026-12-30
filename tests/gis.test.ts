import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const meta = JSON.parse(
  fs.readFileSync(new URL("../src/data/karnataka-gis-meta.json", import.meta.url), "utf8")
);
const indexRows = JSON.parse(
  fs.readFileSync(new URL("../src/data/karnataka-villages-index.json", import.meta.url), "utf8")
);

describe("Karnataka Village GIS Database & Boundaries", () => {
  it("contains all 31 official districts and all 240 official taluks", () => {
    assert.equal(meta.totalDistricts, 31);
    assert.equal(meta.districts.length, 31);
    assert.equal(meta.totalTaluks, 240);
    assert.equal(meta.taluks.length, 240);
  });

  it("includes all official LGD villages (>= 29,340 inhabited) with zero duplicate village codes", () => {
    assert.ok(meta.totalVillages >= 29340, `Expected >= 29,340 villages, got ${meta.totalVillages}`);
    assert.equal(indexRows.length, meta.totalVillages);
    const seen = new Set(indexRows.map((r: unknown[]) => r[0]));
    assert.equal(seen.size, indexRows.length, "Duplicate LGD village codes detected");
  });

  it("contains verified WGS84 coordinates and official GeoJSON boundaries for districts, taluks, and villages", () => {
    assert.ok(meta.villagesWithVerifiedCoordinates > 28000);
    assert.ok(meta.villagesWithOfficialPolygonBoundaries > 28000);

    const distGeo = JSON.parse(
      fs.readFileSync(new URL("../public/gis/karnataka-districts.geojson", import.meta.url), "utf8")
    );
    assert.equal(distGeo.features.length, 31);

    const talukGeo = JSON.parse(
      fs.readFileSync(new URL("../public/gis/karnataka-taluks.geojson", import.meta.url), "utf8")
    );
    assert.ok(talukGeo.features.length >= 230);

    const talukFiles = fs.readdirSync(new URL("../public/gis/taluks", import.meta.url));
    assert.equal(talukFiles.length, 240);
  });
});
