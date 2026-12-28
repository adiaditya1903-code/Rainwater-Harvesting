import { NextRequest, NextResponse } from "next/server";
import { findNearestLocation, getAllLocations, searchLocations } from "@/lib/rainfall/service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");
    const latStr = searchParams.get("lat");
    const lngStr = searchParams.get("lng");

    if (latStr && lngStr) {
      const lat = Number(latStr);
      const lng = Number(lngStr);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return NextResponse.json(
          { error: "Invalid latitude or longitude coordinates." },
          { status: 400 }
        );
      }
      const nearest = findNearestLocation(lat, lng);
      return NextResponse.json({
        mode: "nearest",
        coordinates: { latitude: lat, longitude: lng },
        nearestLocation: nearest.location,
        distanceKm: nearest.distanceKm,
        dataset: nearest.dataset ?? null,
        note: `Matched nearest reference rainfall station (${nearest.location.city}, ${nearest.distanceKm} km away). Verify with local station data or enter manual rainfall if needed.`,
      });
    }

    const locations = query ? searchLocations(query) : getAllLocations();
    return NextResponse.json({
      mode: "search",
      count: locations.length,
      locations,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Location lookup failed." },
      { status: 500 }
    );
  }
}
