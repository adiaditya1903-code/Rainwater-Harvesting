"use client";

import dynamic from "next/dynamic";

export const DynamicLocationMap = dynamic(
  () => import("./LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[320px] w-full rounded-xl border border-[#CBDAD7] bg-[#EBF4F2] flex items-center justify-center text-sm text-[#475569]">
        Loading map…
      </div>
    ),
  }
);
