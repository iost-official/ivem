import { describe, expect, it, vi } from "vitest";
import { sendTx } from "../src/actions/account/sendTx";

describe("sendTx", () => {
  it("returns hash on normal success", async () => {
    const request = vi.fn().mockResolvedValue({ hash: "0xabc" });

    await expect(sendTx(request, {} as never)).resolves.toEqual({
      hash: "0xabc",
    });
  });

  it("rejects with pre_tx_receipt when runtime error is returned", async () => {
    const request = vi.fn().mockResolvedValue({
      hash: "0xabc",
      pre_tx_receipt: {
        tx_hash: "0xabc",
        gas_usage: 5112,
        ram_usage: {},
        status_code: "RUNTIME_ERROR",
        message: "invalid value type",
        returns: [],
        receipts: [],
      },
    });

    await expect(sendTx(request, {} as never)).rejects.toMatchObject({
      status_code: "RUNTIME_ERROR",
      tx_hash: "0xabc",
      message: "invalid value type",
    });
  });

  it("does not reject when pre_tx_receipt is SUCCESS", async () => {
    const request = vi.fn().mockResolvedValue({
      hash: "0xabc",
      pre_tx_receipt: {
        tx_hash: "0xabc",
        gas_usage: 10,
        ram_usage: {},
        status_code: "SUCCESS",
        message: "",
        returns: [],
        receipts: [],
      },
    });

    await expect(sendTx(request, {} as never)).resolves.toMatchObject({
      hash: "0xabc",
      pre_tx_receipt: {
        status_code: "SUCCESS",
      },
    });
  });
});
