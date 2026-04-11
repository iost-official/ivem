import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFetcher } from "../src/utils/fetcher";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("createFetcher", () => {
  it("sends request and parses json", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createFetcher({ host: "https://rpc.example", timeout: 1000 });
    const result = await fetcher("POST", "sendTx", { foo: "bar" });

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://rpc.example/sendTx",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ foo: "bar" }),
      })
    );
  });

  it("throws structured http error when body is plain text", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("bad request", {
        status: 400,
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createFetcher({ host: "https://rpc.example", timeout: 1000 });

    await expect(fetcher("GET", "getChainInfo")).rejects.toEqual({
      code: 400,
      message: "bad request",
      status: 400,
    });
  });

  it("throws parsed http error object when body is json", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          code: 2,
          message:
            'invalid amount: type assertion to string failed, ["iost","cccccc2","cccccc",1,"1"]',
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createFetcher({ host: "https://rpc.example", timeout: 1000 });

    await expect(fetcher("GET", "sendTx")).rejects.toEqual({
      code: 2,
      message:
        'invalid amount: type assertion to string failed, ["iost","cccccc2","cccccc",1,"1"]',
    });
  });

  it("wraps network error", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("socket hang up");
    });

    vi.stubGlobal("fetch", fetchMock);
    const fetcher = createFetcher({ host: "https://rpc.example", timeout: 1000 });

    await expect(fetcher("GET", "getNodeInfo")).rejects.toThrow(
      "Network error: Error: socket hang up"
    );
  });

  it("aborts on timeout", async () => {
    const fetchMock = vi.fn((_: string, init?: RequestInit) => {
      const signal = init?.signal;
      return new Promise<Response>((_, reject) => {
        if (!signal) {
          reject(new Error("missing signal"));
          return;
        }

        signal.addEventListener("abort", () => {
          reject(new Error("aborted"));
        });
      });
    });

    vi.stubGlobal("fetch", fetchMock);
    const fetcher = createFetcher({ host: "https://rpc.example", timeout: 10 });

    const promise = fetcher("GET", "getNodeInfo");
    const assertion = expect(promise).rejects.toThrow(
      "Network error: Error: aborted"
    );
    await vi.advanceTimersByTimeAsync(20);

    await assertion;
  });
});
