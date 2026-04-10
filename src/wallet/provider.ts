import type { WalletProviderRequestFn } from "../types";

export function createUnsupportedProviderMethodError(method: string) {
  return new Error(`custom wallet provider does not support "${method}"`);
}

export function normalizeAccountId(result: unknown): string {
  const account = Array.isArray(result) ? result[0] : result;

  if (typeof account === "string" && account.length > 0) {
    return account;
  }

  if (account && typeof account === "object") {
    const record = account as Record<string, unknown>;
    for (const key of ["account", "name", "id"]) {
      const value = record[key];
      if (typeof value === "string" && value.length > 0) {
        return value;
      }
    }
  }

  throw new Error("no connected account found");
}

export async function getProviderAccountId(
  walletRpc: WalletProviderRequestFn
): Promise<string> {
  const accounts = await walletRpc({ method: "accounts" });
  return normalizeAccountId(accounts);
}

export function normalizeTransactionResult(result: unknown): { hash: string } {
  if (typeof result === "string" && result.length > 0) {
    return { hash: result };
  }

  if (result && typeof result === "object") {
    const record = result as Record<string, unknown>;
    const hash = record.hash ?? record.tx_hash;
    if (typeof hash === "string" && hash.length > 0) {
      return { hash };
    }
  }

  throw new Error("wallet provider returned an invalid transaction result");
}
