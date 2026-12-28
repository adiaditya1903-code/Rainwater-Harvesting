import React from "react";
import { Building2, Droplets, GraduationCap, Home, Sprout } from "lucide-react";

const GALLERY_ITEMS = [
  {
    title: "Residential Buildings",
    description:
      "Rooftop gutters channel rain into covered storage tanks, supporting household non-potable and garden supply.",
    image: "/images/gallery-residential.jpg",
    alt: "Modern residential home with rooftop rainwater gutters, downpipe, and covered storage tank surrounded by greenery",
    icon: Home,
    tag: "Home Scale",
  },
  {
    title: "Schools and Colleges",
    description:
      "Campus rooftops harvest large monsoon volumes for washroom flushing, green courtyards, and practical water education.",
    image: "/images/gallery-campus.jpg",
    alt: "Educational campus building with wide roof rainwater collection pipes connected to a covered storage tank",
    icon: GraduationCap,
    tag: "Campus Scale",
  },
  {
    title: "Agricultural Farms",
    description:
      "Farm ponds capture seasonal surface and roof runoff to buffer dry spells for irrigation and livestock resilience.",
    image: "/images/gallery-farm-pond.jpg",
    alt: "Agricultural farm pond filled with harvested rainwater beside green crop fields and irrigation lines",
    icon: Sprout,
    tag: "Rural & Farm",
  },
  {
    title: "Commercial Buildings",
    description:
      "Expansive flat roofs pair collection headers with filtration skids to reduce peak stormwater and utility demand.",
    image: "/images/gallery-commercial.jpg",
    alt: "Modern commercial office building featuring rooftop rainwater harvesting drains and collection piping",
    icon: Building2,
    tag: "Large Roof",
  },
  {
    title: "Groundwater Recharge",
    description:
      "Filtered recharge pits filled with graded sand and gravel help surplus rainwater percolate safely into local aquifers.",
    image: "/images/gallery-recharge-pit.jpg",
    alt: "Stone-lined groundwater recharge pit filled with graded gravel, pebbles, and sand receiving filtered rainwater",
    icon: Droplets,
    tag: "Aquifer Care",
  },
];

export function GallerySection() {
  return (
    <section
      id="solutions"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16"
    >
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
          Applications
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-[#102B35]">
          Rainwater Harvesting Solutions for Every Place
        </h2>
        <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
          Explore how rooftop collection, surface farm ponds, and filtered recharge
          pits adapt to homes, educational campuses, farms, commercial sites, and public spaces.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
        {GALLERY_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const spanClass =
            idx < 3
              ? "lg:col-span-2"
              : idx === 3
                ? "lg:col-span-3"
                : "sm:col-span-2 lg:col-span-3";
          return (
            <article
              key={item.title}
              className={`group overflow-hidden rounded-2xl border border-[#DCE8E6] bg-white shadow-[0_1px_3px_rgba(16,43,53,0.04)] hover:shadow-md hover:border-[#0D9488]/40 transition-all duration-200 flex flex-col ${spanClass}`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8F1EF]">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#102B35]/85 backdrop-blur px-2.5 py-1 text-[11px] font-medium text-[#CCFBF1]">
                  {item.tag}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-semibold text-[#102B35]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-[#64748B] leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
