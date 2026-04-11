import "dotenv/config";

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required. Copy .env.example to .env.`);
  }
  return value;
}

export const testAccount = getRequiredEnv("IVEM_TEST_ACCOUNT");
export const testSecretKey = getRequiredEnv("IVEM_TEST_SECRET_KEY");
export const testEd25519Secret = getRequiredEnv("IVEM_TEST_ED25519_SECRET");
export const testSecp256k1Secret = getRequiredEnv(
  "IVEM_TEST_SECP256K1_SECRET"
);
