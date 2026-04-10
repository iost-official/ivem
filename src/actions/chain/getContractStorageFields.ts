import type { RequestFn, ContractStorageFields } from '../../types'

export interface GetContractStorageFieldsParameters {
  contractID: string; // Smart contract ID
  key: string; // Key to query
  byLongestChain?: boolean; // Whether to query from longest chain
}

/**
 * Get fields collection under smart contract
 */
export async function getContractStorageFields(
  request: RequestFn,
  params: GetContractStorageFieldsParameters
): Promise<ContractStorageFields> {
  const { contractID, key, byLongestChain = false } = params;
  const query = {
    id: contractID,
    key: key,
    by_longest_chain: byLongestChain,
  };
  return request("POST", "getContractStorageFields", query);
}
