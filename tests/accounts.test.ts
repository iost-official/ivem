import { describe, expect, it } from "vitest";
import { accountFromPrivateKey } from "../src/accounts";
import { createTx } from "../src/utils/structs";
import { testAccount, testSecretKey } from "./env";

describe("accounts", () => {
  it("creates account with active/owner keys and can sign message", () => {
    const account = accountFromPrivateKey(testAccount, testSecretKey);

    expect(account.keyPairs.active).toBeDefined();
    expect(account.keyPairs.owner).toBeDefined();

    const signature = account.signMessage("hello iost", "active");
    expect(signature.algorithm).toBe("ED25519");
    expect(typeof signature.public_key).toBe("string");
    expect(typeof signature.signature).toBe("string");
  });

  it("throws when signing with missing permission", () => {
    const account = accountFromPrivateKey(testAccount);

    expect(() => account.signMessage("hello", "active")).toThrow(
      /Key pair for permission "active" not found/
    );
  });

  it("signPublishTx sets publisher", () => {
    const account = accountFromPrivateKey(testAccount, testSecretKey);
    const tx = createTx(1, 100000);

    const signed = account.signPublishTx(tx);

    expect(signed.publisher).toBe(testAccount);
    expect(signed.publisher_sigs.length).toBe(1);
  });
});
