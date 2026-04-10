import { http } from "../transport/http";
import { custom } from "./custom";
import type { LocalAccount } from "../accounts";
import { createFetcher } from "../utils";
import type { RequestFn, WalletProviderRequestFn } from "../types";
import type { Transaction } from "../utils/structs";
import type {
  AccountCreationParameters,
  ReadContractParameters,
  TransactionParameters,
  TransferParameters,
} from "../types";
import { TxBuilder } from "../wallet/txBuilder";
import { Signer } from "../wallet/signer";
import { Broadcaster } from "../wallet/broadcaster";

type Transport = ReturnType<typeof http> | ReturnType<typeof custom>;

interface CreateWalletClientConfig {
  account?: LocalAccount;
  chain: {
    id: string;
    name: string;
    rpcUrls: string[];
  };
  transport: Transport;
}

export function createWalletClient(config: CreateWalletClientConfig) {
  const { chain, transport, account } = config;

  if (account && transport.type !== "http") {
    throw new Error("local account requires http transport");
  }

  const chainRpc: RequestFn =
    transport.type === "http"
      ? transport.request ??
        createFetcher({ host: transport.__url ?? chain.rpcUrls[0] })
      : async () => {
          throw new Error(
            "custom transport does not provide chain RPC; use http transport for local account operations"
          );
        };

  const walletRpc: WalletProviderRequestFn | undefined =
    transport.type === "custom" ? transport.request : undefined;

  let signer: Signer;
  const txBuilder = new TxBuilder(() => signer.getServerTimeDiff());

  signer = new Signer({
    account,
    walletRpc,
    chainRpc,
    txBuilder,
  });

  const broadcaster = new Broadcaster({
    account,
    walletRpc,
    chainRpc,
    signer,
    txBuilder,
  });

  const prepareAccountCreation = (params: AccountCreationParameters) =>
    txBuilder.prepareAccountCreation(params);

  const prepareTransactionRequest = (params: TransactionParameters) =>
    txBuilder.prepareTransactionRequest(params);

  const signTransaction = (
    transaction: Transaction,
    permission: string = "active"
  ) =>
    signer.signTransaction(transaction, permission);

  const sendRawTransaction = (transaction: Transaction) =>
    broadcaster.sendRawTransaction(transaction);

  const callContract = (
    params: TransactionParameters | ReadContractParameters
  ) => broadcaster.callContract(params);

  return {
    chain,
    transport,
    getAccountId: async () => signer.getAccountId(),
    signMessage: async (message: string, permission: string = "active") =>
      signer.signMessage(message, permission),
    prepareAccountCreation,
    prepareTransactionRequest,
    signTransaction,
    sendRawTransaction,
    callContract,
    transfer: async (params: TransferParameters) => broadcaster.transfer(params),
    readContract: async (params: ReadContractParameters) => {
      console.warn(
        "walletClient.readContract currently sends an on-chain tx on IOST; use walletClient.callContract/writeContract instead."
      );
      return callContract(params);
    },
    writeContract: async (params: TransactionParameters) =>
      broadcaster.writeContract(params),
    refreshServerTimeDiff: async (options?: { force?: boolean }) =>
      signer.refreshServerTimeDiff(options),
  };
}
