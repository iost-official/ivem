import type { Balance, RequestFn } from "../../types";

export interface GetBalanceParameters {
  address: string; // Address
  token?: string; // Token symbol, default "iost"
  useLongestChain?: number; // Whether to use longest chain
}

/**
 * Get user balance
 */
export async function getBalance(
  request: RequestFn,
  params: GetBalanceParameters
): Promise<Balance> {
  const { address, token = "iost", useLongestChain = 0 } = params;
  return request(
    "GET",
    `getTokenBalance/${address}/${token}/${useLongestChain}`
  );
}
