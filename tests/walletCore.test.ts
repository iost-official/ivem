import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { LocalAccount } from "../src/accounts";
import type { Transaction } from "../src/utils/structs";
import {
  TxBuilder,
  normalizeCallContractParams,
} from "../src/wallet/txBuilder";
import { Signer } from "../src/wallet/signer";
import { Broadcaster } from "../src/wallet/broadcaster";

function createMockAccount(signPublishTxImpl?: (tx: Transaction) => Transaction): LocalAccount {
  return {
    id: "alice",
    keyPairs: {},
    keyPermissions: {},
    signTx: (tx) => tx,
    signPublishTx: signPublishTxImpl ?? ((tx) => tx),
    signMessage: () => ({
      algorithm: "ed25519",
      public_key: "",
      signature: "",
    }),
  };
}

describe("wallet core", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("normalizes callContract parameters", () => {
    const normalized = normalizeCallContractParams({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "a", "b", "1", ""],
      gasLimit: 100000,
      gasRatio: 1,
      chainID: 1024,
      expiration: 90,
      delay: 0,
      approves: [{ token: "iost", amount: "1" }],
    });

    expect(normalized.contract).toBe("token.iost");
    expect(normalized.action).toBe("transfer");
    expect(normalized.approves?.[0]?.token).toBe("iost");
  });

  it("normalizes transaction-only signer fields", () => {
    const normalized = normalizeCallContractParams({
      contract: "auth.iost",
      action: "assignPermission",
      args: ["alice", "active", "bob@active", 100],
      signers: [{ id: "alice", permission: "owner" }],
      approves: [{ token: "iost", amount: "10" }],
    });

    expect(normalized.signers).toEqual([{ id: "alice", permission: "owner" }]);
    expect(normalized.approves).toEqual([{ token: "iost", amount: "10" }]);
  });

  it("keeps readContract params minimal", () => {
    const normalized = normalizeCallContractParams({
      contract: "token.iost",
      action: "balanceOf",
      args: ["iost", "alice"],
    });

    expect(normalized).toEqual({
      contract: "token.iost",
      action: "balanceOf",
      args: ["iost", "alice"],
    });
  });

  it("builds transaction with current serverTimeDiff", () => {
    const txBuilder = new TxBuilder(() => 1000);

    const tx = txBuilder.prepareTransactionRequest({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "a", "b", "1", "memo"],
      approves: [{ token: "iost", amount: "1" }],
      gasRatio: 1,
      gasLimit: 100000,
      expiration: 90,
      delay: 0,
      chainID: 1024,
    });

    expect(tx.actions[0]?.actionName).toBe("transfer");
    expect(tx.amount_limit[0]).toEqual({ token: "iost", value: "1" });
    expect(tx.chain_id).toBe(1024);
    expect(tx.time).toBe(Date.now() * 1e6 + 1000);
    expect(tx.expiration).toBe(tx.time + 90 * 1e9);
  });

  it("prepareTransactionRequest requires signer permission", () => {
    const txBuilder = new TxBuilder(() => 1000);

    expect(() =>
      txBuilder.prepareTransactionRequest({
        contract: "token.iost",
        action: "transfer",
        args: ["iost", "a", "b", "1", "memo"],
        signers: [{ id: "alice" }],
      })
    ).toThrow("contract signers must provide permission");
  });

  it("refreshes time diff and signs transaction", async () => {
    const chainRpc = vi.fn(async () => ({
      server_time: String(Date.now() * 1e6 + 5000),
    }));
    const rpc = vi.fn();

    const signPublishTx = vi.fn((tx: Transaction) => ({ ...tx, publisher: "alice" }));
    const account = createMockAccount(signPublishTx);

    let signer!: Signer;
    const txBuilder = new TxBuilder(() => signer.getServerTimeDiff());
    signer = new Signer({
      account,
      chainRpc,
      txBuilder,
    });

    const tx = txBuilder.prepareTransactionRequest({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "a", "b", "1", "memo"],
    });

    const signed = await signer.signTransaction(tx);

    expect(chainRpc).toHaveBeenCalledWith("GET", "getNodeInfo");
    expect(signPublishTx).toHaveBeenCalledTimes(1);
    expect(signed.publisher).toBe("alice");
    expect(signer.getServerTimeDiff()).toBeGreaterThanOrEqual(5000);
    expect(signer.getServerTimeDiff()).toBeLessThanOrEqual(5500);
  });

  it("broadcaster retries once on TimeError", async () => {
    const tx = {
      time: Date.now() * 1e6,
      expiration: Date.now() * 1e6 + 90 * 1e9,
      delay: 0,
    } as Transaction;

    const resignedTx = { ...tx, publisher: "alice" } as Transaction;

    const signer = {
      assertAuthorized: vi.fn(),
      resignForTimeError: vi.fn(async () => resignedTx),
      signTransaction: vi.fn(),
    } as unknown as Signer;

    const chainRpc = vi
      .fn()
      .mockRejectedValueOnce(new Error("TimeError: tx.time is expired"))
      .mockResolvedValueOnce({ hash: "0x2" });

    const txBuilder = new TxBuilder(() => 0);

    const broadcaster = new Broadcaster({
      account: createMockAccount(),
      chainRpc,
      signer,
      txBuilder,
    });

    const result = await broadcaster.sendRawTransaction(tx);

    expect(result.hash).toBe("0x2");
    expect((signer.resignForTimeError as any).mock.calls.length).toBe(1);
    expect(chainRpc).toHaveBeenCalledTimes(2);
  });

  it("writeContract uses callContract for custom wallet providers", async () => {
    const signer = {
      assertAuthorized: vi.fn(),
      resignForTimeError: vi.fn(),
      signTransaction: vi.fn(),
    } as unknown as Signer;
    const walletRpc = vi.fn().mockResolvedValue({ hash: "0xfallback" });

    const broadcaster = new Broadcaster({
      account: undefined,
      walletRpc,
      chainRpc: vi.fn(),
      signer,
      txBuilder: new TxBuilder(() => 0),
    });

    const result = await broadcaster.writeContract({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "alice", "bob", "1", "memo"],
    });

    expect(result.hash).toBe("0xfallback");
    expect(walletRpc).toHaveBeenCalledWith({
      method: "callContract",
      params: expect.any(Object),
    });
  });

  it("writeContract keeps default flow signer-free when signers are omitted", async () => {
    const signTransaction = vi.fn(async (tx: Transaction) => tx);
    const signer = {
      assertAuthorized: vi.fn(),
      resignForTimeError: vi.fn(),
      signTransaction,
    } as unknown as Signer;

    const broadcaster = new Broadcaster({
      account: createMockAccount(),
      chainRpc: vi.fn(async () => ({ hash: "0xdefault" })),
      signer,
      txBuilder: new TxBuilder(() => 0),
    });

    await broadcaster.writeContract({
      contract: "token.iost",
      action: "transfer",
      args: ["iost", "alice", "bob", "1", "memo"],
    });

    expect(signTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ signers: [] }),
      "active"
    );
  });

  it("writeContract signs with the explicit local signer permission", async () => {
    const signTransaction = vi.fn(async (tx: Transaction) => tx);
    const signer = {
      assertAuthorized: vi.fn(),
      resignForTimeError: vi.fn(),
      signTransaction,
    } as unknown as Signer;

    const broadcaster = new Broadcaster({
      account: createMockAccount(),
      chainRpc: vi.fn(async () => ({ hash: "0xowner" })),
      signer,
      txBuilder: new TxBuilder(() => 0),
    });

    await broadcaster.writeContract({
      contract: "auth.iost",
      action: "assignPermission",
      args: ["alice", "active", "bob@active", 100],
      signers: [{ id: "alice", permission: "owner" }],
    });

    expect(signTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ signers: ["alice@owner"] }),
      "owner"
    );
  });

  it("writeContract rejects explicit signers that exclude the local account", async () => {
    const signer = {
      assertAuthorized: vi.fn(),
      resignForTimeError: vi.fn(),
      signTransaction: vi.fn(),
    } as unknown as Signer;

    const broadcaster = new Broadcaster({
      account: createMockAccount(),
      chainRpc: vi.fn(),
      signer,
      txBuilder: new TxBuilder(() => 0),
    });

    await expect(
      broadcaster.writeContract({
        contract: "auth.iost",
        action: "assignPermission",
        args: ["alice", "active", "bob@active", 100],
        signers: [{ id: "bob", permission: "owner" }],
      })
    ).rejects.toThrow('no signer permission found for account "alice"');
  });
});
