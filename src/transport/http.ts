import type { RequestFn } from "../types";

export function http(url?: string) {
  return {
    type: "http" as const,
    // delay parsing host
    __url: url,
    // Optional request override. If not provided, client will build a default fetcher.
    request: undefined as RequestFn | undefined,
  };
}
