import { describe, expect, it } from "vitest";
import { Algorithm } from "../src/utils/algorithm";
import { createKeyPair } from "../src/utils/key_pair";
import {
  addApprove,
  addSign,
  calculateBaseHash,
  calculatePublishHash,
  createTx,
  setChainID,
  transactionToBytes,
} from "../src/utils/structs";
import { signatureToBytes } from "../src/utils/signature";
import { testEd25519Secret } from "./env";

const standard = {
  tx_bytes_0:
    "156d700a27e12ac0156d701f1c4c2ec00000000000000064000000000001e208000000000000000000000000000000000000000100000003616263000000010000001500000004636f6e7400000003616269000000025b5d000000010000000f00000004696f737400000003313233",
  tx_base_hash:
    "95e01835fb9901c26716d73884cc96342dfb2d68e48fb165e95edf6618228e4d",
  sig_bytes:
    "0200000040fe0eb96448bbb1d3cb34a6d4e8780af98586836cba05549ffd25cb66f14e911b6f5f82479fd5d4e5c9217c6a296037bd03ed17ef3972299db80dd6bd0e989d0c000000205731adeb5d1a807ec9c43825389e5edff70412e4643a94629a652af1bfcf2f08",
  tx_bytes_1:
    "156d700a27e12ac0156d701f1c4c2ec00000000000000064000000000001e208000000000000000000000000000000000000000100000003616263000000010000001500000004636f6e7400000003616269000000025b5d000000010000000f00000004696f73740000000331323300000001000000690200000040fe0eb96448bbb1d3cb34a6d4e8780af98586836cba05549ffd25cb66f14e911b6f5f82479fd5d4e5c9217c6a296037bd03ed17ef3972299db80dd6bd0e989d0c000000205731adeb5d1a807ec9c43825389e5edff70412e4643a94629a652af1bfcf2f08",
  tx_publish_hash:
    "26f1dbd162f9275a9266c9f20d6578a9e607e3ff6315ad2721f89de2f0b16c83",
};

describe("structs compatibility with iost.js vectors", () => {
  it("matches serialized bytes and hashes", () => {
    let tx = createTx(1, 1234, 0);

    tx = {
      ...tx,
      time: 1544013436179000000,
      expiration: 1544013526179000000,
      signers: ["abc"],
      actions: [
        {
          contract: "cont",
          actionName: "abi",
          data: "[]",
        },
      ],
    };

    tx = setChainID(tx, 0);
    tx = addApprove(tx, "iost", 123);

    const kp = createKeyPair(testEd25519Secret, Algorithm.Ed25519);

    tx = addSign(tx, kp);

    const txBytes0 = transactionToBytes(tx, 0).toString("hex");
    const baseHash = calculateBaseHash(tx).toString("hex");
    const sigBytes = tx.signatures[0] ? tx.signatures[0] : null;
    const txBytes1 = transactionToBytes(tx, 1).toString("hex");
    const publishHash = calculatePublishHash(tx).toString("hex");

    expect(txBytes0).toBe(standard.tx_bytes_0);
    expect(baseHash).toBe(standard.tx_base_hash);
    expect(sigBytes ? signatureToBytes(sigBytes).toString("hex") : "").toBe(
      standard.sig_bytes
    );
    expect(txBytes1).toBe(standard.tx_bytes_1);
    expect(publishHash).toBe(standard.tx_publish_hash);
  });
});
