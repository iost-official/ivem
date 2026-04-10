import type { RequestFn, ContractInfo } from '../../types'

export interface GetContractParameters {
  contractID: string; // Smart contract ID
  useLongestChain?: number; // Whether to query from longest chain
}

/**
 * Get smart contract
 */
export async function getContract(
  request: RequestFn,
  params: GetContractParameters
): Promise<ContractInfo> {
  const { contractID, useLongestChain = 0 } = params;
  return request("GET", `getContract/${contractID}/${useLongestChain}`);
}
