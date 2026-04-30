import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  Loader2,
  Plug,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createWalletClient, custom, mainnet } from "@ivem/core";

function normalizeAccounts(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter((item): item is string => typeof item === "string");
  if (
    value &&
    typeof value === "object" &&
    "accounts" in value &&
    Array.isArray(
      (
        value as {
          accounts?: unknown;
        }
      ).accounts,
    )
  )
    return (
      value as {
        accounts: unknown[];
      }
    ).accounts.filter((item): item is string => typeof item === "string");
  return [];
}
function CustomTransportCard() {
  const [loading, setLoading] = useState<"connect" | "demo" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [connectedAccount, setConnectedAccount] = useState<string | null>(null);
  const getProvider = () => {
    const provider = window.IWalletJS;
    if (!provider)
      throw new Error(
        "window.IWalletJS was not found. Install or unlock iWallet Pro before running this demo.",
      );
    return provider;
  };
  const connectWallet = async () => {
    setLoading("connect");
    setError(null);
    try {
      const provider = getProvider();
      const accounts = normalizeAccounts(
        await provider.request({ method: "connect" }),
      );
      const accountId = accounts[0];
      if (!accountId)
        throw new Error("No account was returned from iWallet Pro.");
      setConnectedAccount(accountId);
      setResult((prev) =>
        prev
          ? { ...prev, connectedAccount: accountId }
          : {
              connectedAccount: accountId,
              note: "Connected via provider.request({ method: 'connect' })",
            },
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed");
    } finally {
      setLoading(null);
    }
  };
  const runCustomTransportDemo = async () => {
    setLoading("demo");
    setError(null);
    setResult(null);
    try {
      const provider = getProvider();
      const connected = connectedAccount
        ? [connectedAccount]
        : normalizeAccounts(await provider.request({ method: "accounts" }));
      const connectedId = connected[0];
      if (!connectedId)
        throw new Error(
          "Connect iWallet Pro first. This demo requires provider.request({ method: 'connect' }) before calling custom(window.IWalletJS).",
        );
      const client = createWalletClient({
        chain: mainnet,
        transport: custom(provider),
      });
      const accountId = await client.getAccountId();
      const signature = await client.signMessage("hello from Ivem");
      setResult({
        connectedAccount: connectedId,
        accountId,
        signature,
        note: "Connected with provider.request({ method: 'connect' }) and then queried via custom(window.IWalletJS).",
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
          <Plug className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Custom Transport Demo</h2>
      </div>
      <p className="card-copy">
        Connect iWallet Pro first, then run provider-backed wallet actions
        through <span className="code-inline">custom(window.IWalletJS)</span>.
      </p>
      <div className="button-grid">
        <button
          type="button"
          onClick={connectWallet}
          disabled={loading !== null}
          className="button"
        >
          {loading === "connect" && (
            <Loader2 className="icon-sm spin" aria-hidden="true" />
          )}
          {connectedAccount ? "Reconnect wallet" : "Connect wallet"}
        </button>
        <button
          type="button"
          onClick={runCustomTransportDemo}
          disabled={loading !== null}
          className="button"
        >
          {loading === "demo" && (
            <Loader2 className="icon-sm spin" aria-hidden="true" />
          )}
          Run injected wallet demo
        </button>
      </div>
      <div className="log-panel">
        <p className="muted">
          Connection status:{" "}
          <span className="code-inline">
            {connectedAccount ?? "Not connected"}
          </span>
        </p>
      </div>
      {error && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <p className="alert-text">{error}</p>
          </div>
        </div>
      )}
      {result && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <p className="data-value">Result</p>
          </div>
          <pre className="mono-box">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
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
          aria-label="iWallet Custom Transport demo"
          className="demo-panel"
        >
          <CustomTransportCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="violet"
      command="pnpm examples:iwallet-custom:dev"
      description="Use custom(window.IWalletJS) to run provider-backed wallet actions."
      envVars={[]}
      icon={Plug}
      notes={[
        "Requires iWallet Pro to inject window.IWalletJS.",
        "Connect the wallet before running the custom transport action.",
      ]}
      title="iWallet Custom Transport"
    />
  );
}
