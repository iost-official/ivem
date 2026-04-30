import { useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle,
  GitBranch,
  Globe,
  Globe2,
  Info,
  Loader2,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createPublicClient, http, mainnet } from "@ivem/core";
import type { ChainInfo } from "@ivem/core";

const rpcUrl = import.meta.env.VITE_IOST_RPC_URL || "https://api.iost.io";

function ChainInfoCard() {
  const [chainInfo, setChainInfo] = useState<ChainInfo | null>(null);
  const [chainLoading, setChainLoading] = useState(false);
  const [chainError, setChainError] = useState<string | null>(null);
  const handleGetChainInfo = async () => {
    setChainLoading(true);
    setChainError(null);
    try {
      const client = createPublicClient({
        chain: mainnet,
        transport: http(rpcUrl),
      });
      setChainInfo(await client.getChainInfo());
    } catch (err) {
      setChainError(
        err instanceof Error ? err.message : "Failed to fetch chain info",
      );
    } finally {
      setChainLoading(false);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <Globe className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Chain Info</h2>
      </div>
      <p className="card-copy">
        Fetch live IOST chain information from the configured RPC endpoint.
      </p>
      <button
        type="button"
        onClick={handleGetChainInfo}
        disabled={chainLoading}
        className="button"
      >
        {chainLoading ? (
          <>
            <Loader2 className="icon-sm spin" aria-hidden="true" />
            Loading...
          </>
        ) : (
          <>
            <Activity className="icon-sm" aria-hidden="true" />
            Get Chain Info
          </>
        )}
      </button>
      {chainError && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Error</h4>
              <p className="alert-text">{chainError}</p>
            </div>
          </div>
        </div>
      )}
      {chainInfo && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">Chain Info</h4>
            <span className="status-pill">Online</span>
          </div>
          <div className="result-grid">
            <div className="data-card">
              <div className="data-title">
                <GitBranch className="icon-sm" aria-hidden="true" />
                Network
              </div>
              <p className="data-value">{chainInfo.net_name || "mainnet"}</p>
            </div>
            <div className="data-card">
              <div className="data-title">
                <Activity className="icon-sm" aria-hidden="true" />
                Block Height
              </div>
              <p className="data-value">{chainInfo.head_block || "N/A"}</p>
            </div>
          </div>
          <details className="details-panel">
            <summary>
              <span className="inline-row">
                <Info className="icon-sm" aria-hidden="true" />
                View Full Data
              </span>
            </summary>
            <div className="details-body">
              <pre className="mono-box">
                {JSON.stringify(chainInfo, null, 2)}
              </pre>
            </div>
          </details>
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
        <section aria-label="Chain Info demo" className="demo-panel">
          <ChainInfoCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="cyan"
      command="pnpm examples:chain-info:dev"
      description="Fetch live IOST chain metadata with createPublicClient and http transport."
      envVars={["VITE_IOST_RPC_URL"]}
      icon={Globe2}
      notes={[
        "Uses the configured RPC endpoint or https://api.iost.io by default.",
      ]}
      title="Chain Info"
    />
  );
}
