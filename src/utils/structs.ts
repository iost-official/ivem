import { Buffer } from "buffer";
import { sha3_256 } from "js-sha3";
import { createCodec } from "./codec";
import { createSignature, signatureToBytes } from "./signature";
import type { IKeyPair } from "./key_pair";
import type { ISignature } from "./signature";

export interface Action {
  contract: string;
  actionName: string;
  data: string;
}

export interface AmountLimit {
  token: string;
  value: string;
}

export interface Transaction {
  time: number;
  expiration: number;
  gasRatio: number;
  gasLimit: number;
  delay: number;
  chain_id: number;
  actions: Action[];
  signers: string[];
  signatures: ISignature[];
  publisher: string;
  publisher_sigs: ISignature[];
  amount_limit: AmountLimit[];
  reserved?: any;
}

/**
 * Create a new transaction object
 * @param gasRatio Gas price ratio
 * @param gasLimit Gas limit
 * @returns New transaction object
 */
export const createTx = (
  gasRatio: number,
  gasLimit: number,
  chainID: number = 1024
): Transaction => {
  return {
    gasRatio,
    gasLimit: parseInt(String(gasLimit)),
    actions: [],
    signers: [],
    signatures: [],
    publisher: "",
    publisher_sigs: [],
    amount_limit: [],
    chain_id: chainID,
    delay: 0,
    time: 0,
    expiration: 0,
    reserved: null,
  };
};

/**
 * Set transaction chain ID
 * @param tx Transaction object
 * @param id Chain ID
 * @returns Updated transaction object
 */
export const setChainID = (tx: Transaction, id: number): Transaction => {
  return {
    ...tx,
    chain_id: id,
  };
};

/**
 * Add signer
 * @param tx Transaction object
 * @param name Signer name
 * @param permission Permission
 * @returns Updated transaction object
 */
export const addSigner = (
  tx: Transaction,
  name: string,
  permission: string
): Transaction => {
  return {
    ...tx,
    signers: [...tx.signers, `${name}@${permission}`],
  };
};

/**
 * Add token approval
 * @param tx Transaction object
 * @param token Token name
 * @param amount Amount
 * @returns Updated transaction object
 */
export const addApprove = (
  tx: Transaction,
  token: string,
  amount: number | string
): Transaction => {
  // Check parameter validity
  if (typeof amount === "string") {
    // If it is a string, try to convert to number
    if (isNaN(Number(amount))) {
      throw new Error("amount must be numeric");
    }
    amount = Number(amount);
  }

  if (token === "*") {
    throw new Error("approve should not contain * token");
  }

  if (typeof amount !== "number") {
    throw new Error("approve amount should be number");
  }

  // Format amount to ensure correct precision
  const m = amount.toExponential().match(/\d(?:\.(\d*))?e([+-]\d+)/);
  if (!m) {
    throw new Error("Invalid number format");
  }

  const fixedAmount = amount.toFixed(
    Math.max(0, (m[1] || "").length - Number(m[2]))
  );

  return {
    ...tx,
    amount_limit: [
      ...tx.amount_limit,
      {
        token,
        value: fixedAmount,
      },
    ],
  };
};

/**
 * Get approval list
 * @param tx Transaction object
 * @returns Approval list with token name as key and amount as value
 */
export const getApproveList = (tx: Transaction): Record<string, string> => {
  const approveList: Record<string, string> = {};
  tx.amount_limit.forEach((element) => {
    approveList[element.token] = element.value;
  });
  return approveList;
};

/**
 * Add action
 * @param tx Transaction object
 * @param contract Contract name
 * @param abi Action name
 * @param args Arguments
 * @returns Updated transaction object
 */
export const addAction = (
  tx: Transaction,
  contract: string,
  abi: string,
  args: string
): Transaction => {
  return {
    ...tx,
    actions: [
      ...tx.actions,
      {
        contract,
        actionName: abi,
        data: args,
      },
    ],
  };
};

/**
 * Set transaction time
 * @param tx Transaction object
 * @param expirationInSecond Expiration time (seconds)
 * @param delay Delay time
 * @param serverTimeDiff Server time difference
 * @returns Updated transaction object
 */
export const setTime = (
  tx: Transaction,
  expirationInSecond: number,
  delay: number,
  serverTimeDiff: number = 0
): Transaction => {
  const time = Date.now() * 1e6 + serverTimeDiff;
  const expiration = time + expirationInSecond * 1e9;

  return {
    ...tx,
    time,
    expiration,
    delay,
  };
};

