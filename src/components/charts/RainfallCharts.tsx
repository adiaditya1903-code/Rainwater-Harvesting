"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend,
  LineChart,
  Line,
  Cell,
} from "recharts";
import type { MonthlyHarvestPoint, MonthlyRainfallPoint } from "@/types";
import type { SeasonalSummary } from "@/lib/rainfall/service";

const TEAL = "#0D9488";
const NAVY = "#102B35";
const SKY = "#0284C7";
const AMBER = "#D97706";

export function MonthlyRainfallChart({
  data,
  height = 280,
}: {
  data: MonthlyRainfallPoint[] | { label: string; rainfallMm: number }[];
  height?: number;
}) {
  const normalized = data.map((d) => ({
    label: d.label,
    rainfallMm: "rainfall_mm" in d ? d.rainfall_mm : d.rainfallMm,
  }));

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={normalized} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2ECEA" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#64748B", fontSize: 12 }} axisLine={{ stroke: "#CBDAD7" }} />
          <YAxis
            tick={{ fill: "#64748B", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            unit=" mm"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBDAD7",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val.toFixed(1)} mm`, "Rainfall"]}
          />
          <Bar dataKey="rainfallMm" name="Rainfall (mm)" fill={TEAL} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyHarvestChart({
  data,
  showDemand = true,
  height = 280,
}: {
  data: MonthlyHarvestPoint[];
  showDemand?: boolean;
  height?: number;
}) {
  const hasDemand = showDemand && data.some((d) => d.demandLitres !== undefined);

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
          <defs>
            <linearGradient id="harvestGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={TEAL} stopOpacity={0.28} />
              <stop offset="95%" stopColor={TEAL} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2ECEA" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#64748B", fontSize: 12 }} axisLine={{ stroke: "#CBDAD7" }} />
          <YAxis
            tick={{ fill: "#64748B", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBDAD7",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(val: number, name: string) => [
              `${Math.round(val).toLocaleString("en-IN")} L`,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Area
            type="monotone"
            dataKey="harvestedLitres"
            name="Harvested Water"
            stroke={TEAL}
            strokeWidth={2.5}
            fill="url(#harvestGrad)"
          />
          {hasDemand && (
            <Area
              type="monotone"
              dataKey="demandLitres"
              name="Estimated Demand"
              stroke={NAVY}
              strokeWidth={2}
              strokeDasharray="5 4"
              fill="transparent"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SeasonalComparisonChart({
  data,
  height = 260,
}: {
  data: SeasonalSummary[];
  height?: number;
}) {
  const colors = [SKY, AMBER, TEAL, NAVY];
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2ECEA" vertical={false} />
          <XAxis dataKey="season" tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis tick={{ fill: "#64748B", fontSize: 12 }} unit=" mm" axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBDAD7",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val.toFixed(1)} mm`, "Seasonal Total"]}
          />
          <Bar dataKey="rainfallMm" name="Rainfall (mm)" radius={[8, 8, 0, 0]}>
            {data.map((_, idx) => (
              <Cell key={idx} fill={colors[idx % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HistoricalComparisonChart({
  series,
  height = 300,
}: {
  series: { label: string; color: string; data: MonthlyRainfallPoint[] }[];
  height?: number;
}) {
  if (series.length === 0) return null;
  const rows = Array.from({ length: 12 }, (_, idx) => {
    const row: Record<string, string | number> = {
      month: series[0].data[idx]?.label ?? String(idx + 1),
    };
    for (const s of series) {
      row[s.label] = s.data[idx]?.rainfall_mm ?? 0;
    }
    return row;
  });

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2ECEA" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis tick={{ fill: "#64748B", fontSize: 12 }} unit=" mm" axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBDAD7",
              borderRadius: "12px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          {series.map((s) => (
            <Line
              key={s.label}
              type="monotone"
              dataKey={s.label}
              stroke={s.color}
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StorageComparisonChart({
  annualCollectionLitres,
  storageCapacityLitres,
  potentialOverflowLitres,
  height = 250,
}: {
  annualCollectionLitres: number;
  storageCapacityLitres: number;
  potentialOverflowLitres: number;
  height?: number;
}) {
  const data = [
    { name: "Annual Collection", litres: Math.round(annualCollectionLitres), fill: TEAL },
    { name: "Effective Storage", litres: Math.round(storageCapacityLitres), fill: NAVY },
    { name: "Single-Fill Overflow", litres: Math.round(potentialOverflowLitres), fill: AMBER },
  ];

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2ECEA" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis
            tick={{ fill: "#64748B", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}kL` : `${v}L`)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#CBDAD7",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val.toLocaleString("en-IN")} L`, "Volume"]}
          />
          <Bar dataKey="litres" radius={[8, 8, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
