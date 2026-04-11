import { Buffer } from "buffer";
import { describe, expect, it } from "vitest";
import { Algorithm } from "../src/utils/algorithm";
import { createKeyPair, getB58PubKey } from "../src/utils/key_pair";
import { createSignature, signatureToJSON, verifySignature } from "../src/utils/signature";
import { testEd25519Secret, testSecp256k1Secret } from "./env";

describe("crypto compatibility", () => {
  it("ed25519 signature can verify and fail on tampered message", () => {
    const kp = createKeyPair(testEd25519Secret, Algorithm.Ed25519);

    const info = Buffer.from("hello");
    const badInfo = Buffer.from("hello!");

    const sig = createSignature(info, kp);

    expect(sig.algorithm).toBe(Algorithm.Ed25519);
    expect(sig.sig.length).toBe(64);
    expect(verifySignature(sig, info)).toBe(true);
    expect(verifySignature(sig, badInfo)).toBe(false);
  });

  it("secp256k1 signature can verify and has expected json fields", () => {
    const kp = createKeyPair(testSecp256k1Secret, Algorithm.Secp256k1);

    const info = Buffer.from("iost-secp");
    const sig = createSignature(info, kp);
    const json = signatureToJSON(sig);

    expect(sig.algorithm).toBe(Algorithm.Secp256k1);
    expect(sig.sig.length).toBe(64);
    expect(verifySignature(sig, info)).toBe(true);
    expect(verifySignature(sig, Buffer.from("iost-secp-tampered"))).toBe(false);
    expect(json.algorithm).toBe("SECP256K1");
    expect(typeof json.public_key).toBe("string");
    expect(typeof json.signature).toBe("string");
    expect(getB58PubKey(kp).length).toBeGreaterThan(0);
  });
});
