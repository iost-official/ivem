import type { RequestFn, SendTxResponse } from "../../types";
import type { Transaction } from "../../utils/structs";

/**
 * Send transaction
 * @param request
 * @param transaction
 * @returns
 */
export async function sendTx(
  request: RequestFn,
  transaction: Transaction
): Promise<{ hash: string }> {
  const response = (await request("POST", "sendTx", transaction)) as SendTxResponse;

  if (
    response?.pre_tx_receipt &&
    response.pre_tx_receipt.status_code !== "SUCCESS"
  ) {
    throw response.pre_tx_receipt;
  }

  return response;
}
