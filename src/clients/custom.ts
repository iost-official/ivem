import type { WalletProvider } from "../types";

// src/transport/custom.ts

export function custom(provider: WalletProvider) {
  return {
    type: "custom" as const,
    request: provider.request.bind(provider),
  };
}
