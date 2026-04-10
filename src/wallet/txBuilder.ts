import bs58 from "bs58";
import {
  addAction,
  addApprove,
  addSigner,
  createTx,
  setChainID,
  setTime,
} from "../utils/structs";
import type { Transaction } from "../utils/structs";
import type {
  AccountCreationParameters,
  ReadContractParameters,
  TransactionParameters,
} from "../types";

const deriveExpirationSeconds = (tx: Transaction, fallback = 90): number => {
  if (!tx.time || !tx.expiration) return fallback;

  const sec = (tx.expiration - tx.time) / 1e9;
  if (!Number.isFinite(sec) || sec <= 0) return fallback;
  return sec;
};

export const normalizeCallContractParams = (
  params: TransactionParameters | ReadContractParameters
): TransactionParameters => {
  const txParams = params as TransactionParameters;

  return {
    contract: params.contract,
    action: params.action,
    args: params.args,
    ...(Array.isArray(txParams.approves)
      ? { approves: txParams.approves }
      : {}),
    ...(Array.isArray(txParams.signers) ? { signers: txParams.signers } : {}),
    ...(txParams.account ? { account: txParams.account } : {}),
    ...(txParams.network ? { network: txParams.network } : {}),
    ...(txParams.chain_id ? { chain_id: txParams.chain_id } : {}),
    ...("gasRatio" in txParams ? { gasRatio: txParams.gasRatio } : {}),
    ...("gasLimit" in txParams ? { gasLimit: txParams.gasLimit } : {}),
    ...("expiration" in txParams ? { expiration: txParams.expiration } : {}),
    ...("delay" in txParams ? { delay: txParams.delay } : {}),
    ...("time" in txParams ? { time: txParams.time } : {}),
    ...("chainID" in txParams ? { chainID: txParams.chainID } : {}),
  };
};

export class TxBuilder {
  private readonly getServerTimeDiff: () => number;

  constructor(getServerTimeDiff: () => number) {
    this.getServerTimeDiff = getServerTimeDiff;
  }

  private checkPublicKey(key: string): boolean {
    try {
      const b = bs58.decode(key);
      return b.length === 32;
    } catch {
      return false;
    }
  }

  prepareAccountCreation(params: AccountCreationParameters): Transaction {
    const {
      name,
      creator,
      ownerKey,
      activeKey,
      initialRAM = 0,
      initialGasPledge = 0,
      gasRatio = 1,
      gasLimit = 2000000,
      expiration = 90,
      delay = 0,
      chainID,
    } = params;

    if (!this.checkPublicKey(ownerKey) || !this.checkPublicKey(activeKey)) {
      throw new Error("invalid public key");
    }

    let tx = createTx(gasRatio, gasLimit);

    if (chainID) {
      tx = setChainID(tx, chainID);
    }

    tx = addAction(
      tx,
      "auth.iost",
      "signUp",
      JSON.stringify([name, ownerKey, activeKey])
    );

    if (initialRAM > 10) {
      tx = addAction(
        tx,
        "ram.iost",
        "buy",
        JSON.stringify([creator, name, initialRAM])
      );
    }

    if (initialGasPledge > 0) {
      tx = addAction(
        tx,
        "gas.iost",
        "pledge",
        JSON.stringify([creator, name, initialGasPledge.toString()])
      );
    }

    tx = setTime(
      tx,
      Number(expiration),
      Number(delay),
      this.getServerTimeDiff()
    );

    return tx;
  }

  prepareTransactionRequest(params: TransactionParameters): Transaction {
    const {
      contract,
      action,
      args,
      approves = [],
      gasRatio = 1,
      gasLimit = 2000000,
      expiration = 90,
      delay = 0,
      chainID = 1024,
      signers = [],
    } = params;

    let tx = createTx(gasRatio, gasLimit, chainID);

    tx = addAction(tx, contract, action, JSON.stringify(args));

    for (const approve of approves) {
      tx = addApprove(tx, approve.token, approve.amount);
    }

    for (const signer of signers) {
      if (signer && typeof signer === "string") {
        const atIndex = signer.indexOf("@");
        if (atIndex <= 0) {
          throw new Error(
            "contract signers must be objects with id and permission"
          );
        }

        const [id, permission] = signer.split("@");
        tx = addSigner(tx, id.trim(), permission.trim());
        continue;
      }

      if (
        signer &&
        typeof signer === "object" &&
        typeof signer.id === "string" &&
        signer.id.trim().length > 0
      ) {
        if (
          typeof signer.permission !== "string" ||
          signer.permission.trim().length === 0
        ) {
          throw new Error("contract signers must provide permission");
        }

        tx = addSigner(tx, signer.id.trim(), signer.permission.trim());
        continue;
      }

      throw new Error(
        "contract signers must be objects with id and permission"
      );
    }

    tx = setTime(
      tx,
      Number(expiration),
      Number(delay),
      this.getServerTimeDiff()
    );

    return tx;
  }

  resetTransactionTime(tx: Transaction): Transaction {
    const expirationInSecond = deriveExpirationSeconds(tx);
    return setTime(tx, expirationInSecond, tx.delay, this.getServerTimeDiff());
  }
}
