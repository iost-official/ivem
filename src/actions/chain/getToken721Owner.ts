import type { RequestFn } from '../../types'

export interface GetToken721OwnerParameters {
  token: string; // Token symbol
  tokenID: string; // Token ID
  useLongestChain?: number; // Whether to use longest chain
}

/**
 * Get owner of a token721 type token
 */
export async function getToken721Owner(
  request: RequestFn,
  params: GetToken721OwnerParameters
): Promise<{ owner: string }> {
  const { token, tokenID, useLongestChain = 0 } = params;
  return request(
    "GET",
    `getToken721Owner/${token}/${tokenID}/${useLongestChain}`
  );
}
