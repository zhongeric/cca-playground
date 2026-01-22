/**
 * Supply Release Calculator for Liquidity Launchpad
 *
 * Implements the core calculation logic for stepwise linear token release schedules.
 * The release schedule is defined by auction steps, where each step specifies:
 * - mpsPerBlock: Release rate in MPS (milli-bips) per block
 * - numBlocks: Duration of this step in blocks
 *
 * Constraint: sum(mpsPerBlock * numBlocks) across all steps must equal 1e7 (MPS_DENOMINATOR)
 */

import {
  LaunchpadParameters,
  AuctionStep,
  ReleaseSchedulePoint,
  MPS_DENOMINATOR,
  LaunchpadMetrics,
} from "@/types/launchpad";

/**
 * Validates that auction steps sum to exactly MPS_DENOMINATOR (1e7).
 *
 * @param steps - Array of auction steps to validate
 * @returns true if valid, false otherwise
 */
export function validateSteps(steps: AuctionStep[]): boolean {
  if (steps.length === 0) return false;

  const totalMpsBlocks = steps.reduce(
    (sum, step) => sum + step.mpsPerBlock * step.numBlocks,
    0,
  );

  return totalMpsBlocks === MPS_DENOMINATOR;
}

/**
 * Calculates the total amount of MPS-blocks allocated in the steps.
 * Useful for showing users how close they are to the required 1e7 total.
 *
 * @param steps - Array of auction steps
 * @returns Total MPS-blocks allocated
 */
export function calculateTotalMpsBlocks(steps: AuctionStep[]): number {
  return steps.reduce(
    (sum, step) => sum + step.mpsPerBlock * step.numBlocks,
    0,
  );
}

/**
 * Converts MPS-blocks to a percentage of total supply.
 *
 * @param mpsBlocks - Number of MPS-blocks
 * @returns Percentage (0-100)
 */
export function mpsBlocksToPercentage(mpsBlocks: number): number {
  return (mpsBlocks / MPS_DENOMINATOR) * 100;
}

/**
 * Converts a percentage to MPS-blocks.
 *
 * @param percentage - Percentage (0-100)
 * @returns Number of MPS-blocks
 */
export function percentageToMpsBlocks(percentage: number): number {
  return Math.round((percentage / 100) * MPS_DENOMINATOR);
}

/**
 * Calculates the end block of the release schedule.
 *
 * @param params - Launchpad parameters
 * @returns Block number when all tokens are released
 */
export function calculateEndBlock(params: LaunchpadParameters): bigint {
  const totalBlocks = params.auctionSteps.reduce(
    (sum, step) => sum + step.numBlocks,
    0,
  );
  return params.startBlock + BigInt(totalBlocks);
}

/**
 * Calculates the total number of tokens released at a specific block.
 *
 * @param blockNumber - The block number to calculate for
 * @param params - Launchpad parameters
 * @returns Total tokens released (cumulative) at the given block
 */
export function calculateTotalReleased(
  blockNumber: bigint,
  params: LaunchpadParameters,
): bigint {
  // Before start: no tokens released
  if (blockNumber < params.startBlock) {
    return 0n;
  }

  const blocksElapsed = Number(blockNumber - params.startBlock);
  let cumulativeMpsBlocks = 0;
  let blocksProcessed = 0;

  // Iterate through each step
  for (const step of params.auctionSteps) {
    const stepEndBlock = blocksProcessed + step.numBlocks;

    if (blocksElapsed < stepEndBlock) {
      // We're in this step
      const blocksIntoStep = blocksElapsed - blocksProcessed;
      cumulativeMpsBlocks += step.mpsPerBlock * blocksIntoStep;
      break;
    } else {
      // This step is complete
      cumulativeMpsBlocks += step.mpsPerBlock * step.numBlocks;
      blocksProcessed = stepEndBlock;
    }
  }

  // Calculate auction supply from total supply and auction percentage
  const auctionSupply =
    (params.totalSupply * BigInt(Math.floor(params.auctionPercentage * 100))) /
    BigInt(10000);

  // Convert MPS-blocks to actual tokens from auction supply
  // Formula: (mpsBlocks / MPS_DENOMINATOR) * auctionSupply
  const tokensReleased =
    (BigInt(cumulativeMpsBlocks) * auctionSupply) / BigInt(MPS_DENOMINATOR);

  return tokensReleased;
}

