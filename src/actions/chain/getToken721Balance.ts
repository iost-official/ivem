import type { RequestFn } from '../../types'

export interface GetToken721BalanceParameters {
  address: string; // Address
  token?: string; // Token symbol, default "iost"
  useLongestChain?: number; // Whether to use longest chain
}

/**
 * Get user's 721 token balance
 */
export async function getToken721Balance(
  request: RequestFn,
  params: GetToken721BalanceParameters
): Promise<{ balance: number; tokenIDs: string[] }> {
  const { address, token = "iost", useLongestChain = 0 } = params;
  return request(
    "GET",
    `getToken721Balance/${address}/${token}/${useLongestChain}`
  );
}
