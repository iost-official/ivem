import type { RequestFn, ContractStorageResponse } from '../../types'

export interface GetContractStorageParameters {
  contractID: string; // Smart contract ID
  key: string; // Key to query
  field?: string | boolean; // Field to query
  byLongestChain?: boolean; // Whether to query from longest chain
}

/**
 * Get a key-value pair under smart contract
 */
export async function getContractStorage(
  request: RequestFn,
  params: GetContractStorageParameters
): Promise<ContractStorageResponse> {
  const { contractID, key, field = "", byLongestChain = false } = params;
  const query = {
    id: contractID,
    key: key,
    field: field,
    by_longest_chain: byLongestChain,
  };
  if (typeof field === "boolean") {
    query.by_longest_chain = field;
    query.field = "";
  }

  return request("POST", "getContractStorage", query);
}
