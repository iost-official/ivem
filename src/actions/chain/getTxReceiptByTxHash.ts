import type { RequestFn, TxReceipt } from '../../types'

export interface GetTxReceiptByTxHashParameters {
  hash: string; // base58 encoded hash
}

/**
 * Query transaction result by transaction hash
 */
export async function getTxReceiptByTxHash(
  request: RequestFn,
  params: GetTxReceiptByTxHashParameters
): Promise<TxReceipt> {
  const { hash } = params;
  return request("GET", `getTxReceiptByTxHash/${hash}`);
}
