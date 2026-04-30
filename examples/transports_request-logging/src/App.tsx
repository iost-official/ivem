import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  Loader2,
  Network,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  accountFromPrivateKey,
  createPublicClient,
  createWalletClient,
  http,
  mainnet,
} from "@ivem/core";
import type { RequestFn } from "@ivem/core";

const rpcUrl = import.meta.env.VITE_IOST_RPC_URL || "https://api.iost.io";
const address = import.meta.env.VITE_IOST_ACCOUNT_ADDRESS || "";
const secretKey = import.meta.env.VITE_IOST_SECRET_KEY || "";

function requireLocalAccountConfig() {
  if (!address || !secretKey) {
    throw new Error(
      "Missing local account configuration. Set VITE_IOST_ACCOUNT_ADDRESS and VITE_IOST_SECRET_KEY in examples/transports_request-logging/.env.",
    );
  }

  return { address, secretKey };
}

type RequestLog = {
  method: "GET" | "POST";
  path: string;
  at: string;
};
function createLoggedRequest(pushLog: (item: RequestLog) => void): RequestFn {
  return async (method, path, data) => {
    pushLog({ method, path, at: new Date().toLocaleTimeString() });
    const res = await fetch(rpcUrl + "/" + path, {
      method,
      body: data ? JSON.stringify(data) : undefined,
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok)
      throw new Error("HTTP " + res.status + ": " + (await res.text()));
    return res.json();
  };
}
function TransportRequestCard() {
  const [loading, setLoading] = useState<"public" | "wallet" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const pushLog = useMemo(
    () => (item: RequestLog) => setLogs((prev) => [item, ...prev].slice(0, 8)),
    [],
  );
  const runPublicClientDemo = async () => {
    setLoading("public");
    setError(null);
    setResult(null);
    setLogs([]);
    try {
      const transport = http(rpcUrl);
      transport.request = createLoggedRequest(pushLog);
      const client = createPublicClient({ chain: mainnet, transport });
      const chainInfo = await client.getChainInfo();
      const nodeInfo = await client.getNodeInfo();
      setResult({
        net_name: chainInfo.net_name,
        head_block: chainInfo.head_block,
        server_time: nodeInfo.server_time,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo failed");
    } finally {
      setLoading(null);
    }
  };
  const runWalletClientDemo = async () => {
    setLoading("wallet");
    setError(null);
    setResult(null);
    setLogs([]);
    try {
      const { address, secretKey } = requireLocalAccountConfig();
      const transport = http(rpcUrl);
      transport.request = createLoggedRequest(pushLog);
      const walletClient = createWalletClient({
        account: accountFromPrivateKey(address, secretKey),
        chain: mainnet,
        transport,
      });
      const refreshResult = await walletClient.refreshServerTimeDiff({
        force: true,
      });
      setResult({
        message: "refreshServerTimeDiff finished",
        ...refreshResult,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo failed");
    } finally {
      setLoading(null);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <Network className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Transport Request Demo</h2>
      </div>
      <p className="card-copy">
        Override <span className="code-inline">transport.request</span> to
        inspect outgoing RPC method and path pairs.
      </p>
      <div className="button-grid">
        <button
          type="button"
          onClick={runPublicClientDemo}
          disabled={loading !== null}
          className="button"
        >
          {loading === "public" && (
            <Loader2 className="icon-sm spin" aria-hidden="true" />
          )}
          Test publicClient + transport.request
        </button>
        <button
          type="button"
          onClick={runWalletClientDemo}
          disabled={loading !== null}
          className="button"
        >
          {loading === "wallet" && (
            <Loader2 className="icon-sm spin" aria-hidden="true" />
          )}
          Test walletClient.refreshServerTimeDiff
        </button>
      </div>
      {error && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <p className="alert-text">{error}</p>
          </div>
        </div>
      )}
      {result !== null && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <p className="data-value">Result</p>
          </div>
          <pre className="mono-box">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
      <div className="log-panel">
        <div className="data-title">
          <Terminal className="icon-sm" aria-hidden="true" />
          Captured Requests
        </div>
        {logs.length === 0 ? (
          <p className="muted">No request captured yet.</p>
        ) : (
          <ul className="log-list">
            {logs.map((log, idx) => (
              <li key={log.at + "-" + idx} className="log-item">
                [{log.at}] {log.method} {log.path}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

type ExampleShellProps = {
  accent: "amber" | "cyan" | "violet";
  command: string;
  description: string;
  envVars: string[];
  icon: LucideIcon;
  notes: string[];
  title: string;
};
function ExampleShell({
  accent,
  command,
  description,
  envVars,
  icon: Icon,
  notes,
  title,
}: ExampleShellProps) {
  return (
    <main className="example-page">
      <div className="example-container">
        <header className="hero-panel">
          <div className="hero-main">
            <div className="hero-copy">
              <div className="hero-title-row">
                <span className={`hero-icon accent-${accent}`}>
                  <Icon className="icon" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow">Ivem Example</p>
                  <h1 className="hero-title">{title}</h1>
                </div>
              </div>
              <p className="hero-description">{description}</p>
            </div>
            <div className="command-card">
              <div className="mini-heading">
                <Terminal className="icon-sm" aria-hidden="true" />
                <span>Run locally</span>
              </div>
              <code className="command-code">{command}</code>
            </div>
          </div>
          <div className="meta-grid">
            <section className="meta-card" aria-label="Environment variables">
              <h2 className="meta-title">Environment</h2>
              <div className="chip-list">
                {envVars.length > 0 ? (
                  envVars.map((name) => (
                    <code key={name} className="chip">
                      {name}
                    </code>
                  ))
                ) : (
                  <span className="chip chip-success">No .env required</span>
                )}
              </div>
            </section>
            <section className="meta-card" aria-label="Usage notes">
              <h2 className="meta-title">Notes</h2>
              <ul className="note-list">
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>
          </div>
        </header>
        <section
          aria-label="Transport Request Logging demo"
          className="demo-panel"
        >
          <TransportRequestCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="cyan"
      command="pnpm examples:transport-request:dev"
      description="Override transport.request to inspect outbound RPC method and path pairs."
      envVars={[
        "VITE_IOST_RPC_URL",
        "VITE_IOST_ACCOUNT_ADDRESS",
        "VITE_IOST_SECRET_KEY",
      ]}
      icon={Network}
      notes={[
        "The public-client path does not require account credentials.",
        "The wallet-client refresh demo requires local account credentials.",
      ]}
      title="Transport Request Logging"
    />
  );
}
