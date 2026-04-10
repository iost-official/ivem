import { http } from "../transport/http";
import { createFetcher } from "../utils/fetcher";
import type { RequestFn } from "../types";
import {
  getChainInfo,
  getNodeInfo,
  getBlockByHash,
  getBlockByNum,
  getBalance,
  getToken721Balance,
  getToken721Metadata,
  getToken721Owner,
  getContract,
  getContractStorage,
  getContractStorageFields,
  getAccount,
  getTxByHash,
  getTxReceiptByHash,
  getTxReceiptByTxHash,
  getRAMInfo,
} from "../actions";
import type { GetAccountParameters } from "../actions/account/getAccount";
import type { GetBalanceParameters } from "../actions/account/getBalance";
import type { GetBlockByHashParameters } from "../actions/chain/getBlockByHash";
import type { GetBlockByNumParameters } from "../actions/chain/getBlockByNum";
import type { GetToken721BalanceParameters } from "../actions/chain/getToken721Balance";
import type { GetToken721MetadataParameters } from "../actions/chain/getToken721Metadata";
import type { GetToken721OwnerParameters } from "../actions/chain/getToken721Owner";
import type { GetContractParameters } from "../actions/chain/getContract";
import type { GetContractStorageParameters } from "../actions/chain/getContractStorage";
import type { GetContractStorageFieldsParameters } from "../actions/chain/getContractStorageFields";
import type { GetTxByHashParameters } from "../actions/chain/getTxByHash";
import type { GetTxReceiptByHashParameters } from "../actions/chain/getTxReceiptByHash";
import type { GetTxReceiptByTxHashParameters } from "../actions/chain/getTxReceiptByTxHash";

type Transport = ReturnType<typeof http>;

interface CreatePublicClientConfig {
  chain: {
    id: string;
    name: string;
    rpcUrls: string[];
  };
  transport: Transport;
}

const DEFAULT_RECEIPT_TIMEOUT = 90_000;
const DEFAULT_RECEIPT_RETRY_DELAY = 1_000;
const DEFAULT_RECEIPT_STEADY_RETRY_COUNT = 10;

function getReceiptRetryDelay(
  attempt: number,
  retryDelay: number,
  steadyRetryCount: number
) {
  if (attempt <= steadyRetryCount) {
    return retryDelay;
  }

  return retryDelay * 2 ** (attempt - steadyRetryCount);
}

function getDefaultReceiptRetryCount(timeout: number, retryDelay: number) {
  let totalDelay = 0;
  let attempts = 0;

  while (true) {
    const nextDelay = getReceiptRetryDelay(
      attempts + 1,
      retryDelay,
      DEFAULT_RECEIPT_STEADY_RETRY_COUNT
    );

    if (totalDelay + nextDelay >= timeout) {
      return attempts;
    }

    totalDelay += nextDelay;
    attempts++;
  }
}

interface WaitForTransactionParameters {
  hash: string;
  retryCount?: number;
  retryDelay?: number;
  timeout?: number;
  stage?: "executed" | "irreversible";
}

function rejectForWaitFailure(reject: (reason?: unknown) => void, retryCount: number) {
  reject(
    new Error(
      `Failed to get transaction receipt, reached maximum retry count: ${retryCount}`
    )
  );
}

