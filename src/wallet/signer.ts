import { getNodeInfo } from "../actions/chain/getNodeInfo";
import type { LocalAccount } from "../accounts";
import type { RequestFn, WalletProviderRequestFn } from "../types";
import type { Transaction } from "../utils/structs";
import {
  createUnsupportedProviderMethodError,
  getProviderAccountId,
} from "./provider";
import { TxBuilder } from "./txBuilder";

const SERVER_TIME_DIFF_TTL_MS = 60_000;
const SERVER_TIME_DIFF_MAX_RTT_NS = 30 * 1e9;

const getNowNs = () => Date.now() * 1e6;

interface SignerOptions {
  account?: LocalAccount;
  walletRpc?: WalletProviderRequestFn;
  chainRpc: RequestFn;
  txBuilder: TxBuilder;
}

export class Signer {
  private readonly options: SignerOptions;
  private serverTimeDiff = 0;
  private serverTimeDiffInitialized = false;
  private serverTimeDiffUpdatedAt = 0;
  private refreshInFlight: Promise<{ offset: number; refreshed: boolean }> | null =
    null;

  constructor(options: SignerOptions) {
    this.options = options;
  }

  getServerTimeDiff() {
    return this.serverTimeDiff;
  }

  assertAuthorized() {
    if (!this.options.account && !this.options.walletRpc) {
      throw new Error("must provide account or use custom type transport");
    }
  }

  private getWalletRpc() {
    if (!this.options.walletRpc) {
      throw new Error("custom wallet provider is not available");
    }
    return this.options.walletRpc;
  }

  async getAccountId() {
    this.assertAuthorized();
    if (this.options.account) {
      return this.options.account.id;
    }
    return getProviderAccountId(this.getWalletRpc());
  }

  async signMessage(message: string, permission: string = "active") {
    this.assertAuthorized();
    if (this.options.account) {
      return this.options.account.signMessage(message, permission);
    }
    return this.getWalletRpc()({
      method: "signMessage",
      params: { message, permission },
    });
  }

  async refreshServerTimeDiff(
    options: { force?: boolean } = {}
  ): Promise<{ offset: number; refreshed: boolean }> {
    const { force = false } = options;

    if (!this.options.account) {
      return { offset: this.serverTimeDiff, refreshed: false };
    }

    const ttlExpired =
      Date.now() - this.serverTimeDiffUpdatedAt > SERVER_TIME_DIFF_TTL_MS;
    const shouldRefresh =
      force || !this.serverTimeDiffInitialized || ttlExpired;

    if (!shouldRefresh) {
      return { offset: this.serverTimeDiff, refreshed: false };
    }

    if (this.refreshInFlight) return this.refreshInFlight;

    this.refreshInFlight = (async () => {
      try {
        const requestStartTime = getNowNs();
        const nodeInfo = await getNodeInfo(this.options.chainRpc);
        const requestEndTime = getNowNs();
        const rtt = requestEndTime - requestStartTime;

        if (rtt < SERVER_TIME_DIFF_MAX_RTT_NS) {
          const midpoint = Math.floor((requestStartTime + requestEndTime) / 2);
          this.serverTimeDiff =
            Number.parseInt(nodeInfo.server_time, 10) - midpoint;
          this.serverTimeDiffInitialized = true;
          this.serverTimeDiffUpdatedAt = Date.now();
          return { offset: this.serverTimeDiff, refreshed: true };
        }

        return { offset: this.serverTimeDiff, refreshed: false };
      } catch (error) {
        console.warn("Failed to refresh server time diff:", error);
        if (!this.serverTimeDiffInitialized) {
          this.serverTimeDiff = 0;
          this.serverTimeDiffUpdatedAt = Date.now();
        }
        return { offset: this.serverTimeDiff, refreshed: false };
      } finally {
        this.refreshInFlight = null;
      }
    })();

    return this.refreshInFlight;
  }

  async signTransaction(
    transaction: Transaction,
    permission: string = "active"
  ): Promise<Transaction> {
    this.assertAuthorized();

    if (this.options.account) {
      const { refreshed } = await this.refreshServerTimeDiff();
      if (refreshed || !transaction.time || !transaction.expiration) {
        transaction = this.options.txBuilder.resetTransactionTime(transaction);
      }
      let signedTx = transaction;
      if (permission && permission !== "active") {
        signedTx = this.options.account.signTx(signedTx, permission);
      }
      return this.options.account.signPublishTx(signedTx);
    }

    throw createUnsupportedProviderMethodError("signTransaction");
  }

  async resignForTimeError(transaction: Transaction): Promise<Transaction> {
    if (!this.options.account) {
      throw new Error("resignForTimeError requires local account");
    }

    await this.refreshServerTimeDiff({ force: true });
    const updatedTx = this.options.txBuilder.resetTransactionTime(transaction);
    return this.options.account.signPublishTx(updatedTx);
  }
}
