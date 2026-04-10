export type ChainRequestFn = (
  method: "GET" | "POST",
  path: string,
  data?: unknown
) => Promise<any>;

export type RequestFn = ChainRequestFn;

export type WalletProviderRequestFn = <TResult = unknown>(args: {
  method: string;
  params?: unknown;
}) => Promise<TResult>;

export interface WalletProvider {
  request: WalletProviderRequestFn;
}

/**
 * Node network information
 */
export interface NodeNetwork {
  /** Network ID */
  id: string;
  /** Total number of nodes */
  peer_count: number;
  /** Number of inbound nodes */
  peer_count_inbound: number;
  /** Number of outbound nodes */
  peer_count_outbound: number;
}

/**
 * Node information
 */
export interface NodeInfo {
  /** Build time */
  build_time: string;
  /** Git commit hash */
  git_hash: string;
  /** Node mode */
  mode: string;
  /** Network information */
  network: NodeNetwork;
  /** Code version */
  code_version: string;
  /** Server time */
  server_time: string;
  /** Transaction pool size */
  tx_pool_size: string;
}

export interface PledgedInfo {
  pledger: string;
  amount: number;
}

/**
 * Gas information
 */
export interface GasInfo {
  /** Current total */
  current_total: number;
  /** Transferable Gas */
  transferable_gas: number;
  /** Staked Gas */
  pledge_gas: number;
  /** Growth rate */
  increase_speed: number;
  /** Limit */
  limit: number;
  /** Staking information */
  pledged_info: PledgedInfo[];
}

export interface RamInfo {
  available_ram: string;
  buy_price: number;
  sell_price: number;
  total_ram: string;
  used_ram: string;
}

/**
 * Account RAM information
 */
export interface AccountRamInfo {
  /** Available RAM */
  available: string;
  /** Used RAM */
  used: string;
  /** Total RAM */
  total: string;
  /** RAM sell price */
  sell_price: number;
  /** RAM buy price */
  buy_price: number;
}

/**
 * Permission item
 */
export interface PermissionItem {
  /** ID (usually public key) */
  id: string;
  /** Whether it is a key pair */
  is_key_pair: boolean;
  /** Weight */
  weight: string;
  /** Permission name */
  permission: string;
}

/**
 * Permission definition
 */
export interface Permission {
  /** Permission name */
  name: string;
  /** Permission group name list */
  group_names: string[];
  /** Permission item list */
  items: PermissionItem[];
  /** Threshold */
  threshold: string;
}

/**
 * Account information
 */
export interface Account {
  /** Account name */
  name: string;
  /** Balance (number) */
  balance: number;
  /** Balance (string) */
  balance_string: string;
  /** Gas information */
  gas_info: GasInfo;
  /** RAM information */
  ram_info: AccountRamInfo;
  /** Permission information */
  permissions: {
    active: Permission;
    owner: Permission;
    [key: string]: Permission;
  };
  /** Permission groups */
  groups: Record<string, any>;
  /** Frozen balances */
  frozen_balances: any[];
  /** Voting information */
  vote_infos: any[];
}

/**
 * Chain information
 */
export interface ChainInfo {
  /** Network name */
  net_name: string;
  /** Protocol version */
  protocol_version: string;
  /** Chain ID */
  chain_id: number;
  /** Current block height */
  head_block: string;
  /** Current block hash */
  head_block_hash: string;
  /** Irreversible block height */
  lib_block: string;
  /** Irreversible block hash */
  lib_block_hash: string;
  /** Witness list */
  witness_list: string[];
  /** Irreversible block witness list */
  lib_witness_list: string[];
  /** Pending witness list */
  pending_witness_list: string[];
  /** Current block time */
  head_block_time: string;
  /** Irreversible block time */
  lib_block_time: string;
}

/**
 * Gas rate information
 */
export interface GasRatioInfo {
  /** Lowest Gas rate */
  lowest_gas_ratio: number;
  /** Median Gas rate */
  median_gas_ratio: number;
}

/**
 * Transaction status
 */
export type TransactionStatus = "PENDING" | "PACKED" | "IRREVERSIBLE";

/**
 * Transaction receipt
 */
