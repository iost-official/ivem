/// <reference types="vite/client" />
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_IOST_RPC_URL: string;
  readonly VITE_IOST_ACCOUNT_ADDRESS: string;
  readonly VITE_IOST_SECRET_KEY: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
interface IWalletJSProvider {
  request<TResult = unknown>(args: {
    method: string;
    params?: unknown;
  }): Promise<TResult>;
}
interface Window {
  IWalletJS?: IWalletJSProvider;
}
