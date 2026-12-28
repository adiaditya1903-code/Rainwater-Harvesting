"use client";

import dynamic from "next/dynamic";

export const DynamicShowcaseMap = dynamic(
  () => import("./ShowcaseMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[440px] w-full rounded-2xl border border-[#DCE8E6] bg-[#EBF4F2] flex items-center justify-center text-sm text-[#64748B]">
        Loading interactive OpenStreetMap…
      </div>
    ),
  }
);
