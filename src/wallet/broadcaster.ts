import { sendTx } from "../actions/account/sendTx";
import type {
  ReadContractParameters,
  RequestFn,
  TransactionParameters,
  TransferParameters,
  WalletProviderRequestFn,
} from "../types";
import type { LocalAccount } from "../accounts";
import { type Transaction } from "../utils/structs";
import {
  createUnsupportedProviderMethodError,
  getProviderAccountId,
  normalizeTransactionResult,
} from "./provider";
import { Signer } from "./signer";
import { TxBuilder, normalizeCallContractParams } from "./txBuilder";

interface BroadcasterOptions {
  account?: LocalAccount;
  walletRpc?: WalletProviderRequestFn;
  chainRpc: RequestFn;
  signer: Signer;
  txBuilder: TxBuilder;
}

export class Broadcaster {
  private readonly options: BroadcasterOptions;

  constructor(options: BroadcasterOptions) {
    this.options = options;
  }

  private resolveLocalSignerPermission(tx: Transaction): {
    tx: Transaction;
    permission: string;
  } {
    if (!this.options.account) {
      throw new Error("local signer resolution requires account");
    }

    const accountId = this.options.account.id;

    if (tx.signers.length === 0) {
      return {
        tx,
        permission: "active",
      };
    }

    const matchingPermissions = tx.signers.flatMap((signer) => {
      const atIndex = signer.indexOf("@");
      if (atIndex <= 0) return [];

      const id = signer.slice(0, atIndex);
      const permission = signer.slice(atIndex + 1);
      if (id !== accountId || permission.length === 0) return [];
      return [permission];
    });

    if (matchingPermissions.length === 0) {
      throw new Error(`no signer permission found for account "${accountId}"`);
    }

    const uniquePermissions = [...new Set(matchingPermissions)];
    if (uniquePermissions.length > 1) {
      throw new Error(
        `multiple signer permissions found for account "${accountId}"`
      );
    }

    return {
      tx,
      permission: uniquePermissions[0]!,
    };
  }

  private getWalletRpc() {
    if (!this.options.walletRpc) {
      throw new Error("custom wallet provider is not available");
    }
    return this.options.walletRpc;
  }

  async sendRawTransaction(tx: Transaction): Promise<{ hash: string }> {
    this.options.signer.assertAuthorized();

    if (this.options.account) {
      try {
        return await sendTx(this.options.chainRpc, tx);
      } catch (error: any) {
        if (
          error?.message?.includes("TimeError") ||
          error?.message?.includes("tx.time is expired") ||
          error?.message?.includes("time is expired")
        ) {
          const resignedTx = await this.options.signer.resignForTimeError(tx);
          return await sendTx(this.options.chainRpc, resignedTx);
        }
        throw error;
      }
    }

    throw createUnsupportedProviderMethodError("sendRawTransaction");
  }

  async callContract(
    params: TransactionParameters | ReadContractParameters
  ): Promise<{ hash: string }> {
    const normalizedParams = normalizeCallContractParams(params);
    this.options.signer.assertAuthorized();

    if (this.options.account) {
      const preparedTx =
        this.options.txBuilder.prepareTransactionRequest(normalizedParams);
      const { tx, permission } = this.resolveLocalSignerPermission(preparedTx);
      const signedTx = await this.options.signer.signTransaction(
        tx,
        permission
      );
      return this.sendRawTransaction(signedTx);
    }

    const tx =
      this.options.txBuilder.prepareTransactionRequest(normalizedParams);
    const result = await this.getWalletRpc()({
      method: "callContract",
      params: tx,
    });
    return normalizeTransactionResult(result);
  }

  async writeContract(
    params: TransactionParameters
  ): Promise<{ hash: string }> {
    const normalizedParams = normalizeCallContractParams(params);
    this.options.signer.assertAuthorized();

    if (this.options.account) {
      const preparedTx =
        this.options.txBuilder.prepareTransactionRequest(normalizedParams);
      const { tx, permission } = this.resolveLocalSignerPermission(preparedTx);
      const signedTx = await this.options.signer.signTransaction(
        tx,
        permission
      );
      return this.sendRawTransaction(signedTx);
    }

    const tx =
      this.options.txBuilder.prepareTransactionRequest(normalizedParams);
    const result = await this.getWalletRpc()({
      method: "callContract",
      params: tx,
    });
    return normalizeTransactionResult(result);
  }

  async transfer(params: TransferParameters): Promise<{ hash: string }> {
    this.options.signer.assertAuthorized();

    if (this.options.account) {
      const {
        token,
        from = this.options.account.id,
        to,
        amount,
        memo = "",
        gasRatio,
        gasLimit,
        approves,
      } = params;

      const tx = this.options.txBuilder.prepareTransactionRequest({
        contract: "token.iost",
        action: "transfer",
        args: [token, from, to, amount, memo],
        gasRatio,
        gasLimit,
        approves,
      });

      const signedTx = await this.options.signer.signTransaction(tx);
      return this.sendRawTransaction(signedTx);
    }

    const walletRpc = this.getWalletRpc();
    const from = params.from ?? (await getProviderAccountId(walletRpc));
    // This requires iWallet Pro to support token, gasRatio, gasLimit, and
    // other transfer parameters in sendTransaction params.
    const result = await walletRpc({
      method: "sendTransaction",
      params: {
        ...params,
        from,
        memo: params.memo ?? "",
      },
    });
    return normalizeTransactionResult(result);
  }
}
