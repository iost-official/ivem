import type { RequestFn, TxReceipt } from '../../types'

export interface GetTxReceiptByHashParameters {
  hash: string; // base58 encoded hash
}

/**
 * Query transaction result by receipt hash
 */
export async function getTxReceiptByHash(
  request: RequestFn,
  params: GetTxReceiptByHashParameters
): Promise<TxReceipt> {
  const { hash } = params;
  return request("GET", `getTxReceiptByHash/${hash}`);
}
