/**
 * Zod validation schemas for launchpad configuration forms.
 */

import { z } from "zod";
import { MPS_DENOMINATOR } from "@/types/launchpad";

/**
 * Schema for a single auction step.
 */
export const auctionStepSchema = z.object({
  mpsPerBlock: z
    .number()
    .positive("MPS per block must be greater than 0")
    .int("MPS per block must be an integer"),
  numBlocks: z
    .number()
    .positive("Number of blocks must be greater than 0")
    .int("Number of blocks must be an integer"),
});

/**
 * Main launchpad configuration schema.
 * Validates all form inputs and ensures auction steps sum to MPS_DENOMINATOR (1e7).
 */
export const launchpadSchema = z
  .object({
    tokenSymbol: z
      .string()
      .min(1, "Token symbol is required")
      .max(10, "Token symbol must be 10 characters or less")
      .regex(
        /^[A-Z0-9]+$/,
        "Token symbol must be uppercase letters and numbers only",
      ),

    tokenName: z
      .string()
      .min(1, "Token name is required")
      .max(50, "Token name must be 50 characters or less"),

    totalSupply: z
      .string()
      .min(1, "Total supply is required")
      .refine((val) => {
        try {
          // Remove commas before validation
          const cleanVal = val.replace(/,/g, "");
          const bigIntVal = BigInt(cleanVal);
          return bigIntVal > 0n;
        } catch {
          return false;
        }
      }, "Total supply must be a positive number"),

    auctionPercentage: z
      .string()
      .min(1, "Auction percentage is required")
      .refine((val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 && num <= 100;
      }, "Auction percentage must be between 0 and 100"),

    floorFdv: z
      .string()
      .min(1, "Floor FDV is required")
      .refine((val) => {
        const cleanVal = val.replace(/,/g, "");
        const num = parseFloat(cleanVal);
        return !isNaN(num) && num > 0;
      }, "Floor FDV must be a positive number"),

    startBlock: z
      .string()
      .min(1, "Start block is required")
      .refine((val) => {
        try {
          const bigIntVal = BigInt(val);
          return bigIntVal >= 0n;
        } catch {
          return false;
        }
      }, "Start block must be a non-negative number"),

    auctionSteps: z
      .array(auctionStepSchema)
      .min(1, "At least one auction step is required")
      .max(20, "Maximum 20 auction steps allowed"),
  })
  .refine(
    (data) => {
      // Validate that sum(mpsPerBlock * numBlocks) = MPS_DENOMINATOR
      const totalMpsBlocks = data.auctionSteps.reduce(
        (sum, step) => sum + step.mpsPerBlock * step.numBlocks,
        0,
      );
      return totalMpsBlocks === MPS_DENOMINATOR;
    },
    {
      message: `Total MPS-blocks must equal ${MPS_DENOMINATOR.toLocaleString()} (sum of mpsPerBlock × numBlocks for all steps)`,
      path: ["auctionSteps"],
    },
  );

/**
 * Type inference from the schema for use in forms.
 */
export type LaunchpadFormValues = z.infer<typeof launchpadSchema>;
