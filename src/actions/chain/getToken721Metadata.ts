import type { RequestFn } from '../../types'

export interface GetToken721MetadataParameters {
  token: string; // Token symbol
  tokenID: string; // Token ID
  useLongestChain?: number; // Whether to use longest chain
}

/**
 * Get metadata of a token721 type token
 */
export async function getToken721Metadata(
  request: RequestFn,
  params: GetToken721MetadataParameters
): Promise<{ metadata: string }> {
  const { token, tokenID, useLongestChain = 0 } = params;
  return request(
    "GET",
    `getToken721Metadata/${token}/${tokenID}/${useLongestChain}`
  );
}
