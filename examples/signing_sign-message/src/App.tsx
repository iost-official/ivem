import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Key,
  Loader2,
  PenTool,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  accountFromPrivateKey,
  createWalletClient,
  http,
  mainnet,
} from "@ivem/core";
import type { ISignatureJSON } from "@ivem/core";

const rpcUrl = import.meta.env.VITE_IOST_RPC_URL || "https://api.iost.io";
const address = import.meta.env.VITE_IOST_ACCOUNT_ADDRESS || "";
const secretKey = import.meta.env.VITE_IOST_SECRET_KEY || "";

function requireLocalAccountConfig() {
  if (!address || !secretKey) {
    throw new Error(
      "Missing local account configuration. Set VITE_IOST_ACCOUNT_ADDRESS and VITE_IOST_SECRET_KEY in examples/signing_sign-message/.env.",
    );
  }

  return { address, secretKey, rpcUrl };
}

function SignMessageCard() {
  const [signature, setSignature] = useState<ISignatureJSON | null>(null);
  const [signLoading, setSignLoading] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [message, setMessage] = useState("hello");
  const handleSignMessage = async () => {
    setSignLoading(true);
    setSignError(null);
    try {
      const { address, secretKey, rpcUrl } = requireLocalAccountConfig();
      const walletClient = createWalletClient({
        account: accountFromPrivateKey(address, secretKey),
        chain: mainnet,
        transport: http(rpcUrl),
      });
      setSignature((await walletClient.signMessage(message)) as ISignatureJSON);
    } catch (err) {
      setSignError(err instanceof Error ? err.message : "Signing failed");
    } finally {
      setSignLoading(false);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <PenTool className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Message Signing</h2>
      </div>
      <p className="card-copy">
        Sign an arbitrary string with the local account configured in
        examples/signing_sign-message/.env.
      </p>
      <div className="field-stack">
        <div className="field">
          <label htmlFor="message-to-sign">Message to Sign</label>
          <input
            id="message-to-sign"
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input"
            placeholder="Enter message to sign..."
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleSignMessage}
        disabled={signLoading || !message.trim()}
        className="button"
      >
        {signLoading ? (
          <>
            <Loader2 className="icon-sm spin" aria-hidden="true" />
            Signing...
          </>
        ) : (
          <>
            <Key className="icon-sm" aria-hidden="true" />
            Sign Message
          </>
        )}
      </button>
      {signError && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Signing Failed</h4>
              <p className="alert-text">{signError}</p>
            </div>
          </div>
        </div>
      )}
      {signature && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">Signing Successful</h4>
            <span className="status-pill">Signed</span>
          </div>
          <div className="data-stack">
            <div className="data-card">
              <div className="data-title">
                <FileText className="icon-sm" aria-hidden="true" />
                Original Message
              </div>
              <p className="mono-box">{message}</p>
            </div>
            <div className="data-card">
              <div className="data-title">
                <Key className="icon-sm" aria-hidden="true" />
                Signature Details
              </div>
              <div className="row-list">
                <div>
                  <span>Algorithm: </span>
                  <span className="mono">{signature.algorithm}</span>
                </div>
                <div>
                  <span>Public Key:</span>
                  <p className="mono-box">{signature.public_key}</p>
                </div>
                <div>
                  <span>Signature:</span>
                  <p className="mono-box">{signature.signature}</p>
                </div>
              </div>
            </div>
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
        <section aria-label="Message Signing demo" className="demo-panel">
          <SignMessageCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="violet"
      command="pnpm examples:sign-message:dev"
      description="Sign arbitrary messages with a local IOST account through createWalletClient."
      envVars={[
        "VITE_IOST_RPC_URL",
        "VITE_IOST_ACCOUNT_ADDRESS",
        "VITE_IOST_SECRET_KEY",
      ]}
      icon={PenTool}
      notes={[
        "Create a local .env file before signing.",
      ]}
      title="Message Signing"
    />
  );
}
