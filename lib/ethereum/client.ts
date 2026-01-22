/**
 * Ethereum RPC client configuration and utilities.
 */

import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";

/**
 * Public RPC client for Ethereum mainnet.
 */
export const publicClient = createPublicClient({
  chain: mainnet,
  transport: http("https://ethereum-rpc.publicnode.com"),
});

/**
 * Fetch the current block number from Ethereum mainnet.
 */
export async function getCurrentBlockNumber(): Promise<bigint> {
  const blockNumber = await publicClient.getBlockNumber();
  return blockNumber;
}
