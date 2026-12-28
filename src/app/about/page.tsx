import React from "react";
import { GraduationCap, Layers, Cpu, Users, Target, BookOpenCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Card, DisclaimerBanner, PageHeader } from "@/components/ui";

export default function AboutProjectPage() {
  const stack = [
    { name: "Next.js (App Router)", role: "Full-stack React framework & API routes" },
    { name: "TypeScript", role: "Strict end-to-end static typing" },
    { name: "Tailwind CSS", role: "Responsive environmental dashboard design" },
    { name: "Supabase (PostgreSQL Schema)", role: "Optional database schema for storing datasets & records" },
    { name: "Recharts", role: "Interactive monthly & seasonal visualizations" },
    { name: "Leaflet + OpenStreetMap", role: "Interactive geographical coordinate selection" },
    { name: "React Hook Form + Zod", role: "Client and server-side input validation" },
    { name: "jsPDF + autoTable", role: "Preliminary PDF feasibility report generation" },
  ];

  const teamMembers = [
    { role: "Team Member 1", name: "Aditya V. B.", department: "B.E. – Computer Science and Engineering (CSE)" },
    { role: "Team Member 2", name: "Kartika Gowda J T", department: "B.E. – Computer Science and Engineering (CSE)" },
    { role: "Team Member 3", name: "Mohit", department: "B.E. – Computer Science and Engineering (CSE)" },
    { role: "Team Member 4", name: "Cheranta", department: "B.E. – Computer Science and Engineering (CSE)" },
  ];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Academic Documentation"
        title="About RainWise"
        description="RainWise – Rainwater Harvesting Feasibility & Awareness Tool developed as a Computer Science Engineering project."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-bold text-[#102B35]">Problem Statement</h2>
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Growing urban and rural water scarcity highlights the importance of decentralized
            rainwater harvesting. However, households, farmers, and institutions frequently
            lack accessible tools to quantify how much water their roofs can realistically
            capture, interpret local seasonal rainfall patterns, compare storage tank sizes,
            or understand basic filtration and safety practices before approaching an engineer.
          </p>
          <p className="text-sm text-[#475569] leading-relaxed">
            Existing calculators are often static spreadsheets with opaque runoff assumptions
            or unverified figures. RainWise addresses this gap with a transparent, web-based
            feasibility and awareness platform built around scientifically dimensioned formulas
            and explicit data-source labeling.
          </p>
        </Card>

        <Card className="lg:col-span-5 bg-[#102B35] text-white border-[#102B35] space-y-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#5EEAD4]" />
            <h2 className="text-base font-bold">Academic Project Details</h2>
          </div>
          <dl className="space-y-2.5 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#CCFBF1]/70">Project Title</dt>
              <dd className="font-semibold">RainWise – Rainwater Harvesting Feasibility & Awareness Tool</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#CCFBF1]/70">Department / Degree</dt>
              <dd>B.E. – Computer Science and Engineering (CSE)</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#CCFBF1]/70">Institution</dt>
              <dd>Bangalore Institute of Technology (BIT), Bengaluru, Karnataka</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#CCFBF1]/70">Academic Year</dt>
              <dd>2026–2027</dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-5 w-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#102B35]">Project Objectives</h2>
          </div>
          <ul className="space-y-2 text-sm text-[#475569] list-disc list-inside">
            <li>Provide accurate rooftop yield estimation using Q = A × R × C.</li>
            <li>Support location selection via city search and interactive OpenStreetMap pins.</li>
            <li>Visualize monthly, seasonal, and comparative rainfall distributions.</li>
            <li>Model rectangular tanks, cylindrical tanks, farm ponds, and recharge pits.</li>
            <li>Offer transparent feasibility criteria without unsupported guarantees.</li>
            <li>Generate downloadable preliminary PDF reports and keep calculation history directly in your browser without requiring an account.</li>
            <li>Educate users on first-flush diversion, filtration, maintenance, and water safety.</li>
          </ul>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-5 w-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#102B35]">Proposed Methodology</h2>
          </div>
          <ol className="space-y-2 text-sm text-[#475569] list-decimal list-inside">
            <li><strong>Input Acquisition:</strong> Capture geographic coordinates, roof catchment area, material type, rainfall source/mode, and optional daily demand.</li>
            <li><strong>Validation Layer:</strong> Validate every numeric and boundary condition using shared Zod schemas on both client and server API routes.</li>
            <li><strong>Calculation Engine:</strong> Compute monthly and annual harvestable litres (1 mm over 1 m² = 1 L), keeping first-flush losses distinct from C.</li>
            <li><strong>Storage & Feasibility Module:</strong> Evaluate tank geometry (1 m³ = 1,000 L), overflow ratio, and weighted preliminary suitability index.</li>
            <li><strong>Visualization & Reporting:</strong> Render interactive Recharts graphs and export structured jsPDF preliminary engineering reports.</li>
          </ol>
        </Card>
      </div>

      <Card className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="h-5 w-5 text-[#0D9488]" />
          <h2 className="text-base font-bold text-[#102B35]">Technology Stack</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stack.map((s) => (
            <div key={s.name} className="rounded-xl border border-[#DCE8E6] bg-[#F5F9F8] p-3.5">
              <p className="text-sm font-semibold text-[#102B35]">{s.name}</p>
              <p className="mt-1 text-xs text-[#64748B]">{s.role}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#102B35]">Project Team Members</h2>
          </div>
          <Badge variant="teal">BIT Bengaluru • 2026–2027</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {teamMembers.map((m) => (
            <div key={m.name} className="rounded-xl border border-[#DCE8E6] bg-[#F5F9F8]/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D9488]">
                {m.role}
              </p>
              <p className="mt-1.5 text-sm font-bold text-[#102B35]">{m.name}</p>
              <p className="mt-0.5 text-xs text-[#475569]">{m.department}</p>
            </div>
          ))}
        </div>
      </Card>

      <DisclaimerBanner />
    </AppShell>
  );
}
