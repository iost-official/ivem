import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Hash,
  Loader2,
  Terminal,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  accountFromPrivateKey,
  createWalletClient,
  http,
  mainnet,
} from "@ivem/core";

const rpcUrl = import.meta.env.VITE_IOST_RPC_URL || "https://api.iost.io";
const address = import.meta.env.VITE_IOST_ACCOUNT_ADDRESS || "";
const secretKey = import.meta.env.VITE_IOST_SECRET_KEY || "";

function requireLocalAccountConfig() {
  if (!address || !secretKey) {
    throw new Error(
      "Missing local account configuration. Set VITE_IOST_ACCOUNT_ADDRESS and VITE_IOST_SECRET_KEY in examples/resources_igas/.env.",
    );
  }

  return { address, secretKey, rpcUrl };
}

interface IGasOperationResult {
  txHash: string;
  status: string;
  operation: "pledge" | "unpledge";
  amount: string;
  receive: string;
}
function IGasCard() {
  const [operationResult, setOperationResult] =
    useState<IGasOperationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState("10");
  const [receive, setReceive] = useState("");
  const runOperation = async (operation: "pledge" | "unpledge") => {
    setLoading(true);
    setError(null);
    try {
      const { address, secretKey, rpcUrl } = requireLocalAccountConfig();
      const account = accountFromPrivateKey(address, secretKey);
      const walletClient = createWalletClient({
        account,
        chain: mainnet,
        transport: http(rpcUrl),
      });
      const receiveAccount = receive.trim() || address;
      const tx = walletClient.prepareTransactionRequest({
        contract: "gas.iost",
        action: operation,
        args: [address, receiveAccount, amount],
        approves: [],
        gasRatio: 1,
        gasLimit: 100000,
      });
      const signedTx = await walletClient.signTransaction(tx);
      const result = await walletClient.sendRawTransaction(signedTx);
      setOperationResult({
        txHash: result.hash || "Unknown",
        status: "Submitted",
        operation,
        amount,
        receive: receiveAccount,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : operation + " operation failed",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <Zap className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">iGas Management</h2>
      </div>
      <p className="card-copy">
        Pledge or unpledge IOST on <span className="code-inline">gas.iost</span>{" "}
        using the configured account.
      </p>
      <div className="field-stack">
        <div className="field">
          <label htmlFor="igas-amount">Amount (IOST)</label>
          <input
            id="igas-amount"
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input"
            placeholder="Enter amount to pledge or unpledge..."
          />
        </div>
        <div className="field">
          <label htmlFor="receive-account">Receive Account (Optional)</label>
          <input
            id="receive-account"
            type="text"
            value={receive}
            onChange={(e) => setReceive(e.target.value)}
            className="input"
            placeholder="Leave empty to use the sender..."
          />
        </div>
      </div>
      <div className="button-grid two">
        <button
          type="button"
          onClick={() => runOperation("pledge")}
          disabled={loading || !amount.trim()}
          className="button button-success"
        >
          {loading ? (
            <>
              <Loader2 className="icon-sm spin" aria-hidden="true" />
              Processing...
            </>
          ) : (
            <>
              <TrendingUp className="icon-sm" aria-hidden="true" />
              Pledge
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => runOperation("unpledge")}
          disabled={loading || !amount.trim()}
          className="button button-danger"
        >
          {loading ? (
            <>
              <Loader2 className="icon-sm spin" aria-hidden="true" />
              Processing...
            </>
          ) : (
            <>
              <TrendingDown className="icon-sm" aria-hidden="true" />
              Unpledge
            </>
          )}
        </button>
      </div>
      {error && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Operation Failed</h4>
              <p className="alert-text">{error}</p>
            </div>
          </div>
        </div>
      )}
      {operationResult && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">
              {operationResult.operation === "pledge" ? "Pledge" : "Unpledge"}{" "}
              Operation Sent
            </h4>
            <span className="status-pill">{operationResult.status}</span>
          </div>
          <div className="data-card">
            <div className="data-title">
              <ArrowRight className="icon-sm" aria-hidden="true" />
              Operation Details
            </div>
            <div className="row-list">
              <div>
                <span>Operation: </span>
                <span
                  className={
                    operationResult.operation === "pledge"
                      ? "status-pill"
                      : "status-pill status-danger"
                  }
                >
                  {operationResult.operation.toUpperCase()}
                </span>
              </div>
              <div>
                <span>Receive: </span>
                <span className="mono">{operationResult.receive}</span>
              </div>
              <div>
                <span>Amount: </span>
                <span className="mono">{operationResult.amount} IOST</span>
              </div>
            </div>
          </div>
          <div className="data-card">
            <div className="data-title">
              <Hash className="icon-sm" aria-hidden="true" />
              Transaction Hash
            </div>
            <p className="mono-box">{operationResult.txHash}</p>
          </div>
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
        <section aria-label="iGas Management demo" className="demo-panel">
          <IGasCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="amber"
      command="pnpm examples:igas:dev"
      description="Pledge and unpledge IOST resources with gas.iost actions."
      envVars={[
        "VITE_IOST_RPC_URL",
        "VITE_IOST_ACCOUNT_ADDRESS",
        "VITE_IOST_SECRET_KEY",
      ]}
      icon={Zap}
      notes={["Requires a configured account."]}
      title="iGas Management"
    />
  );
}
