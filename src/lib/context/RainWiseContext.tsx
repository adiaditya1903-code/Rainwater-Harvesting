"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  CalculationResult,
  SavedCalculationRecord,
  StorageDesignResult,
} from "@/types";

const ACTIVE_CALC_KEY = "rainwise_active_calculation_v1";
const ACTIVE_STORAGE_KEY = "rainwise_active_storage_v1";
const LOCAL_HISTORY_KEY = "rainwise_local_history_v1";

interface RainWiseContextValue {
  activeCalculation: CalculationResult | null;
  setActiveCalculation: (calc: CalculationResult | null) => void;
  activeStorage: StorageDesignResult | null;
  setActiveStorage: (storage: StorageDesignResult | null) => void;
  history: SavedCalculationRecord[];
  historyLoading: boolean;
  refreshHistory: () => void;
  saveCalculationToHistory: (
    calc: CalculationResult,
    notes?: string
  ) => Promise<{ ok: boolean; message: string; record: SavedCalculationRecord }>;
  deleteCalculationRecord: (
    record: SavedCalculationRecord
  ) => Promise<{ ok: boolean; message: string }>;
  clearAllHistory: () => void;
}

const RainWiseContext = createContext<RainWiseContextValue | null>(null);

export function RainWiseProvider({ children }: { children: React.ReactNode }) {
  const [activeCalculation, setActiveCalcState] = useState<CalculationResult | null>(null);
  const [activeStorage, setActiveStorageState] = useState<StorageDesignResult | null>(null);
  const [history, setHistory] = useState<SavedCalculationRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadLocalHistory = useCallback((): SavedCalculationRecord[] => {
    try {
      const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SavedCalculationRecord[]) : [];
    } catch {
      return [];
    }
  }, []);

  // Hydrate saved state cleanly on client mount
  useEffect(() => {
    try {
      const savedCalc = window.localStorage.getItem(ACTIVE_CALC_KEY);
      if (savedCalc) setActiveCalcState(JSON.parse(savedCalc));
      const savedStorage = window.localStorage.getItem(ACTIVE_STORAGE_KEY);
      if (savedStorage) setActiveStorageState(JSON.parse(savedStorage));
    } catch {
      // ignore storage errors
    }
    setHistory(loadLocalHistory());
    setHistoryLoading(false);
  }, [loadLocalHistory]);

  const setActiveCalculation = useCallback((calc: CalculationResult | null) => {
    setActiveCalcState(calc);
    try {
      if (calc) {
        window.localStorage.setItem(ACTIVE_CALC_KEY, JSON.stringify(calc));
      } else {
        window.localStorage.removeItem(ACTIVE_CALC_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const setActiveStorage = useCallback((storage: StorageDesignResult | null) => {
    setActiveStorageState(storage);
    try {
      if (storage) {
        window.localStorage.setItem(ACTIVE_STORAGE_KEY, JSON.stringify(storage));
      } else {
        window.localStorage.removeItem(ACTIVE_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshHistory = useCallback(() => {
    setHistory(loadLocalHistory());
  }, [loadLocalHistory]);

  const saveCalculationToHistory = useCallback(
    async (calc: CalculationResult, notes?: string) => {
      const record: SavedCalculationRecord = {
        id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        location_name: calc.input.locationName,
        city: calc.input.city,
        state: calc.input.state,
        latitude: calc.input.latitude,
        longitude: calc.input.longitude,
        roof_area: calc.input.roofAreaM2,
        roof_type: calc.input.roofType,
        rainfall_mm: calc.input.annualRainfallMm,
        rainfall_source: calc.input.rainfallSource || "Manual input",
        rainfall_source_type: calc.input.rainfallSourceType,
        rainfall_year: calc.input.rainfallYear ?? null,
        runoff_coefficient: calc.input.runoffCoefficient,
        first_flush_loss_litres: calc.firstFlushDeductionLitres,
        estimated_water_litres: calc.estimatedAnnualWaterLitres,
        monthly_data: calc.monthlyBreakdown,
        daily_demand_litres: calc.input.dailyWaterDemandLitres ?? null,
        notes: notes ?? null,
        created_at: new Date().toISOString(),
        is_local_only: true,
      };

      const existing = loadLocalHistory();
      const updated = [record, ...existing].slice(0, 50);
      try {
        window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      setHistory(updated);
      return {
        ok: true,
        message: "Calculation saved to your browser history.",
        record,
      };
    },
    [loadLocalHistory]
  );

  const deleteCalculationRecord = useCallback(
    async (record: SavedCalculationRecord) => {
      const filtered = loadLocalHistory().filter((item) => item.id !== record.id);
      try {
        window.localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(filtered));
      } catch {
        // ignore
      }
      setHistory(filtered);
      return { ok: true, message: "Calculation removed from history." };
    },
    [loadLocalHistory]
  );

  const clearAllHistory = useCallback(() => {
    try {
      window.localStorage.removeItem(LOCAL_HISTORY_KEY);
    } catch {
      // ignore
    }
    setHistory([]);
  }, []);

  return (
    <RainWiseContext.Provider
      value={{
        activeCalculation,
        setActiveCalculation,
        activeStorage,
        setActiveStorage,
        history,
        historyLoading,
        refreshHistory,
        saveCalculationToHistory,
        deleteCalculationRecord,
        clearAllHistory,
      }}
    >
      {children}
    </RainWiseContext.Provider>
  );
}

export function useRainWise() {
  const ctx = useContext(RainWiseContext);
  if (!ctx) {
    throw new Error("useRainWise must be used within RainWiseProvider");
  }
  return ctx;
}
