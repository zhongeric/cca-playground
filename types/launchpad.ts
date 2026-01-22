/**
 * Liquidity Launchpad Type Definitions
 *
 * The launchpad uses a stepwise linear release schedule where:
 * - Each step has a rate (MPS per block) and duration (number of blocks)
 * - MPS = milli-bips = 1/1000th of a basis point
 * - Total denominator: 1e7 (10,000,000)
 * - Constraint: sum(mpsPerBlock * numBlocks) must equal 1e7
 */

/**
 * Represents a single step in the auction release schedule.
 *
 * Each step defines a constant release rate over a specific number of blocks.
 * The rate is specified in MPS (milli-bips per second) per block.
 *
 * @property mpsPerBlock - Release rate in MPS per block (e.g., 20000 MPS/block for 10% over 50 blocks)
 * @property numBlocks - Duration of this step in blocks
 */
export interface AuctionStep {
  /** Release rate in MPS per block */
  mpsPerBlock: number;
  /** Number of blocks this step lasts */
  numBlocks: number;
}

/**
 * Complete configuration parameters for a liquidity launchpad.
 *
 * @property tokenSymbol - Token symbol (e.g., "UNI")
 * @property tokenName - Full token name (e.g., "Uniswap")
 * @property totalSupply - Total token supply as BigInt (e.g., 1000000000000000000000000n for 1M tokens with 18 decimals)
 * @property auctionPercentage - Percentage of total supply being sold in auction (0-100)
 * @property floorFdv - Minimum fully diluted valuation in USD (e.g., 10000000 for $10M)
 * @property startBlock - Block number when the release schedule begins
 * @property auctionSteps - Array of steps defining the release schedule
 */
export interface LaunchpadParameters {
  tokenSymbol: string;
  tokenName: string;
  totalSupply: bigint;
  auctionPercentage: number;
  floorFdv: number;
  startBlock: bigint;
  auctionSteps: AuctionStep[];
}

/**
 * Represents a single point in the release schedule for visualization.
 *
 * @property blockNumber - The block number for this data point
 * @property cumulativeReleased - Total tokens released up to this block
 * @property incrementalRelease - Tokens released in this specific block
 * @property percentageReleased - Percentage of total supply released (0-100)
 */
export interface ReleaseSchedulePoint {
  blockNumber: bigint;
  cumulativeReleased: bigint;
  incrementalRelease: bigint;
  percentageReleased: number;
}

/**
 * Form data structure for the configuration form.
 * Uses strings for number inputs to handle BigInt conversion.
 */
export interface LaunchpadFormData {
  tokenSymbol: string;
  tokenName: string;
  totalSupply: string;
  startBlock: string;
  auctionSteps: AuctionStep[];
}

/**
 * Constants for MPS calculations.
 *
 * MPS_DENOMINATOR: Total MPS-blocks that must be allocated across all steps (1e7 = 10,000,000)
 * This represents 100% of the token supply.
 */
export const MPS_DENOMINATOR = 10_000_000; // 1e7

/**
 * Helper type for computed metrics displayed in the UI.
 */
export interface LaunchpadMetrics {
  totalSupply: bigint;
  totalReleased: bigint;
  remainingSupply: bigint;
  percentageReleased: number;
  currentBlock: bigint;
  nextReleaseBlock: bigint | null;
  endBlock: bigint;
  estimatedFundsRaised?: number; // Optional, only when overlay is shown
}
