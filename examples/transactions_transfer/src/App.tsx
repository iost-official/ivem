import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Coins,
  Hash,
  Loader2,
  Send,
  Terminal,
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
      "Missing local account configuration. Set VITE_IOST_ACCOUNT_ADDRESS and VITE_IOST_SECRET_KEY in examples/transactions_transfer/.env.",
    );
  }

  return { address, secretKey, rpcUrl };
}

interface ITransactionResult {
  txHash: string;
  status: string;
  sender: string;
}
function TransactionCard() {
  const [txResult, setTxResult] = useState<ITransactionResult | null>(null);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [recipient, setRecipient] = useState("receiver");
  const [amount, setAmount] = useState("1");
  const [memo, setMemo] = useState("test");
  const handleSendTransaction = async () => {
    setTxLoading(true);
    setTxError(null);
    try {
      const { address, secretKey, rpcUrl } = requireLocalAccountConfig();
      const account = accountFromPrivateKey(address, secretKey);
      const walletClient = createWalletClient({
        account,
        chain: mainnet,
        transport: http(rpcUrl),
      });
      const tx = walletClient.prepareTransactionRequest({
        contract: "token.iost",
        action: "transfer",
        args: ["iost", address, recipient, amount, memo],
        approves: [{ token: "iost", amount }],
        gasRatio: 1,
        gasLimit: 100000,
      });
      const signedTx = await walletClient.signTransaction(tx);
      const result = await walletClient.sendRawTransaction(signedTx);
      setTxResult({
        txHash: result.hash || "Unknown",
        status: "Submitted",
        sender: address,
      });
    } catch (err) {
      setTxError(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setTxLoading(false);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <Send className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Send Transaction</h2>
      </div>
      <p className="card-copy">
        Send IOST tokens with the local account configured in
        examples/transactions_transfer/.env.
      </p>
      <div className="field-stack">
        <div className="field">
          <label htmlFor="recipient-account">Recipient Account</label>
          <input
            id="recipient-account"
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="input"
            placeholder="Enter recipient account..."
          />
        </div>
        <div className="field">
          <label htmlFor="transfer-amount">Amount (IOST)</label>
          <input
            id="transfer-amount"
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input"
            placeholder="Enter amount..."
          />
        </div>
        <div className="field">
          <label htmlFor="transfer-memo">Memo</label>
          <input
            id="transfer-memo"
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="input"
            placeholder="Enter memo..."
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleSendTransaction}
        disabled={txLoading || !recipient.trim() || !amount.trim()}
        className="button"
      >
        {txLoading ? (
          <>
            <Loader2 className="icon-sm spin" aria-hidden="true" />
            Sending...
          </>
        ) : (
          <>
            <Coins className="icon-sm" aria-hidden="true" />
            Send Transaction
          </>
        )}
      </button>
      {txError && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Transaction Failed</h4>
              <p className="alert-text">{txError}</p>
            </div>
          </div>
        </div>
      )}
      {txResult && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">Transaction Sent</h4>
            <span className="status-pill">{txResult.status}</span>
          </div>
          <div className="data-card">
            <div className="data-title">
              <ArrowRight className="icon-sm" aria-hidden="true" />
              Transaction Details
            </div>
            <div className="row-list">
              <div>
                <span>From: </span>
                <span className="mono">{txResult.sender}</span>
              </div>
              <div>
                <span>To: </span>
                <span className="mono">{recipient}</span>
              </div>
              <div>
                <span>Amount: </span>
                <span className="mono">{amount} IOST</span>
              </div>
              <div>
                <span>Memo: </span>
                <span className="mono">{memo}</span>
              </div>
            </div>
          </div>
          <div className="data-card">
            <div className="data-title">
              <Hash className="icon-sm" aria-hidden="true" />
              Transaction Hash
            </div>
            <p className="mono-box">{txResult.txHash}</p>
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
        <section aria-label="Transfer Transaction demo" className="demo-panel">
          <TransactionCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="amber"
      command="pnpm examples:transfer:dev"
      description="Prepare, sign, and broadcast an IOST token transfer with @ivem/core."
      envVars={[
        "VITE_IOST_RPC_URL",
        "VITE_IOST_ACCOUNT_ADDRESS",
        "VITE_IOST_SECRET_KEY",
      ]}
      icon={Send}
      notes={["Requires a funded account."]}
      title="Transfer Transaction"
    />
  );
}
