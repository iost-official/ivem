export const Algorithm = {
  Secp256k1: 1,
  Ed25519: 2,
} as const;

export type Algorithm = (typeof Algorithm)[keyof typeof Algorithm];

export const algorithmFromString = (algorithm: string): Algorithm => {
  if (algorithm === "SECP256K1") {
    return Algorithm.Secp256k1;
  } else if (algorithm === "ED25519") {
    return Algorithm.Ed25519;
  }
  throw new Error(`Unknown algorithm: ${algorithm}`);
};

export const algorithmToString = (algorithm: Algorithm): string => {
  if (algorithm === Algorithm.Secp256k1) {
    return "SECP256K1";
  } else if (algorithm === Algorithm.Ed25519) {
    return "ED25519";
  }
  throw new Error(`Unknown algorithm: ${algorithm}`);
};