/**
 * Generates the complete release schedule for visualization.
 * Returns an array of points showing cumulative release at each step boundary.
 * Releases tokens based on auction supply (totalSupply * auctionPercentage / 100).
 *
 * @param params - Launchpad parameters
 * @returns Array of release schedule points for graphing
 */
export function generateReleaseSchedule(
  params: LaunchpadParameters,
): ReleaseSchedulePoint[] {
  const points: ReleaseSchedulePoint[] = [];
  let currentBlock = params.startBlock;
  let cumulativeMpsBlocks = 0;

  // Calculate auction supply from total supply and auction percentage
  const auctionSupply =
    (params.totalSupply * BigInt(Math.floor(params.auctionPercentage * 100))) /
    BigInt(10000);

  // Add starting point (block 0, 0 tokens released)
  points.push({
    blockNumber: params.startBlock,
    cumulativeReleased: 0n,
    incrementalRelease: 0n,
    percentageReleased: 0,
  });

  // Process each step
  for (const step of params.auctionSteps) {
    // Add points at regular intervals within the step for smooth visualization
    const pointsPerStep = Math.min(step.numBlocks, 100); // Cap at 100 points per step
    const blockInterval = Math.max(
      1,
      Math.floor(step.numBlocks / pointsPerStep),
    );

    for (let i = blockInterval; i <= step.numBlocks; i += blockInterval) {
      const blocksIntoStep = i;
      const mpsBlocksInSegment = step.mpsPerBlock * blocksIntoStep;
      const totalMpsBlocks = cumulativeMpsBlocks + mpsBlocksInSegment;

      const cumulativeReleased =
        (BigInt(totalMpsBlocks) * auctionSupply) / BigInt(MPS_DENOMINATOR);

      const blockNumber = currentBlock + BigInt(blocksIntoStep);

      // Calculate incremental release for this block
      const previousReleased = points[points.length - 1].cumulativeReleased;
      const incrementalRelease = cumulativeReleased - previousReleased;

      points.push({
        blockNumber,
        cumulativeReleased,
        incrementalRelease,
        percentageReleased: (totalMpsBlocks / MPS_DENOMINATOR) * 100,
      });
    }

    // Ensure we add the exact end point of the step
    const stepEndBlock = currentBlock + BigInt(step.numBlocks);
    const totalMpsBlocksAtEnd =
      cumulativeMpsBlocks + step.mpsPerBlock * step.numBlocks;
    const cumulativeReleasedAtEnd =
      (BigInt(totalMpsBlocksAtEnd) * auctionSupply) / BigInt(MPS_DENOMINATOR);

    // Only add if it's not the same as the last point
    if (points[points.length - 1].blockNumber !== stepEndBlock) {
      const previousReleased = points[points.length - 1].cumulativeReleased;
      const incrementalRelease = cumulativeReleasedAtEnd - previousReleased;

      points.push({
        blockNumber: stepEndBlock,
        cumulativeReleased: cumulativeReleasedAtEnd,
        incrementalRelease,
        percentageReleased: (totalMpsBlocksAtEnd / MPS_DENOMINATOR) * 100,
      });
    }

    cumulativeMpsBlocks = totalMpsBlocksAtEnd;
    currentBlock = stepEndBlock;
  }

  return points;
}

/**
 * Calculates the remaining unreleased supply at a given block.
 * Returns remaining tokens from auction supply (not total supply).
 *
 * @param currentBlock - The current block number
 * @param params - Launchpad parameters
 * @returns Remaining tokens not yet released from auction supply
 */
export function getRemainingSupply(
  currentBlock: bigint,
  params: LaunchpadParameters,
): bigint {
  const released = calculateTotalReleased(currentBlock, params);
  const auctionSupply =
    (params.totalSupply * BigInt(Math.floor(params.auctionPercentage * 100))) /
    BigInt(10000);
  return auctionSupply - released;
}

/**
 * Finds the next block where tokens will be released.
 * Returns null if all tokens have been released.
 *
 * @param currentBlock - The current block number
 * @param params - Launchpad parameters
 * @returns Next block with a release, or null if release is complete
 */
export function getNextReleaseBlock(
  currentBlock: bigint,
  params: LaunchpadParameters,
): bigint | null {
  const endBlock = calculateEndBlock(params);

  if (currentBlock >= endBlock) {
    return null; // All tokens released
  }

  if (currentBlock < params.startBlock) {
    return params.startBlock; // Release hasn't started
  }

  // Next block is simply currentBlock + 1 (tokens release every block)
  return currentBlock + 1n;
}

