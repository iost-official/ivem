import type { Block, RequestFn } from "../../types";

export interface GetBlockByHashParameters {
  hash: string; // hash in base58
  complete?: boolean; // Whether to get complete block
}

/**
 * Get block by hash
 */
export async function getBlockByHash(
  request: RequestFn,
  params: GetBlockByHashParameters
): Promise<Block> {
  const { hash, complete = false } = params;
  return request("GET", `getBlockByHash/${hash}/${complete}`);
}
