"use client";

import dynamic from "next/dynamic";

export const DynamicKarnatakaGisMap = dynamic(
  () => import("./KarnatakaGisMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[580px] w-full rounded-3xl border border-[#DCE8E6] bg-[#102B35] flex items-center justify-center text-sm text-[#CCFBF1]">
        Loading Karnataka Rainwater Harvesting GIS…
      </div>
    ),
  }
);
