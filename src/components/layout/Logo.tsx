import React from "react";
import { Droplets } from "lucide-react";
import { cn } from "@/lib/utils";

export function RainWiseLogo({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm">
        <Droplets className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-lg font-bold tracking-tight",
            dark ? "text-white" : "text-[#102B35]"
          )}
        >
          Rain<span className="text-[#0D9488]">Wise</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-medium tracking-wider uppercase mt-0.5",
            dark ? "text-[#CCFBF1]/80" : "text-[#64748B]"
          )}
        >
          Harvest Analytics
        </span>
      </span>
    </span>
  );
}
