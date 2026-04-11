import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPublicClient } from "../src/clients/createPublicClient";
import { http } from "../src/transport/http";
import { mainnet } from "../src/chains";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("waitForTransactionReceipt", () => {
  it("uses executed stage by default and resolves via getTxByHash", async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce({
        status: "PENDING",
        transaction: { tx_receipt: undefined },
        block_number: "0",
      })
      .mockResolvedValueOnce({
        status: "PACKED",
        transaction: {
          tx_receipt: { status_code: "SUCCESS", tx_hash: "0xabc" },
        },
        block_number: "1",
      });

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    const promise = client.waitForTransactionReceipt({
      hash: "0xabc",
      retryCount: 5,
      retryDelay: 10,
      timeout: 500,
    });

    await vi.advanceTimersByTimeAsync(20);
    await expect(promise).resolves.toMatchObject({
      status_code: "SUCCESS",
      tx_hash: "0xabc",
    });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("rejects on executed stage when tx receipt becomes failure", async () => {
    const request = vi.fn().mockResolvedValue({
      status: "PACKED",
      transaction: {
        tx_receipt: {
          status_code: "RUNTIME_ERROR",
          tx_hash: "0xabc",
          message: "runtime error",
        },
      },
      block_number: "1",
    });

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    await expect(
      client.waitForTransactionReceipt({
        hash: "0xabc",
        retryCount: 1,
        retryDelay: 10,
        timeout: 500,
      })
    ).rejects.toMatchObject({
      status_code: "RUNTIME_ERROR",
      tx_hash: "0xabc",
    });
  });

  it("resolves when receipt becomes SUCCESS", async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ status_code: "SUCCESS", tx_hash: "0xabc" });

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    const promise = client.waitForTransactionReceipt({
      hash: "0xabc",
      stage: "irreversible",
      retryCount: 5,
      retryDelay: 10,
      timeout: 500,
    });

    await vi.advanceTimersByTimeAsync(20);
    await expect(promise).resolves.toMatchObject({
      status_code: "SUCCESS",
      tx_hash: "0xabc",
    });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("uses steady polling before exponential backoff", async () => {
    const request = vi.fn().mockResolvedValue(undefined);

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    void client.waitForTransactionReceipt({
      hash: "0xabc",
      stage: "irreversible",
      retryCount: 12,
      timeout: 30_000,
    });

    await vi.advanceTimersByTimeAsync(10_000);
    expect(request).toHaveBeenCalledTimes(11);

    await vi.advanceTimersByTimeAsync(2_000);
    expect(request).toHaveBeenCalledTimes(12);
  });

  it("rejects with timeout error", async () => {
    const request = vi.fn().mockResolvedValue(undefined);

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    const promise = client.waitForTransactionReceipt({
      hash: "0xabc",
      stage: "irreversible",
      retryCount: 10,
      retryDelay: 10,
      timeout: 25,
    });
    const assertion = expect(promise).rejects.toThrow(
      "Transaction receipt timeout, waited 25 milliseconds"
    );

    await vi.advanceTimersByTimeAsync(100);
    await assertion;
  });

  it("rejects when max retry count is reached on repeated errors", async () => {
    const request = vi.fn().mockRejectedValue(new Error("temporary rpc error"));

    const transport = http("https://rpc.example");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });

    const promise = client.waitForTransactionReceipt({
      hash: "0xabc",
      stage: "irreversible",
      retryCount: 2,
      retryDelay: 5,
      timeout: 1000,
    });
    const assertion = expect(promise).rejects.toThrow(
      "Failed to get transaction receipt, reached maximum retry count: 2"
    );

    await vi.advanceTimersByTimeAsync(100);
    await assertion;
  });
});