/**
 * Calculates comprehensive metrics for the current state.
 *
 * @param currentBlock - The current block number
 * @param params - Launchpad parameters
 * @returns Complete metrics object for display
 */
export function calculateMetrics(
  currentBlock: bigint,
  params: LaunchpadParameters,
): LaunchpadMetrics {
  const totalReleased = calculateTotalReleased(currentBlock, params);
  const auctionSupply =
    (params.totalSupply * BigInt(Math.floor(params.auctionPercentage * 100))) /
    BigInt(10000);
  const remainingSupply = auctionSupply - totalReleased;
  const percentageReleased =
    auctionSupply > 0n
      ? Number((totalReleased * 10000n) / auctionSupply) / 100
      : 0;

  return {
    totalSupply: params.totalSupply,
    totalReleased,
    remainingSupply,
    percentageReleased,
    currentBlock,
    nextReleaseBlock: getNextReleaseBlock(currentBlock, params),
    endBlock: calculateEndBlock(params),
  };
}

/**
 * Calculates estimated funds raised based on clearing prices and token releases.
 * Formula: For each token release, funds = clearing_FDV * (tokens_released / total_supply)
 * Where clearing_FDV = floor_FDV * (1 + pct_above_baseline / 100)
 *
 * Note: Clearing FDV is based on total supply, so we use total supply in the denominator
 * to get the correct price per token, then multiply by tokens released (from auction supply).
 *
 * @param params - Launchpad parameters
 * @param overlayData - Array of clearing price data points by block
 * @returns Estimated total funds raised in USD
 */
export function calculateEstimatedFundsRaised(
  params: LaunchpadParameters,
  overlayData: Array<{ blockNumber: number; pctAboveBaseline: number }>,
): number {
  if (overlayData.length === 0) {
    return 0;
  }

  const schedule = generateReleaseSchedule(params);
  const startBlock = Number(params.startBlock);
  const endBlock = Number(calculateEndBlock(params));
  const totalSupply = Number(params.totalSupply) / 1e18; // Convert to tokens

  let totalFunds = 0;

  // Iterate through all schedule points and calculate funds raised
  for (let i = 1; i < schedule.length; i++) {
    const point = schedule[i];
    const incrementalRelease = Number(point.incrementalRelease) / 1e18; // Convert to tokens

    if (incrementalRelease <= 0) continue;

    // Interpolate pct_above_baseline for this block
    const blockNumber = Number(point.blockNumber);
    const pctAboveBaseline = interpolatePctAboveBaseline(
      blockNumber,
      overlayData,
      startBlock,
      endBlock,
    );

    // Calculate clearing FDV at this block (based on total supply)
    const clearingFdv = params.floorFdv * (1 + pctAboveBaseline / 100);

    // Calculate funds raised: clearing_FDV * (tokens_released / total_supply)
    // This gives us: price_per_token * tokens_released
    const fundsAtBlock = clearingFdv * (incrementalRelease / totalSupply);
    totalFunds += fundsAtBlock;
  }

  return totalFunds;
}

/**
 * Interpolates percentage above baseline for a given block number.
 *
 * @param blockNumber - Block number to interpolate for
 * @param overlayData - Array of data points
 * @param startBlock - Start block of the schedule
 * @param endBlock - End block of the schedule
 * @returns Interpolated percentage above baseline
 */
function interpolatePctAboveBaseline(
  blockNumber: number,
  overlayData: Array<{ blockNumber: number; pctAboveBaseline: number }>,
  startBlock: number,
  endBlock: number,
): number {
  // Find the two closest data points
  let before = overlayData[0];
  let after = overlayData[overlayData.length - 1];

  for (let i = 0; i < overlayData.length - 1; i++) {
    if (
      overlayData[i].blockNumber <= blockNumber &&
      overlayData[i + 1].blockNumber >= blockNumber
    ) {
      before = overlayData[i];
      after = overlayData[i + 1];
      break;
    }
  }

  // If exact match, return it
  if (before.blockNumber === blockNumber) return before.pctAboveBaseline;
  if (after.blockNumber === blockNumber) return after.pctAboveBaseline;

  // Linear interpolation
  const range = after.blockNumber - before.blockNumber;
  const position = blockNumber - before.blockNumber;
  const ratio = position / range;

  return (
    before.pctAboveBaseline +
    (after.pctAboveBaseline - before.pctAboveBaseline) * ratio
  );
}