function createWaitForTransactionPoller<T>({
  pollFn,
  isPending,
  isSuccess,
  isFailure,
  timeout,
  retryCount,
  retryDelay,
}: {
  pollFn: () => Promise<T>;
  isPending: (result: T) => boolean;
  isSuccess: (result: T) => boolean;
  isFailure: (result: T) => boolean;
  timeout: number;
  retryCount: number;
  retryDelay: number;
}) {
  return new Promise<T>((resolve, reject) => {
    const startTime = Date.now();
    let attempts = 0;

    const poll = async () => {
      try {
        const result = await pollFn();

        if (!isPending(result)) {
          if (isSuccess(result)) {
            resolve(result);
            return;
          }

          if (isFailure(result)) {
            reject(result);
            return;
          }
        }

        if (Date.now() - startTime > timeout) {
          reject(
            new Error(
              `Transaction receipt timeout, waited ${timeout} milliseconds`
            )
          );
          return;
        }

        if (attempts >= retryCount) {
          rejectForWaitFailure(reject, retryCount);
          return;
        }

        attempts++;

        const nextDelay = getReceiptRetryDelay(
          attempts,
          retryDelay,
          DEFAULT_RECEIPT_STEADY_RETRY_COUNT
        );
        setTimeout(poll, nextDelay);
      } catch (_error) {
        if (attempts >= retryCount) {
          rejectForWaitFailure(reject, retryCount);
          return;
        }

        attempts++;

        const nextDelay = getReceiptRetryDelay(
          attempts,
          retryDelay,
          DEFAULT_RECEIPT_STEADY_RETRY_COUNT
        );
        setTimeout(poll, nextDelay);
      }
    };

    poll();
  });
}

export function createPublicClient(config: CreatePublicClientConfig) {
  const { chain, transport } = config;

  const rpc: RequestFn =
    transport.request ??
    (transport.type === "http"
      ? createFetcher({ host: transport.__url ?? chain.rpcUrls[0] })
      : (() => {
          throw new Error("custom transport must provide request function");
        })());

  return {
    chain,
    transport,
    getAccount: (params: GetAccountParameters) => getAccount(rpc, params),
    getChainInfo: () => getChainInfo(rpc),
    getRAMInfo: () => getRAMInfo(rpc),
    getBlockByHash: (params: GetBlockByHashParameters) =>
      getBlockByHash(rpc, params),
    getBlockByNum: (params: GetBlockByNumParameters) =>
      getBlockByNum(rpc, params),
    getBalance: (params: GetBalanceParameters) => getBalance(rpc, params),
    getToken721Balance: (params: GetToken721BalanceParameters) =>
      getToken721Balance(rpc, params),
    getToken721Metadata: (params: GetToken721MetadataParameters) =>
      getToken721Metadata(rpc, params),
    getToken721Owner: (params: GetToken721OwnerParameters) =>
      getToken721Owner(rpc, params),
    getContract: (params: GetContractParameters) => getContract(rpc, params),
    getContractStorage: (params: GetContractStorageParameters) =>
      getContractStorage(rpc, params),
    getContractStorageFields: (params: GetContractStorageFieldsParameters) =>
      getContractStorageFields(rpc, params),
    getNodeInfo: () => getNodeInfo(rpc),
    getTxByHash: (params: GetTxByHashParameters) => getTxByHash(rpc, params),
    getTxReceiptByHash: (params: GetTxReceiptByHashParameters) =>
      getTxReceiptByHash(rpc, params),
    getTxReceiptByTxHash: (params: GetTxReceiptByTxHashParameters) =>
      getTxReceiptByTxHash(rpc, params),
    waitForTransactionReceipt: async (params: WaitForTransactionParameters) => {
      let {
        hash,
        retryCount,
        retryDelay = DEFAULT_RECEIPT_RETRY_DELAY,
        timeout = DEFAULT_RECEIPT_TIMEOUT,
        stage = "executed",
      } = params;

      if (retryCount === undefined) {
        retryCount = getDefaultReceiptRetryCount(timeout, retryDelay);
      }

      return createWaitForTransactionPoller({
        pollFn:
          stage === "irreversible"
            ? () => getTxReceiptByTxHash(rpc, { hash })
            : async () => {
                const txInfo = await getTxByHash(rpc, { hash });
                return txInfo.transaction.tx_receipt;
              },
        isPending: (receipt) => !receipt || receipt.status_code === undefined,
        isSuccess: (receipt) => receipt.status_code === "SUCCESS",
        isFailure: (receipt) => receipt.status_code !== undefined,
        timeout,
        retryCount,
        retryDelay,
      });
    },
  };
}
