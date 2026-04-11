import { describe, expect, it, vi } from "vitest";
import type { LocalAccount } from "../src/accounts";
import { createWalletClient } from "../src/clients/createWalletClient";
import { http } from "../src/transport/http";
import { mainnet } from "../src/chains";
import type { Transaction } from "../src/utils/structs";

function createMockAccount(): LocalAccount {
  return {
    id: "alice",
    keyPairs: {},
    keyPermissions: {},
    signTx: (tx) => tx,
    signPublishTx: (tx) => ({ ...tx, publisher: "alice" } as Transaction),
    signMessage: () => ({
      algorithm: "ed25519",
      public_key: "",
      signature: "",
    }),
  };
}

describe("createWalletClient", () => {
  it("supports injected transport.request for writeContract flow", async () => {
    const request = vi.fn(async (method: "GET" | "POST", path: string) => {
      if (method === "GET" && path === "getNodeInfo") {
        return { server_time: String(Date.now() * 1e6 + 1000) };
      }

      if (method === "POST" && path === "sendTx") {
        return { hash: "0xabc" };
      }

      throw new Error(`unexpected request: ${method} ${path}`);
    });

    const transport = http("https://api.iost.io");
    transport.request = request;

    const walletClient = createWalletClient({
      account: createMockAccount(),
      chain: mainnet,
      transport,
    });

    const result = await walletClient.writeContract({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "alice", "bob", "1", "memo"],
      approves: [{ token: "iost", amount: "1" }],
      gasRatio: 1,
      gasLimit: 100000,
    });

    expect(result.hash).toBe("0xabc");
    expect(request).toHaveBeenCalledWith("GET", "getNodeInfo");
    expect(request).toHaveBeenCalledWith("POST", "sendTx", expect.any(Object));
  });
});
