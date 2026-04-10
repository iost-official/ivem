import { Buffer } from "buffer";
import * as elliptic from "elliptic";
import nacl from "tweetnacl";
import { Algorithm, algorithmToString } from "./algorithm";
import { createCodec } from "./codec";
import type { IKeyPair } from "./key_pair";
import BN from "bn.js";

// Using the latest dependency libraries
const EC = elliptic.ec;
const secp = new EC("secp256k1");

export interface ISignature {
  algorithm: Algorithm;
  pubkey: Buffer;
  sig: Buffer;
  toJSON: () => ISignatureJSON;
}

export interface ISignatureJSON {
  algorithm: string;
  public_key: string;
  signature: string;
}

/**
 * Create signature
 * @param info Information to be signed
 * @param keyPair Key pair
 * @returns Signature object
 */
export const createSignature = (
  info: Buffer,
  keyPair: IKeyPair
): ISignature => {
  if (!info || !keyPair) {
    throw new Error("info and keyPair cannot be empty");
  }

  const algorithm = keyPair.t;
  let sig: Buffer;
  let pubkey: Buffer;

  if (algorithm === Algorithm.Ed25519) {
    sig = Buffer.from(nacl.sign.detached(info, keyPair.seckey));
    pubkey = keyPair.pubkey;
  } else if (algorithm === Algorithm.Secp256k1) {
    const secpKey = secp.keyFromPrivate(keyPair.seckey);
    pubkey = keyPair.pubkey;
    const sigObj = secpKey.sign(info);

    const r = sigObj.r;
    let s = sigObj.s;

    // Normalize s value (low s value) - ensure curveN exists and is not null
    const curveN = secp.curve.n;
    if (curveN) {
      s = curveN.sub(s);
      if (s.gt(curveN.shrn(1))) {
        s = curveN.sub(s);
      }
    }

    // Convert r and s to Buffer
    const rBuffer = Buffer.from(r.toArray());
    const sBuffer = Buffer.from(s.toArray());

    // Ensure r and s have length of 32 bytes
    const rPadded = Buffer.alloc(32);
    const sPadded = Buffer.alloc(32);

    rBuffer.copy(rPadded, 32 - rBuffer.length);
    sBuffer.copy(sPadded, 32 - sBuffer.length);

    sig = Buffer.concat([rPadded, sPadded]);
  } else {
    throw new Error("unsupported signature algorithm");
  }

  return {
    algorithm,
    pubkey,
    sig,
    toJSON() {
      return signatureToJSON(this);
    },
  };
};

/**
 * Convert signature object to byte array
 * @param signature Signature object
 * @returns Byte array
 */
export const signatureToBytes = (signature: ISignature): Buffer => {
  const codec = createCodec();
  codec.pushByte(signature.algorithm);
  codec.pushBytes(signature.sig);
  codec.pushBytes(signature.pubkey);

  return codec.buffer;
};

/**
 * Convert signature object to JSON object
 * @param signature Signature object
 * @returns JSON object
 */
export const signatureToJSON = (signature: ISignature): ISignatureJSON => {
  return {
    algorithm: algorithmToString(signature.algorithm),
    public_key: signature.pubkey.toString("base64"),
    signature: signature.sig.toString("base64"),
  };
};

/**
 * Create signature object from JSON object
 * @param json JSON object
 * @returns Signature object
 */
// export const signatureFromJSON = (json: string | ISignatureJSON): ISignature => {
//   const obj = typeof json === 'string' ? (JSON.parse(json) as ISignatureJSON) : json

//   return {
//     algorithm: obj.algorithm === 'ED25519' ? Algorithm.Ed25519 : Algorithm.Secp256k1,
//     pubkey: Buffer.from(obj.public_key, 'base64'),
//     sig: Buffer.from(obj.signature, 'base64'),
//   }
// }

/**
 * Verify signature
 * @param signature Signature object
 * @param info Signed information
 * @returns Whether verification passed
 */
export const verifySignature = (
  signature: ISignature,
  info: Buffer
): boolean => {
  if (signature.algorithm === Algorithm.Ed25519) {
    return nacl.sign.detached.verify(info, signature.sig, signature.pubkey);
  }

  if (signature.algorithm === Algorithm.Secp256k1) {
    // Extract r and s from signature
    const r = signature.sig.subarray(0, 32);
    const s = signature.sig.subarray(32, 64);

    // Convert to format used by elliptic library, using directly imported BN
    const rBN = new BN(r);
    const sBN = new BN(s);

    const sigObj = { r: rBN, s: sBN };

    return secp.verify(info, sigObj, signature.pubkey);
  }

  return false;
};

