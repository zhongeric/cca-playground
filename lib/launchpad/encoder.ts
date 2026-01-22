import { AuctionStep } from "@/types/launchpad";

/**
 * Encodes auction steps into packed bytes format.
 * Each step is encoded as a uint64 where:
 * - First 24 bits: MPS per block
 * - Remaining 40 bits: Number of blocks
 *
 * @param steps - Array of auction steps
 * @returns Hex string of encoded bytes (e.g., "0x123456...")
 */
export function encodeAuctionSteps(steps: AuctionStep[]): string {
  const encodedSteps: string[] = [];

  for (const step of steps) {
    // Validate that values fit in their bit ranges
    if (step.mpsPerBlock >= 2 ** 24) {
      throw new Error(
        `MPS per block ${step.mpsPerBlock} exceeds 24-bit maximum (${2 ** 24 - 1})`,
      );
    }
    if (step.numBlocks >= 2 ** 40) {
      throw new Error(
        `Number of blocks ${step.numBlocks} exceeds 40-bit maximum (${2 ** 40 - 1})`,
      );
    }

    // Pack: [24 bits MPS][40 bits numBlocks] = 64 bits total
    const packed =
      BigInt(step.mpsPerBlock) * BigInt(2 ** 40) + BigInt(step.numBlocks);

    // Convert to 16-character hex (64 bits = 8 bytes)
    const hex = packed.toString(16).padStart(16, "0");
    encodedSteps.push(hex);
  }

  return "0x" + encodedSteps.join("");
}

/**
 * Format an address for Solidity code.
 * @param address - Ethereum address or empty string
 * @returns Formatted address string
 */
export function formatAddress(address: string): string {
  if (
    !address ||
    address === "0x0" ||
    address === "0x0000000000000000000000000000000000000000"
  ) {
    return "address(0)";
  }
  return address;
}

/**
 * Format a uint value for Solidity code.
 * @param value - Number or string value
 * @returns Formatted uint string
 */
export function formatUint(value: number | string): string {
  return value.toString();
}
