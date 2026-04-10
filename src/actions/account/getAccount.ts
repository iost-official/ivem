import type { RequestFn, Account } from "../../types";

// parameters: GetAccountParameters

export interface GetAccountParameters {
  address: string; // Username
  reversible?: boolean; // Whether to query from reversible chain, optional parameter
}

/**
 * Get account information
 */
export async function getAccount(
  request: RequestFn,
  params: GetAccountParameters
): Promise<Account> {
  const { address, reversible = true } = params;
  return request("GET", `getAccount/${address}/${reversible ? 1 : 0}`);
}
