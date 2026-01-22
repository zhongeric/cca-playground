/**
 * Hardcoded Aztec token sale data from the first day of public bidding to the end.
 * Data is in chronological order (oldest first).
 * Source: $AZTEC token sale data, normalized percentage above baseline clearing price.
 */
const AZTEC_DATA_POINTS = [
  4.353587373718593, 14.22185858300031, 23.931849127708585, 27.601550265634806,
  31.234068158569478,
];

/**
 * Map Aztec data to block numbers based on the schedule.
 * Interpolates data across the block range.
 */
export function mapAztecDataToBlocks(
  startBlock: bigint,
  endBlock: bigint,
  samplePoints: number = 100,
): Array<{ blockNumber: number; pctAboveBaseline: number }> {
  if (AZTEC_DATA_POINTS.length === 0) {
    return [];
  }

  const totalBlocks = Number(endBlock - startBlock);
  const blocksPerSample = Math.floor(totalBlocks / samplePoints);

  const result: Array<{ blockNumber: number; pctAboveBaseline: number }> = [];

  for (let i = 0; i <= samplePoints; i++) {
    const blockOffset = i * blocksPerSample;
    const blockNumber = Number(startBlock) + blockOffset;

    // Map to data index (proportionally)
    const dataIndex = Math.floor(
      (i / samplePoints) * (AZTEC_DATA_POINTS.length - 1),
    );
    const pctAboveBaseline = AZTEC_DATA_POINTS[dataIndex];

    result.push({
      blockNumber,
      pctAboveBaseline: Math.max(0, pctAboveBaseline), // Bound below by 0
    });
  }

  return result;
}
