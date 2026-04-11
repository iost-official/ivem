import { afterEach, describe, expect, it, vi } from "vitest";
import { createPublicClient } from "../src/clients/createPublicClient";
import { http } from "../src/transport/http";
import { mainnet } from "../src/chains";

const restoreFetch = () => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
};

afterEach(() => {
  restoreFetch();
});

describe("createPublicClient", () => {
  it("uses transport.request when provided", async () => {
    const request = vi.fn(async (method: "GET" | "POST", path: string) => {
      if (method === "GET" && path === "getChainInfo") {
        return { net_name: "mocknet", head_block: "123" };
      }
      throw new Error("unexpected request");
    });

    const transport = http("https://should-not-be-used.invalid");
    transport.request = request;

    const client = createPublicClient({ chain: mainnet, transport });
    const chainInfo = await client.getChainInfo();

    expect(chainInfo.net_name).toBe("mocknet");
    expect(request).toHaveBeenCalledWith("GET", "getChainInfo");
  });

  it("falls back to internal fetcher for http transport", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ server_time: "123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const client = createPublicClient({
      chain: mainnet,
      transport: http("https://rpc.example"),
    });

    const nodeInfo = await client.getNodeInfo();

    expect(nodeInfo.server_time).toBe("123");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://rpc.example/getNodeInfo");
  });
});
