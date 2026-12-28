import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DataSourceType } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLitres(litres: number, compact = false): string {
  if (!Number.isFinite(litres)) return "0 L";
  if (compact) {
    if (Math.abs(litres) >= 1_000_000) {
      return `${(litres / 1_000_000).toFixed(2)} ML`;
    }
    if (Math.abs(litres) >= 1_000) {
      return `${(litres / 1_000).toFixed(1)} kL`;
    }
  }
  return `${Math.round(litres).toLocaleString("en-IN")} L`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCubicMeters(m3: number): string {
  if (!Number.isFinite(m3)) return "0 m³";
  return `${m3.toFixed(2)} m³`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const DATA_SOURCE_LABELS: Record<
  DataSourceType,
  { label: string; shortLabel: string; description: string; colorClass: string }
> = {
  verified_historical: {
    label: "Verified Historical Data",
    shortLabel: "Historical",
    description:
      "Normal/historical rainfall climatology derived from published meteorological records (IMD / KSNDMC reference normals). Check source notes for period.",
    colorClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
  user_entered: {
    label: "User-Entered Rainfall",
    shortLabel: "User Input",
    description: "Rainfall values manually supplied by the user.",
    colorClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  sample_demo: {
    label: "Sample Demonstration Data",
    shortLabel: "Sample Demo",
    description:
      "Representative sample values used purely for demonstration and academic walkthroughs. Not measured live data.",
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  forecast: {
    label: "Forecast Data",
    shortLabel: "Forecast",
    description: "Projected rainfall estimate subject to meteorological uncertainty.",
    colorClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
};

export const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
