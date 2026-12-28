import { z } from "zod";

export const roofTypeSchema = z.enum(["concrete", "metal", "tile", "other"]);

export const dataSourceTypeSchema = z.enum([
  "verified_historical",
  "user_entered",
  "sample_demo",
  "forecast",
]);

export const monthlyRainfallPointSchema = z.object({
  month: z.number().int().min(1).max(12),
  label: z.string().min(1).max(12),
  rainfall_mm: z
    .number({ invalid_type_error: "Monthly rainfall must be a number" })
    .finite()
    .min(0, "Monthly rainfall cannot be negative")
    .max(5000, "Monthly rainfall exceeds plausible limit (5,000 mm)"),
});

export const calculationInputSchema = z
  .object({
    locationName: z.string().trim().min(1, "Location name is required").max(150),
    city: z.string().trim().min(1, "City is required").max(100),
    state: z.string().trim().max(100).default(""),
    latitude: z.number().min(-90).max(90).nullable().default(null),
    longitude: z.number().min(-180).max(180).nullable().default(null),
    roofAreaM2: z
      .number({ invalid_type_error: "Roof area must be a valid number" })
      .finite()
      .positive("Roof area must be greater than 0 m²")
      .max(1_000_000, "Roof area exceeds maximum limit (1,000,000 m²)"),
    roofType: roofTypeSchema,
    runoffCoefficient: z
      .number({ invalid_type_error: "Runoff coefficient must be a valid number" })
      .finite()
      .gt(0, "Runoff coefficient must be greater than 0")
      .max(1, "Runoff coefficient cannot exceed 1.0"),
    rainfallInputMode: z.enum(["dataset", "manual_annual", "manual_monthly"]),
    datasetId: z.string().optional(),
    rainfallYear: z.number().int().min(1900).max(2100).optional(),
    rainfallSource: z.string().trim().max(200).optional(),
    rainfallSourceType: dataSourceTypeSchema.default("user_entered"),
    annualRainfallMm: z
      .number({ invalid_type_error: "Annual rainfall must be a valid number" })
      .finite()
      .min(0, "Annual rainfall cannot be negative")
      .max(15_000, "Annual rainfall exceeds plausible limit (15,000 mm)"),
    monthlyRainfall: z.array(monthlyRainfallPointSchema).length(12).optional(),
    dailyWaterDemandLitres: z
      .number({ invalid_type_error: "Daily demand must be a valid number" })
      .finite()
      .min(0, "Daily demand cannot be negative")
      .max(10_000_000)
      .optional(),
    householdMembers: z.number().int().min(1).max(10_000).optional(),
    firstFlushLossLitresPerRainEvent: z
      .number()
      .finite()
      .min(0, "First-flush loss cannot be negative")
      .max(100_000)
      .optional(),
    estimatedRainEventsPerYear: z
      .number()
      .int()
      .min(0, "Rain events cannot be negative")
      .max(365, "Rain events cannot exceed 365 per year")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.rainfallInputMode === "manual_monthly") {
      if (!data.monthlyRainfall || data.monthlyRainfall.length !== 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["monthlyRainfall"],
          message: "Provide all 12 monthly rainfall values.",
        });
      }
    }
    if (data.rainfallInputMode === "manual_annual" && data.annualRainfallMm <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["annualRainfallMm"],
        message: "Annual rainfall must be greater than 0 mm to estimate harvest potential.",
      });
    }
  });

export const rectangularDimensionsSchema = z.object({
  lengthM: z.number().finite().positive("Length must be greater than 0 m").max(500),
  widthM: z.number().finite().positive("Width must be greater than 0 m").max(500),
  heightM: z.number().finite().positive("Height must be greater than 0 m").max(50),
});

export const cylindricalDimensionsSchema = z.object({
  radiusM: z.number().finite().positive("Radius must be greater than 0 m").max(250),
  heightM: z.number().finite().positive("Height must be greater than 0 m").max(50),
});

export const farmPondDimensionsSchema = z.object({
  topLengthM: z.number().finite().positive("Top length must be > 0 m").max(500),
  topWidthM: z.number().finite().positive("Top width must be > 0 m").max(500),
  bottomLengthM: z.number().finite().positive("Bottom length must be > 0 m").max(500),
  bottomWidthM: z.number().finite().positive("Bottom width must be > 0 m").max(500),
  depthM: z.number().finite().positive("Depth must be > 0 m").max(30),
});

export const rechargePitDimensionsSchema = z.object({
  lengthM: z.number().finite().positive("Length must be > 0 m").max(100),
  widthM: z.number().finite().positive("Width must be > 0 m").max(100),
  depthM: z.number().finite().positive("Depth must be > 0 m").max(30),
  porosityFactor: z
    .number()
    .finite()
    .gt(0, "Porosity must be > 0")
    .max(1, "Porosity cannot exceed 1.0"),
});

export const storageDesignInputSchema = z.object({
  structureType: z.enum([
    "rectangular_tank",
    "cylindrical_tank",
    "farm_pond",
    "recharge_pit",
  ]),
  dimensions: z.union([
    rectangularDimensionsSchema,
    cylindricalDimensionsSchema,
    farmPondDimensionsSchema,
    rechargePitDimensionsSchema,
  ]),
  annualCollectionLitres: z.number().finite().min(0),
  dailyDemandLitres: z.number().finite().min(0).optional(),
  calculationId: z.string().optional(),
});

export const saveCalculationPayloadSchema = z.object({
  location_name: z.string().trim().min(1).max(150),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().max(100).default(""),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  roof_area: z.number().finite().positive().max(1_000_000),
  roof_type: roofTypeSchema,
  rainfall_mm: z.number().finite().min(0).max(15_000),
  rainfall_source: z.string().trim().min(1).max(200),
  rainfall_source_type: dataSourceTypeSchema,
  rainfall_year: z.number().int().min(1900).max(2100).nullable().default(null),
  runoff_coefficient: z.number().finite().gt(0).max(1),
  first_flush_loss_litres: z.number().finite().min(0).default(0),
  estimated_water_litres: z.number().finite().min(0),
  monthly_data: z
    .array(
      z.object({
        month: z.number().int().min(1).max(12),
        label: z.string(),
        rainfallMm: z.number().min(0),
        harvestedLitres: z.number().min(0),
        demandLitres: z.number().optional(),
        surplusDeficitLitres: z.number().optional(),
      })
    )
    .default([]),
  daily_demand_litres: z.number().finite().min(0).nullable().default(null),
  notes: z.string().max(1000).nullable().optional(),
});
