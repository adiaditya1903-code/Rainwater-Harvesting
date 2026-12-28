"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  Droplets,
  Filter,
  ShieldCheck,
  Wrench,
  Sprout,
  Container,
  Calculator,
  ArrowRight,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Card, PageHeader } from "@/components/ui";

const FAQS = [
  {
    q: "Is harvested rainwater safe to drink directly?",
    a: "No. Untreated rooftop rainwater can carry dust, bird droppings, leaves, heavy metals from old roofing, and bacteria. For potable use, install a first-flush diverter, multi-stage filtration, and appropriate disinfection (such as UV, RO, or boiling), and test water quality periodically.",
  },
  {
    q: "Why does the runoff coefficient differ between metal and concrete roofs?",
    a: "Smooth, non-porous sloped metal sheets shed almost all incident rain quickly (typically C ≈ 0.85–0.95). Flat concrete terraces retain thin films of water, experience minor ponding and evaporation, and absorb moisture if weathered (typically C ≈ 0.70–0.85).",
  },
  {
    q: "What is the difference between a first-flush diverter and a filter?",
    a: "A first-flush diverter discards the initial few millimetres of runoff from each storm—when roof debris and dust concentrations are highest. A filter then removes suspended leaves, grit, and fine particulates from the remaining cleaner flow before it enters storage or a recharge pit.",
  },
  {
    q: "Should I build a storage tank or a groundwater recharge pit?",
    a: "It depends on your goal, land space, and soil. Storage tanks give you direct water access during dry breaks, while recharge pits handle intense monsoon overflow and replenish permeable aquifers. Many homes pair a modest tank with an overflow pipe feeding a recharge pit.",
  },
  {
    q: "Why does RainWise remind me not to double-count losses?",
    a: "The runoff coefficient (C) already accounts for roof wetting, splash, and minor evaporation. If you separately subtract first-flush volume, keep that clearly tracked so you don't accidentally apply an overly reduced C and also deduct the same loss again.",
  },
];

export default function AwarenessPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Education & Best Practices"
        title="Rainwater Harvesting Awareness Guide"
        description="Learn the core components of rooftop rainwater harvesting, filtration, first-flush diversion, safe groundwater recharge, maintenance, and water quality."
        actions={
          <Link href="/calculator">
            <Button>
              <Calculator className="h-4 w-4" />
              Try the Calculator
            </Button>
          </Link>
        }
      />

      {/* Intro + System Diagram */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="text-xl font-bold text-[#102B35]">
              What Is Rainwater Harvesting?
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Rainwater harvesting (RWH) is the practice of collecting, conveying,
              filtering, and storing rainfall runoff from rooftops, paved surfaces, or
              watersheds for later beneficial use or controlled groundwater recharge.
            </p>
            <p className="text-sm text-[#475569] leading-relaxed">
              Because <strong>1 millimetre of rain falling on 1 square metre equals 1 litre</strong>, even modest residential rooftops receive tens of thousands of litres of relatively clean precipitation each year.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#DCE8E6] bg-[#F5F9F8] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-2">
                6-Stage Rooftop Harvesting Flow Diagram
              </p>
              <svg viewBox="0 0 540 120" className="w-full h-auto" role="img" aria-label="6 stage diagram: Catchment Roof, Gutters, First-Flush Diverter, Filtration Unit, Storage Tank, Overflow Recharge Pit">
                {[
                  { x: 6, title: "1. Roof", sub: "Catchment (A)", bg: "#102B35", fg: "#FFFFFF" },
                  { x: 96, title: "2. Gutters", sub: "Mesh Screen", bg: "#0F766E", fg: "#FFFFFF" },
                  { x: 186, title: "3. First-Flush", sub: "Dirty Initial Flow", bg: "#FEF3C7", fg: "#78350F" },
                  { x: 276, title: "4. Filter", sub: "Sand / Gravel", bg: "#CCFBF1", fg: "#102B35" },
                  { x: 366, title: "5. Tank", sub: "Covered Storage", bg: "#0D9488", fg: "#FFFFFF" },
                  { x: 456, title: "6. Recharge", sub: "Overflow Pit", bg: "#DBEAFE", fg: "#1E3A8A" },
                ].map((box, i) => (
                  <g key={box.title}>
                    <rect x={box.x} y="24" width="76" height="68" rx="10" fill={box.bg} />
                    <text x={box.x + 38} y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={box.fg}>
                      {box.title}
                    </text>
                    <text x={box.x + 38} y="70" textAnchor="middle" fontSize="8" fill={box.fg} opacity="0.88">
                      {box.sub}
                    </text>
                    {i < 5 && (
                      <polygon
                        points={`${box.x + 79},58 ${box.x + 87},54 ${box.x + 87},62`}
                        fill="#64748B"
                        transform={`rotate(180 ${box.x + 83} 58)`}
                      />
                    )}
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </Card>

      {/* Core Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
        {[
          {
            icon: Droplets,
            title: "First-Flush System",
            body: "Before clean water enters your tank, divert the first 1–2 mm of rainfall (or ~10–20 L per 10 m² of roof during dry-season starts). Automatic ball-valve diverters drain slowly after rain stops.",
          },
          {
            icon: Filter,
            title: "Filtration Stages",
            body: "Combine leaf guards on gutters with a dedicated inline mesh/disc filter or layered sand–gravel–charcoal filter bed. Never send unfiltered street runoff directly into a borewell.",
          },
          {
            icon: Container,
            title: "Safe Storage",
            body: "Keep tanks opaque and tightly covered to block sunlight (preventing algae) and mosquitoes. Fit screened overflow pipes with non-return valves or insect mesh.",
          },
          {
            icon: Sprout,
            title: "Groundwater Recharge",
            body: "Where soil is permeable and groundwater levels permit, overflow pits filled with graded boulders, gravel, and coarse sand help rainwater percolate safely. Always maintain safe distance from septic tanks.",
          },
          {
            icon: Wrench,
            title: "Seasonal Maintenance",
            body: "Clean roofs, gutters, and mesh screens before monsoon onset. Flush first-flush chambers monthly during rains, inspect tank lids for cracks, and wash or replace filter media annually.",
          },
          {
            icon: ShieldCheck,
            title: "Safety & Water Quality",
            body: "Use dedicated labeling for non-potable plumbing lines. Avoid painted/asbestos/tar-coated roofs for drinking supply. Test pH, turbidity, TDS, and coliform before potable consumption.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] mb-3.5">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#102B35]">{item.title}</h3>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.body}</p>
            </Card>
          );
        })}
      </div>

      {/* Benefits Summary */}
      <Card className="mb-6 bg-[#102B35] text-white border-[#102B35]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#5EEAD4]" />
              Why Every Community Benefits
            </h2>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-200">
              <li>• Builds resilience during summer supply cuts</li>
              <li>• Lowers peak stormwater drainage stress</li>
              <li>• Reduces dependence on municipal/tanker water</li>
              <li>• Supports decentralized water literacy</li>
            </ul>
          </div>
          <Link href="/storage" className="shrink-0">
            <Button size="lg">
              Explore Storage Options <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>

      {/* FAQ Accordion */}
      <Card>
        <h2 className="text-lg font-bold text-[#102B35] mb-4">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E5EEEC]">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#102B35]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 text-[#64748B] shrink-0 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed pr-6">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </AppShell>
  );
}
