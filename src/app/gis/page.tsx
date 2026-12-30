import React from "react";
import { Map, Layers, MapPin, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, PageHeader } from "@/components/ui";
import { DynamicKarnatakaGisMap } from "@/components/maps/KarnatakaGisMapLoader";
import { GIS_DISTRICTS, GIS_SUMMARY } from "@/lib/gis/villages";

export default function KarnatakaGisPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Interactive GIS"
        title="Karnataka Rainwater Harvesting GIS"
        description="Explore official district, taluk, and village boundaries across Karnataka. Select any village to estimate rooftop harvesting potential and storage needs."
      />

      <DynamicKarnatakaGisMap summary={GIS_SUMMARY} districts={GIS_DISTRICTS} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <Map className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            Districts
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#102B35]">
            {GIS_SUMMARY.totalDistricts}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <Layers className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            Taluks (Sub-Districts)
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#102B35]">
            {GIS_SUMMARY.totalTaluks}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <MapPin className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            Official LGD Villages
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#102B35]">
            {GIS_SUMMARY.totalVillages.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            {GIS_SUMMARY.inhabitedVillages.toLocaleString("en-IN")} inhabited
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <ShieldCheck className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            Official Village Polygons
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#0F766E]">
            {GIS_SUMMARY.villagesWithOfficialPolygonBoundaries.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Lazy-loaded per taluk
          </p>
        </Card>
      </div>

      <p className="mt-4 text-xs text-[#64748B] leading-relaxed">
        <strong>Sources:</strong> {GIS_SUMMARY.source}; {GIS_SUMMARY.boundariesSource}.
        No fictional village names or synthetic coordinates are used. Villages without
        a matching polygon in the Census boundary archive remain searchable and inherit
        their parent district climatology normal.
      </p>
    </AppShell>
  );
}
