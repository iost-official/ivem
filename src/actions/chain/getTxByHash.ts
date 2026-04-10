import type { RequestFn, TransactionInfo } from '../../types'

export interface GetTxByHashParameters {
  hash: string; // base58 encoded hash
}

/**
 * Query transaction by transaction hash
 */
export async function getTxByHash(
  request: RequestFn,
  params: GetTxByHashParameters
): Promise<TransactionInfo> {
  const { hash } = params;
  return request("GET", `getTxByHash/${hash}`);
}
