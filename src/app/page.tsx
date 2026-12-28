import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CloudRain,
  Container,
  Droplets,
  FileText,
  Filter,
  Layers,
  MapPin,
  ShieldCheck,
  Sprout,
  TrendingDown,
  Wrench,
  Zap,
} from "lucide-react";
import { LandingNav } from "@/components/layout/LandingNav";
import { Footer } from "@/components/layout/Footer";
import { Badge, DisclaimerBanner } from "@/components/ui";
import { DynamicShowcaseMap } from "@/components/maps/ShowcaseMapLoader";
import { GallerySection } from "@/components/home/GallerySection";

export default function LandingPage() {
  const processSteps = [
    {
      step: "01",
      title: "Select Location & Rainfall",
      desc: "Pick a city on the OpenStreetMap selector, choose a historical rainfall reference dataset, or enter your own annual/monthly rainfall.",
      icon: MapPin,
    },
    {
      step: "02",
      title: "Define Roof Catchment",
      desc: "Enter roof area in m² and choose your roof surface (concrete, metal, tile, or other) with transparent, adjustable runoff coefficients.",
      icon: Layers,
    },
    {
      step: "03",
      title: "Analyze Potential & Feasibility",
      desc: "Run Q = A × R × C to compute monthly and annual harvestable litres, demand coverage, and preliminary suitability factors.",
      icon: CloudRain,
    },
    {
      step: "04",
      title: "Size Storage & Export PDF",
      desc: "Estimate rectangular tanks, cylindrical tanks, farm ponds, or recharge pits and download a clean preliminary feasibility PDF report.",
      icon: FileText,
    },
  ];

  const benefits = [
    {
      icon: Droplets,
      title: "Supplement Household Supply",
      desc: "Capture monsoon rooftop runoff for gardening, flushing, cleaning, and treated potable applications depending on filtration.",
    },
    {
      icon: TrendingDown,
      title: "Reduce Stormwater Runoff",
      desc: "Temporarily buffering peak rainfall eases localized street drainage load during intense urban downpours.",
    },
    {
      icon: Sprout,
      title: "Support Groundwater Recharge",
      desc: "Routing overflow through a properly designed, filtered recharge pit can help replenish local aquifers where soil permits.",
    },
    {
      icon: Container,
      title: "Informed Tank Sizing",
      desc: "Compare cylindrical tanks, underground sumps, and farm ponds against estimated seasonal supply before investing.",
    },
    {
      icon: ShieldCheck,
      title: "Transparent Assumptions",
      desc: "Every calculation distinguishes historical normals, user-entered values, and demo scenarios—no hidden black-box claims.",
    },
    {
      icon: Zap,
      title: "Built for Learning & Action",
      desc: "Ideal for households, farmers, students, civil engineering learners, and campus sustainability teams.",
    },
  ];

  const awarenessHighlights = [
    {
      icon: Droplets,
      title: "First-Flush Diversion",
      desc: "Discard the initial dirty runoff carrying roof dust and debris before clean rainwater enters storage.",
    },
    {
      icon: Filter,
      title: "Multi-Stage Filtration",
      desc: "Pair leaf screens with sand, gravel, or inline filters to keep suspended solids out of sumps and recharge pits.",
    },
    {
      icon: Wrench,
      title: "Seasonal Maintenance",
      desc: "Clean gutters before monsoon onset, cover storage tanks tightly, and test quality prior to potable use.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9F8]">
      {/* 1. Navbar */}
      <LandingNav />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 2. Hero Section with Realistic Rooftop Harvesting Image */}
        <section className="relative overflow-hidden bg-white border-b border-[#DCE8E6]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <Badge variant="teal" className="mb-5">
                  <Droplets className="h-3.5 w-3.5" />
                  Environmental Engineering Analytics Tool
                </Badge>
                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#102B35] leading-[1.1]">
                  Turn Every Raindrop Into a{" "}
                  <span className="text-[#0D9488]">Valuable Resource.</span>
                </h1>
                <p className="mt-5 text-base sm:text-lg text-[#475569] max-w-xl leading-relaxed">
                  Estimate your rooftop rainwater potential, understand storage
                  requirements, and make informed water conservation decisions —
                  directly, with no sign-up required.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/calculator"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
                  >
                    <Calculator className="h-4.5 w-4.5" />
                    Calculate My Potential
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#CBDAD7] bg-white px-6 py-3.5 text-sm font-semibold text-[#102B35] hover:bg-[#F5F9F8] transition-colors"
                  >
                    Explore How It Works
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    Scientifically dimensioned: Q = A × R × C
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    OpenStreetMap & Recharts Visualizations
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    Exportable PDF Report
                  </span>
                </div>
              </div>

              {/* Right-Side Realistic Hero Photograph */}
              <div className="lg:col-span-6">
                <div className="relative rounded-3xl overflow-hidden border border-[#DCE8E6] bg-[#E8F1EF] shadow-[0_16px_40px_rgba(16,43,53,0.10)]">
                  <div className="aspect-[4/3] w-full">
                    <img
                      src="/images/hero-rooftop-rwh.jpg"
                      alt="Modern eco-friendly house with a rooftop rainwater harvesting system showing rain falling on the roof, gutters, collection pipes, storage tank, and green surroundings"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {/* Subtle bottom scrim for legibility */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#102B35]/55 via-[#102B35]/15 to-transparent" />

                  {/* Small Overlay Card */}
                  <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 rounded-2xl border border-white/60 bg-white/95 backdrop-blur px-4 py-3 shadow-lg max-w-[240px]">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                        <Droplets className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#102B35] leading-tight">
                          Every Drop Counts
                        </p>
                        <p className="text-xs font-medium text-[#0F766E] mt-0.5">
                          Harvest Rain. Save Water.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Key Benefits & Reference Statistics */}
        <section id="benefits" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
                Reference Benchmark & Illustrative Metrics
              </h2>
              <Badge variant="amber">Sample / Reference Data — Not Live Sensor Stats</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Curated City Reference Profiles",
                  value: "14 Cities",
                  sub: "IMD / KSNDMC climatology normals",
                },
                {
                  label: "Sample 100 m² Roof Yield (800 mm)",
                  value: "64,000 L/yr",
                  sub: "Demo run with C = 0.80 (tile roof)",
                },
                {
                  label: "Supported Roof Classifications",
                  value: "4 Types",
                  sub: "Concrete, Metal, Tile & Other",
                },
                {
                  label: "Storage Structures Modeled",
                  value: "4 Options",
                  sub: "Tanks, Farm Pond & Recharge Pit",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#DCE8E6] bg-white p-5 shadow-[0_1px_2px_rgba(16,43,53,0.03)]"
                >
                  <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-[#102B35]">{stat.value}</p>
                  <p className="mt-1 text-xs text-[#0D9488]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                Why Harvest Rainwater
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#102B35]">
                Practical Benefits for Homes, Farms & Campuses
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {benefits.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="rounded-2xl border border-[#DCE8E6] bg-white p-6 hover:border-[#0D9488]/40 transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102B35] text-[#CCFBF1] mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#102B35]">{b.title}</h3>
                    <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. How Rainwater Harvesting Works — Process Diagram */}
        <section id="how-it-works" className="bg-white border-y border-[#DCE8E6] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                  Methodology & System Flow
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[#102B35]">
                  How Rainwater Harvesting Works
                </h2>
                <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
                  Rainfall captured over your roof flows through gutters, a first-flush
                  diverter, and a filtration unit before entering covered storage or a
                  filtered groundwater recharge pit. Every step in RainWise is modeled
                  around transparent engineering assumptions.
                </p>
                <div className="mt-5 rounded-2xl bg-[#E6FBF6] border border-[#99F6E4] p-4 inline-block">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] mb-1">
                    Worked Example (1 mm / 1 m² = 1 L)
                  </p>
                  <p className="text-sm font-mono font-bold text-[#102B35]">
                    100 m² × 800 mm × 0.80 = 64,000 L/year
                  </p>
                </div>
              </div>

              {/* Clean Process Cycle SVG Diagram */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-[#DCE8E6] bg-[#F5F9F8] p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#102B35]">
                      Rooftop Harvesting Cycle
                    </span>
                    <Badge variant="amber">Illustrative Diagram</Badge>
                  </div>
                  <svg
                    viewBox="0 0 420 250"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Illustration of rooftop rainwater harvesting cycle from rainfall to roof catchment, first-flush diverter, filter, storage tank, and recharge pit."
                  >
                    <rect x="0" y="0" width="420" height="250" rx="16" fill="#FFFFFF" />
                    <g fill="#0D9488" opacity="0.55">
                      <line x1="70" y1="20" x2="62" y2="36" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
                      <line x1="110" y1="14" x2="102" y2="30" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
                      <line x1="150" y1="24" x2="142" y2="40" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
                      <line x1="190" y1="16" x2="182" y2="32" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
                      <line x1="230" y1="26" x2="222" y2="42" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
                    </g>
                    <path
                      d="M78 22a16 16 0 0 1 30-6 18 18 0 0 1 33 2 14 14 0 0 1 17 12c20 0 38 0 65 0a12 12 0 0 0 10-18 18 18 0 0 0-28-6"
                      fill="#CCFBF1"
                      stroke="#0D9488"
                      strokeWidth="1.5"
                      transform="translate(20,-2)"
                    />
                    <line x1="18" y1="195" x2="402" y2="195" stroke="#94A3B8" strokeWidth="2" />
                    <rect x="18" y="196" width="384" height="42" rx="8" fill="#E8F1EF" />
                    <polygon points="52,108 148,64 244,108" fill="#102B35" />
                    <rect x="68" y="108" width="160" height="87" fill="#F1F5F9" stroke="#102B35" strokeWidth="2" />
                    <rect x="92" y="132" width="30" height="28" rx="3" fill="#CCFBF1" stroke="#0D9488" strokeWidth="1.5" />
                    <rect x="155" y="142" width="36" height="53" rx="3" fill="#102B35" opacity="0.16" />
                    <path
                      d="M244 108 L258 108 L258 154 L288 154"
                      fill="none"
                      stroke="#0D9488"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect x="250" y="154" width="16" height="34" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
                    <text x="258" y="209" textAnchor="middle" fontSize="8.5" fill="#102B35" fontWeight="600">
                      First-Flush
                    </text>
                    <rect x="288" y="138" width="28" height="32" rx="4" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2" />
                    <line x1="292" y1="148" x2="312" y2="148" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="292" y1="156" x2="312" y2="156" stroke="#0D9488" strokeWidth="1.5" />
                    <line x1="292" y1="163" x2="312" y2="163" stroke="#102B35" strokeWidth="1.5" />
                    <text x="302" y="131" textAnchor="middle" fontSize="8.5" fill="#102B35" fontWeight="600">
                      Filter
                    </text>
                    <line x1="316" y1="154" x2="332" y2="154" stroke="#0D9488" strokeWidth="4" />
                    <rect x="332" y="122" width="58" height="73" rx="6" fill="#FFFFFF" stroke="#102B35" strokeWidth="2" />
                    <rect x="334" y="150" width="54" height="43" rx="4" fill="#0D9488" opacity="0.28" />
                    <path d="M334 150 Q348 144 361 150 T388 150" fill="none" stroke="#0D9488" strokeWidth="2" />
                    <text x="361" y="114" textAnchor="middle" fontSize="9" fill="#102B35" fontWeight="700">
                      Storage Tank
                    </text>
                    <path d="M361 195 L361 204 L322 204 L322 211" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="3 2" />
                    <rect x="292" y="210" width="60" height="23" rx="4" fill="#DBEAFE" stroke="#0284C7" strokeWidth="1.5" />
                    <text x="322" y="224" textAnchor="middle" fontSize="8" fill="#102B35" fontWeight="600">
                      Recharge Pit
                    </text>
                    <text x="148" y="55" textAnchor="middle" fontSize="9.5" fill="#102B35" fontWeight="700">
                      Catchment Roof (A)
                    </text>
                    <text x="148" y="96" textAnchor="middle" fontSize="8.5" fill="#CCFBF1" fontWeight="600">
                      Runoff Coeff. (C)
                    </text>
                    <text x="72" y="220" textAnchor="start" fontSize="9" fill="#0F766E" fontWeight="700">
                      Q = A × R × C (litres)
                    </text>
                  </svg>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {processSteps.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-[#DCE8E6] bg-[#F5F9F8]/70 p-6 flex flex-col justify-between hover:border-[#0D9488]/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-xs font-bold text-[#94A3B8]">{s.step}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#102B35]">{s.title}</h3>
                      <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Interactive Location Map */}
        <section id="explore-map" className="bg-[#F5F9F8] border-b border-[#DCE8E6] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                Interactive OpenStreetMap
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#102B35]">
                Explore Rainwater Harvesting Locations
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                Search for a city, click anywhere on the map to pick coordinates, or
                inspect sample demonstration markers across residential, educational,
                commercial, agricultural, and public building categories.
              </p>
              <p className="mt-2 text-xs font-medium text-amber-800">
                Note: Map markers are demonstration examples, not verified installation locations.
              </p>
            </div>
            <DynamicShowcaseMap />
          </div>
        </section>

        {/* 6. Rainwater Harvesting Image Gallery */}
        <GallerySection />

        {/* 7. Rainwater Calculator Call-to-Action */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12">
          <div className="rounded-3xl bg-[#102B35] p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to estimate your rooftop potential?
              </h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Start with a historical rainfall profile or enter your local station
                data manually. Compare storage tanks, check feasibility, and download
                your preliminary PDF report in under two minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0F766E] transition-colors"
              >
                <Calculator className="h-4 w-4" />
                Open Calculator
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/storage"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Storage Sizing
              </Link>
            </div>
          </div>
        </section>

        {/* 8. Awareness Section */}
        <section id="awareness" className="bg-white border-t border-[#DCE8E6] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                  Water Conservation Awareness
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[#102B35]">
                  Harvest Safely with Proper Filtration & Care
                </h2>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                  Collecting rainwater is only half the story—clean diversion,
                  filtration, covered storage, and routine maintenance keep water safe
                  for household reuse and groundwater recharge.
                </p>
              </div>
              <Link
                href="/awareness"
                className="inline-flex items-center gap-2 rounded-xl border border-[#CBDAD7] bg-white px-5 py-2.5 text-sm font-semibold text-[#102B35] hover:border-[#0D9488] hover:text-[#0F766E] transition-colors shrink-0"
              >
                <BookOpen className="h-4 w-4" />
                Read Full Awareness Guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {awarenessHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#DCE8E6] bg-[#F5F9F8]/70 p-6"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] mb-4">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-semibold text-[#102B35]">{item.title}</h3>
                    <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <DisclaimerBanner />
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <Footer />
    </div>
  );
}