export interface TxReceipt {
  /** Transaction hash */
  tx_hash: string;
  /** Gas usage */
  gas_usage: number;
  /** RAM usage */
  ram_usage: Record<string, any>;
  /** Status code
   * SUCCESS;
   * GAS_RUN_OUT - insufficient GAS;
   * BALANCE_NOT_ENOUGH - insufficient balance;
   * WRONG_PARAMETER;
   * RUNTIME_ERROR - a run-time error;
   * TIMEOUT;
   * WRONG_TX_FORMAT;
   * DUPLICCATE_SET_CODE - set code is duplicated unexpectedly;
   * UNKNOWN_ERROR
   */
  status_code: string;
  /** Message */
  message: string;
  /** Return values */
  returns: string[];
  /** Receipt list */
  receipts: Array<{
    /** Function name */
    func_name: string;
    /** Content */
    content: string;
  }>;
}

export interface SendTxResponse {
  hash: string;
  pre_tx_receipt?: TxReceipt;
}

/**
 * Specific transaction information
 */
export interface TransactionDetail {
  /** Transaction hash */
  hash: string;
  /** Transaction time */
  time: string;
  /** Expiration time */
  expiration: string;
  /** Gas ratio */
  gas_ratio: number;
  /** Gas limit */
  gas_limit: number;
  /** Delay time */
  delay: string;
  /** Chain ID */
  chain_id: number;
  /** Action list */
  actions: Array<{
    /** Contract name */
    contract: string;
    /** Method name */
    action_name: string;
    /** Data */
    data: string;
  }>;
  /** Signer list */
  signers: string[];
  /** Publisher */
  publisher: string;
  /** Referred transaction */
  referred_tx: string;
  /** Limit list */
  amount_limit: Array<{
    /** Token */
    token?: string;
    /** Value */
    value?: string;
  }>;
  /** Transaction receipt */
  tx_receipt: TxReceipt;
}

/**
 * Transaction information query result
 */
export interface TransactionInfo {
  /** Transaction status */
  status: TransactionStatus;
  /** Transaction details */
  transaction: TransactionDetail;
  /** Block number */
  block_number: string;
}

/**
 * Contract ABI definition
 */
export interface ContractABI {
  /** Method name */
  name: string;
  /** Parameter list */
  args: string[];
  /** Call limit */
  amount_limit: Array<{
    /** Token */
    token?: string;
    /** Value */
    value?: string;
  }>;
}

/**
 * Contract information
 */
export interface ContractInfo {
  /** Contract ID */
  id: string;
  /** Contract code */
  code: string;
  /** Contract language */
  language: string;
  /** Contract version */
  version: string;
  /** Original code */
  orig_code: string;
  /** Contract ABI list */
  abis: ContractABI[];
}

/**
 * Contract storage query result
 */
export interface ContractStorageResponse {
  /** Storage data */
  data: string;
  /** Block hash */
  block_hash: string;
  /** Block height */
  block_number: string;
}

/**
 * Contract storage fields collection
 */
export interface ContractStorageFields {
  block_hash: string
  block_number: string
  fields: string[]
}

export interface Balance {
  balance: string;
  frozen_balances: any[];
}

export interface BlockInfo {
  hash: string;
  version: string;
  parent_hash: string;
  tx_merkle_hash: string;
  tx_receipt_merkle_hash: string;
  number: string;
  witness: string;
  time: string;
  gas_usage: number;
  tx_count: string;
  info: any;
  transactions: any[];
}

export interface Block {
  status: string;
  block: BlockInfo;
}

export interface ReadContractParameters {
  contract: string;
  action: string;
  args: any[];
}

export type Signer =
  | string
  | {
      id: string;
      permission?: string;
    };

export interface TransactionParameters extends ReadContractParameters {
  signers?: Array<Signer>;
  account?: string;
  network?: string;
  chain_id?: number;
  approves?: Array<{ token: string; amount: string }>;
  gasRatio?: number;
  gasLimit?: number;
  expiration?: number | string;
  delay?: number | string;
  time?: number | string;
  chainID?: number;
}

export interface AccountCreationParameters {
  name: string;
  creator: string;
  ownerKey: string;
  activeKey: string;
  initialRAM?: number;
  initialGasPledge?: number;
  gasRatio?: number;
  gasLimit?: number;
  expiration?: number | string;
  delay?: number | string;
  chainID?: number;
}

export interface TransferParameters {
  token: string;
  from?: string;
  to: string;
  amount: string;
  memo?: string;
  gasRatio?: number;
  gasLimit?: number;
  approves?: Array<{ token: string; amount: string }>;
}
