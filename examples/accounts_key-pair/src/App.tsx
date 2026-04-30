import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  Copy,
  Hash,
  KeyRound,
  Loader2,
  Shield,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Algorithm,
  createKeyPair,
  getB58PubKey,
  getB58SecKey,
} from "@ivem/core";
import type { IKeyPair } from "@ivem/core";

function KeyPairCard() {
  const [keyPair, setKeyPair] = useState<IKeyPair | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [privateKey, setPrivateKey] = useState("");
  const algorithm =
    privateKey.length > 50 ? Algorithm.Ed25519 : Algorithm.Secp256k1;
  const getAlgorithmName = (value: Algorithm) =>
    value === Algorithm.Ed25519 ? "Ed25519" : "Secp256k1";
  const handleCreateKeyPair = async () => {
    setLoading(true);
    setError(null);
    try {
      setKeyPair(createKeyPair(privateKey, algorithm));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create key pair",
      );
    } finally {
      setLoading(false);
    }
  };
  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <KeyRound className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Private Key to KeyPair</h2>
      </div>
      <p className="card-copy">
        Convert a Base58 private key into an Ivem key pair.
      </p>
      <div className="field-stack">
        <div className="field">
          <label htmlFor="private-key">Private Key (Base58)</label>
          <input
            id="private-key"
            type="text"
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            className="input"
            placeholder="Paste a Base58 private key..."
          />
          <p className="help-text">
            Algorithm guess: {getAlgorithmName(algorithm)} based on key length.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleCreateKeyPair}
        disabled={loading || !privateKey.trim()}
        className="button"
      >
        {loading ? (
          <>
            <Loader2 className="icon-sm spin" aria-hidden="true" />
            Creating...
          </>
        ) : (
          <>
            <KeyRound className="icon-sm" aria-hidden="true" />
            Create KeyPair
          </>
        )}
      </button>
      {error && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Creation Failed</h4>
              <p className="alert-text">{error}</p>
            </div>
          </div>
        </div>
      )}
      {keyPair && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">KeyPair Created</h4>
            <span className="status-pill">Success</span>
          </div>
          <div className="data-stack">
            <div className="data-card">
              <div className="data-title">
                <Shield className="icon-sm" aria-hidden="true" />
                Algorithm
              </div>
              <p className="data-value code-inline">
                {getAlgorithmName(keyPair.t)}
              </p>
            </div>
            <div className="data-card">
              <div className="data-title">
                <Hash className="icon-sm" aria-hidden="true" />
                Key ID
                <button
                  type="button"
                  className="button icon-button"
                  onClick={() => copyToClipboard(keyPair.id)}
                  aria-label="Copy key ID"
                >
                  <Copy className="icon-sm" aria-hidden="true" />
                </button>
              </div>
              <p className="mono-box">{keyPair.id}</p>
            </div>
            <div className="data-card">
              <div className="data-title">
                <KeyRound className="icon-sm" aria-hidden="true" />
                Public Key
                <button
                  type="button"
                  className="button icon-button"
                  onClick={() => copyToClipboard(getB58PubKey(keyPair))}
                  aria-label="Copy public key"
                >
                  <Copy className="icon-sm" aria-hidden="true" />
                </button>
              </div>
              <p className="mono-box">{getB58PubKey(keyPair)}</p>
            </div>
            <div className="data-card">
              <div className="data-title">
                <Shield className="icon-sm" aria-hidden="true" />
                Private Key
                <button
                  type="button"
                  className="button icon-button"
                  onClick={() => copyToClipboard(getB58SecKey(keyPair))}
                  aria-label="Copy private key"
                >
                  <Copy className="icon-sm" aria-hidden="true" />
                </button>
              </div>
              <p className="mono-box">{getB58SecKey(keyPair)}</p>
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
        <section
          aria-label="Private Key to KeyPair demo"
          className="demo-panel"
        >
          <KeyPairCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="cyan"
      command="pnpm examples:key-pair:dev"
      description="Convert Base58 private keys into @ivem/core key pair objects."
      envVars={[]}
      icon={KeyRound}
      notes={[
        "Runs fully in the browser.",
      ]}
      title="Private Key to KeyPair"
    />
  );
}