/**
 * Set Gas parameters
 * @param tx Transaction object
 * @param gasRatio Gas price ratio
 * @param gasLimit Gas limit
 * @returns Updated transaction object
 */
export const setGas = (
  tx: Transaction,
  gasRatio: number,
  gasLimit: number
): Transaction => {
  if (typeof gasLimit !== "number" || gasLimit > 4000000 || gasLimit < 6000) {
    throw new Error("gas limit should be in [6000, 4000000]");
  }

  if (typeof gasRatio !== "number" || gasRatio < 1 || gasRatio > 100) {
    throw new Error("gas ratio should be in [1, 100]");
  }

  return {
    ...tx,
    gasLimit,
    gasRatio,
  };
};

/**
 * Calculate transaction base hash
 * @param tx Transaction object
 * @returns Hash value Buffer
 */
export const calculateBaseHash = (tx: Transaction): Buffer => {
  return Buffer.from(sha3_256.arrayBuffer(transactionToBytes(tx, 0)));
};

/**
 * Add signature
 * @param tx Transaction object
 * @param keyPair Key pair
 * @returns Updated transaction object
 */
export const addSign = (tx: Transaction, keyPair: IKeyPair): Transaction => {
  const baseHash = calculateBaseHash(tx);
  const sig = createSignature(baseHash, keyPair);

  return {
    ...tx,
    signatures: [...tx.signatures, sig],
  };
};

/**
 * Calculate publish hash
 * @param tx Transaction object
 * @returns Hash value Buffer
 */
export const calculatePublishHash = (tx: Transaction): Buffer => {
  return Buffer.from(sha3_256.arrayBuffer(transactionToBytes(tx, 1)));
};

/**
 * Add publisher signature
 * @param tx Transaction object
 * @param publisher Publisher
 * @param keyPair Key pair
 * @returns Updated transaction object
 */
export const addPublishSign = (
  tx: Transaction,
  publisher: string,
  keyPair: IKeyPair
): Transaction => {
  const updatedTx = {
    ...tx,
    publisher,
  };

  const publishHash = calculatePublishHash(updatedTx);
  const sig = createSignature(publishHash, keyPair);
  return {
    ...updatedTx,
    publisher_sigs: [...updatedTx.publisher_sigs, sig],
  };
};

/**
 * Convert transaction to byte array
 * @param tx Transaction object
 * @param n Serialization level: 0 - basic fields; 1 - includes signatures; 2 - includes publisher signatures
 * @returns Byte array
 */
export const transactionToBytes = (tx: Transaction, n: number = 2): Buffer => {
  const codec = createCodec();

  // Basic fields
  codec.pushInt64(tx.time);
  codec.pushInt64(tx.expiration);
  codec.pushInt64(parseInt(String(tx.gasRatio * 100)));
  codec.pushInt64(tx.gasLimit * 100);
  codec.pushInt64(tx.delay);
  codec.pushInt(tx.chain_id);

  // reserved field
  if (!tx.reserved) {
    codec.pushInt(0);
  }

  // signers
  codec.pushInt(tx.signers.length);
  for (let i = 0; i < tx.signers.length; i++) {
    codec.pushString(tx.signers[i]);
  }

  // actions
  codec.pushInt(tx.actions.length);
  for (let i = 0; i < tx.actions.length; i++) {
    const actionCodec = createCodec();
    actionCodec.pushString(tx.actions[i].contract);
    actionCodec.pushString(tx.actions[i].actionName);
    actionCodec.pushString(tx.actions[i].data);
    codec.pushBytes(actionCodec.buffer);
  }

  // amount_limit
  codec.pushInt(tx.amount_limit.length);
  for (let i = 0; i < tx.amount_limit.length; i++) {
    const limitCodec = createCodec();
    limitCodec.pushString(tx.amount_limit[i].token);
    limitCodec.pushString(tx.amount_limit[i].value);
    codec.pushBytes(limitCodec.buffer);
  }

  // Add signatures if needed
  if (n > 0) {
    codec.pushInt(tx.signatures.length);
    for (let i = 0; i < tx.signatures.length; i++) {
      codec.pushBytes(signatureToBytes(tx.signatures[i]));
    }
  }

  // Add publisher signatures if needed
  if (n > 1) {
    // codec.pushString(tx.publisher)
    // codec.pushInt(tx.publisher_sigs.length)
    // for (let i = 0; i < tx.publisher_sigs.length; i++) {
    //   codec.pushBytes(signatureToBytes(signatureFromJSON(tx.publisher_sigs[i])))
    // }
  }

  return codec.buffer;
};
