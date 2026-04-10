import { createKeyPair } from "../utils/key_pair";
import { type Transaction, addSign, addPublishSign } from "../utils/structs";
import { createSignature, signatureToJSON } from "../utils/signature";
import type { IKeyPair } from "../utils/key_pair";
import type { ISignatureJSON } from "../utils/signature";
import { Algorithm } from "../utils";
import { createCodec } from "../utils/codec";

/**
 * Account interface definition
 */
export interface LocalAccount {
  id: string;
  keyPairs: Record<string, IKeyPair>;
  keyPermissions: Record<string, string>;

  // 将函数作为对象的方法
  signTx: (tx: Transaction, permission: string) => Transaction;
  signPublishTx: (tx: Transaction) => Transaction;
  signMessage: (message: string, permission: string) => ISignatureJSON;
}

/**
 * Create a new account
 * @param id Account ID
 * @returns Account object
 */
export const accountFromPrivateKey = (
  id: string,
  privateKey?: string,
  algType: Algorithm = Algorithm.Ed25519
): LocalAccount => {
  let account: LocalAccount = {
    id,
    keyPairs: {},
    keyPermissions: {},
    signMessage: function (
      message: string,
      permission: string = "active"
    ): ISignatureJSON {
      const keyPair = this.keyPairs[permission];
      if (!keyPair) {
        throw new Error(`Key pair for permission "${permission}" not found`);
      }
      const codec = createCodec();
      codec.pushString(message);
      const waitSignMessageBinary = codec.buffer;
      const signature = createSignature(waitSignMessageBinary, keyPair);
      return signatureToJSON(signature);
    },

    signTx: function (tx: Transaction, permission: string): Transaction {
      const keyPair = this.keyPairs[permission];
      if (!keyPair) {
        throw new Error(`Key pair for permission "${permission}" not found`);
      }

      return addSign(tx, keyPair);
    },

    signPublishTx: function (tx: Transaction): Transaction {
      const keyPair = this.keyPairs["active"];
      if (!keyPair) {
        throw new Error('Key pair for "active" permission not found');
      }
      return addPublishSign(tx, this.id, keyPair);
    },
  };
  if (privateKey) {
    const keyPair = createKeyPair(privateKey, algType);
    account = addKeyPair(account, keyPair, "active");
    account = addKeyPair(account, keyPair, "owner");
  }
  return account;
};

/**
 * Add key pair to account
 * @param account Account object
 * @param keyPair Key pair
 * @param permission Permission type, if empty use existing permission
 * @returns Updated account object
 */
export const addKeyPair = (
  account: LocalAccount,
  keyPair: IKeyPair,
  permission: string = ""
): LocalAccount => {
  // Copy account to maintain immutability
  const newAccount = {
    ...account,
  };

  if (permission === "") {
    permission = newAccount.keyPermissions[keyPair.id];
    if (!permission) {
      throw new Error("key pair not exist");
    }
  }

  // Create new references to maintain immutability
  newAccount.keyPairs = { ...newAccount.keyPairs, [permission]: keyPair };
  newAccount.keyPermissions = {
    ...newAccount.keyPermissions,
    [keyPair.id]: permission,
  };

  return newAccount;
};

/**
 * Get account ID
 * @param account Account object
 * @returns Account ID
 */
export const getAccountId = (account: LocalAccount): string => {
  return account.id;
};

/**
 * Get account key pair
 * @param account Account object
 * @param permission Permission type
 * @returns Key pair
 */
export const getKeyPair = (
  account: LocalAccount,
  permission: string
): IKeyPair | undefined => {
  return account.keyPairs[permission];
};

/**
 * Import account from JSON
 * @param json Account JSON string
 * @returns Account object
 */
export const importAccount = (json: string): LocalAccount => {
  const obj = JSON.parse(json);
  // Create a basic account
  const account = accountFromPrivateKey(obj.id || "");

  // Load other properties
  if (obj.keyPairs) {
    account.keyPairs = obj.keyPairs;
  }

  if (obj.keyPermissions) {
    account.keyPermissions = obj.keyPermissions;
  }

  return account;
};
