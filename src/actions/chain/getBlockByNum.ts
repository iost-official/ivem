import type { Block, RequestFn } from "../../types";

export interface GetBlockByNumParameters {
  blockNumber: number; // Block height
  complete?: boolean; // Whether to get complete block
}

/**
 * Get block by block number
 */
export async function getBlockByNum(
  request: RequestFn,
  params: GetBlockByNumParameters
): Promise<Block> {
  const { blockNumber, complete = false } = params;
  return request("GET", `getBlockByNum/${blockNumber}/${complete}`);
}