/**
 * Convert transaction to byte array
 * @param tx Transaction object
 * @returns Byte array
 */
// export const txToBytes = (tx: any): Buffer => {
//   const codec = createCodec()

//   // Serialize transaction fields in the order specified in the documentation
//   codec.pushInt64(tx.time)
//   codec.pushInt64(tx.expiration)
//   codec.pushInt64(Math.floor(tx.gas_ratio * 100))
//   codec.pushInt64(Math.floor(tx.gas_limit * 100))
//   codec.pushInt64(tx.delay || 0)
//   codec.pushInt(tx.chain_id || 1024)

//   // reserved field, only need to write an empty Buffer
//   codec.pushBytes(Buffer.alloc(0))

//   // Serialize signers array
//   const signersBytes = tx.signers ? tx.signers.map((signer: string) => Buffer.from(signer)) : []
//   codec.pushBytes(
//     Buffer.concat([
//       Buffer.alloc(4).fill(new Uint8Array([0, 0, 0, signersBytes.length])),
//       ...signersBytes,
//     ])
//   )

//   // Serialize actions array
//   // Need to convert each action to Buffer first
//   const actionsBuffers = tx.actions.map((action: any) => {
//     const actionCodec = createCodec()
//     actionCodec.pushString(action.contract)
//     actionCodec.pushString(action.action_name)
//     actionCodec.pushString(action.data)
//     return actionCodec.buffer
//   })

//   // Then concatenate all action buffers and add length prefix
//   const actionsLengthBuffer = Buffer.alloc(4)
//   actionsLengthBuffer.writeInt32BE(tx.actions.length, 0)
//   const actionsBuffer = Buffer.concat([actionsLengthBuffer, ...actionsBuffers])
//   codec.pushBytes(actionsBuffer)

//   // Serialize amount_limit array
//   const amountLimitBuffers = tx.amount_limit.map((limit: any) => {
//     const limitCodec = createCodec()
//     limitCodec.pushString(limit.token)
//     limitCodec.pushString(limit.value)
//     return limitCodec.buffer
//   })

//   const amountLimitLengthBuffer = Buffer.alloc(4)
//   amountLimitLengthBuffer.writeInt32BE(tx.amount_limit.length, 0)
//   const amountLimitBuffer = Buffer.concat([amountLimitLengthBuffer, ...amountLimitBuffers])
//   codec.pushBytes(amountLimitBuffer)

//   // Serialize signatures array
//   const signaturesBuffers = tx.signatures
//     ? tx.signatures.map((sig: ISignature) => signatureToBytes(sig))
//     : []
//   const signaturesLengthBuffer = Buffer.alloc(4)
//   signaturesLengthBuffer.writeInt32BE(signaturesBuffers.length, 0)
//   const signaturesBuffer = Buffer.concat([signaturesLengthBuffer, ...signaturesBuffers])
//   codec.pushBytes(signaturesBuffer)

//   return codec.buffer
// }

/**
 * Create and format signature
 * @param message - Message to be signed
 * @param keyPair - Key pair
 * @returns Formatted signature result
 */
// export function createAndFormatSignature(message: Buffer, keyPair: IKeyPair): ISignatureJSON {
//   const signature = createSignature(message, keyPair)
//   const result = signatureToJSON(signature)

//   return result
// }

// Encapsulated as a signature function that can be used directly
// export function signMessage(
//   waitSignMessage: string,
//   encodedPrivateKey: string,
//   keyPairConstructor: (key: Buffer, type: number) => IKeyPair
// ): ISignatureJSON {
//   // Create key pair
//   const kp = keyPairConstructor(
//     Buffer.from(encodedPrivateKey, 'base64'),
//     encodedPrivateKey.length > 50 ? 2 : 1
//   )

//   // Encode message
//   const codec = createCodec()
//   codec.pushString(waitSignMessage)
//   const waitSignMessageBinary = codec.buffer

//   // // Create and format signature
//   return createAndFormatSignature(waitSignMessageBinary, kp)
// }

/**
 * Sign transaction
 * @param tx Transaction object
 * @param keyPair Key pair
 * @returns Signed transaction
 */
// export const signTx = (tx: any, keyPair: IKeyPair): any => {
//   // 1. Serialize transaction
//   const txBytes = txToBytes(tx)

//   // 2. Calculate hash
//   const txHash = Buffer.from(sha3_256.arrayBuffer(txBytes))

//   // 3. Sign with private key
//   const signature = createSignature(txHash, keyPair)

//   // 4. Add signature to transaction
//   const signedTx = {
//     ...tx,
//     publisher_sigs: [...(tx.publisher_sigs || []), signatureToJSON(signature)],
//   }

//   return signedTx
// }
