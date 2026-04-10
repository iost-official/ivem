import { Buffer } from "buffer";
import * as elliptic from "elliptic";
import nacl from 'tweetnacl'
import bs58 from "bs58";
import { Algorithm } from "./algorithm";

// Using the latest dependency libraries
const EC = elliptic.ec;
const secp = new EC("secp256k1");

export interface IKeyPair {
  t: Algorithm;
  seckey: Buffer;
  pubkey: Buffer;
  id: string;
}

/**
 * Get ID
 * @param buffer Public key Buffer
 * @returns Base58 encoded public key
 */
export const getID = (buffer: Buffer): string => {
  return bs58.encode(buffer);
};

/**
 * Create key pair from private key
 * @param priKey Private key (string format, base58 encoded)
 * @param algType Algorithm type, default Ed25519
 * @returns Key pair
 */
export const createKeyPair = (priKey: string, algType: Algorithm = Algorithm.Ed25519): IKeyPair => {
  let seckey: Buffer;
  let pubkey: Buffer;

  // Convert string private key to Buffer
  const priKeyBytes = Buffer.from(bs58.decode(priKey));

  if (algType === Algorithm.Ed25519) {
    const kp = nacl.sign.keyPair.fromSeed(priKeyBytes.subarray(0, 32));
    seckey = Buffer.from(kp.secretKey);
    pubkey = Buffer.from(kp.publicKey);
  } else if (algType === Algorithm.Secp256k1) {
    const secpKey = secp.keyFromPrivate(priKeyBytes);
    pubkey = Buffer.from(secpKey.getPublic(true, "hex"), "hex");
    seckey = priKeyBytes;
  } else {
    throw new Error("Unsupported algorithm type");
  }

  const id = getID(pubkey);

  return {
    t: algType,
    seckey,
    pubkey,
    id,
  };
}

/**
 * Generate new key pair
 * @param algType Algorithm type, default Ed25519
 * @returns Newly generated key pair
 */
export const generateKeyPair = (
  algType: Algorithm = Algorithm.Ed25519
): IKeyPair => {
  if (algType === Algorithm.Ed25519) {
    const kp = nacl.sign.keyPair();
    return createKeyPair(bs58.encode(Buffer.from(kp.secretKey)), algType)
  }

  if (algType === Algorithm.Secp256k1) {
    const secpKey = secp.genKeyPair();
    const priKey = Buffer.from(secpKey.getPrivate("hex"), "hex");
    return createKeyPair(bs58.encode(priKey), algType)
  }

  throw new Error("invalid account type");
};

/**
 * Return base58 encoded private key
 * @param keyPair Key pair
 * @returns Base58 encoded private key
 */
export const getB58SecKey = (keyPair: IKeyPair): string => {
  return bs58.encode(keyPair.seckey);
};

/**
 * Return base58 encoded public key
 * @param keyPair Key pair
 * @returns Base58 encoded public key
 */
export const getB58PubKey = (keyPair: IKeyPair): string => {
  return bs58.encode(keyPair.pubkey);
};

/**
 * Create key pair from base58 encoded private key
 * @param b58SecKey Base58 encoded private key
 * @param algType Algorithm type
 * @returns Key pair
 */
export const keyPairFromB58SecKey = (
  b58SecKey: string,
  algType: Algorithm = Algorithm.Ed25519
): IKeyPair => {
  return createKeyPair(b58SecKey, algType)
};

/**
 * Create public key only key pair from base58 encoded public key
 * @param b58PubKey Base58 encoded public key
 * @param algType Algorithm type
 * @returns Key pair containing only public key
 */
export const publicKeyPairFromB58 = (
  b58PubKey: string,
  algType: Algorithm = Algorithm.Ed25519
): Omit<IKeyPair, "seckey"> => {
  const pubkey = Buffer.from(bs58.decode(b58PubKey));
  const id = getID(pubkey);

  return {
    t: algType,
    pubkey,
    id,
  };
};
