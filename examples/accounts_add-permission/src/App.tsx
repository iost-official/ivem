import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  KeyRound,
  Loader2,
  Shield,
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
      "Missing local account configuration. Set VITE_IOST_ACCOUNT_ADDRESS and VITE_IOST_SECRET_KEY in examples/accounts_add-permission/.env.",
    );
  }

  return { address, secretKey, rpcUrl };
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error)
    return String(
      (
        error as {
          message: unknown;
        }
      ).message,
    );
  if (error instanceof Error) return error.message;
  return "Add permission failed";
}
function AddPermissionCard() {
  const [permissionName, setPermissionName] = useState("vote");
  const [weight, setWeight] = useState("1");
  const [resultHash, setResultHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const handleAddPermission = async () => {
    setLoading(true);
    setErrorMessage(null);
    setResultHash(null);
    try {
      const { address, secretKey, rpcUrl } = requireLocalAccountConfig();
      const account = accountFromPrivateKey(address, secretKey);
      const walletClient = createWalletClient({
        account,
        chain: mainnet,
        transport: http(rpcUrl),
      });
      const result = await walletClient.writeContract({
        contract: "auth.iost",
        action: "addPermission",
        args: [address, permissionName, Number(weight)],
        signers: [{ id: address, permission: "owner" }],
        gasRatio: 1,
        gasLimit: 100000,
      });
      setResultHash(result.hash);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="demo-card">
      <div className="card-heading">
        <span className="card-icon">
          <Shield className="icon" aria-hidden="true" />
        </span>
        <h2 className="card-title">Add Permission</h2>
      </div>
      <p className="card-copy">
        Create a custom permission on{" "}
        <span className="code-inline">auth.iost</span> using the owner signer.
      </p>
      <div className="field-stack">
        <div className="field">
          <label htmlFor="permission-name">Permission Name</label>
          <input
            id="permission-name"
            type="text"
            value={permissionName}
            onChange={(e) => setPermissionName(e.target.value)}
            className="input"
            placeholder="Enter permission name..."
          />
        </div>
        <div className="field">
          <label htmlFor="permission-weight">Weight</label>
          <input
            id="permission-weight"
            type="number"
            min="1"
            step="1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="input"
            placeholder="Enter weight..."
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleAddPermission}
        disabled={loading || !permissionName.trim() || !weight.trim()}
        className="button"
      >
        {loading ? (
          <>
            <Loader2 className="icon-sm spin" aria-hidden="true" />
            Adding...
          </>
        ) : (
          <>
            <KeyRound className="icon-sm" aria-hidden="true" />
            Add Permission
          </>
        )}
      </button>
      {errorMessage && (
        <div role="alert" className="alert">
          <div className="inline-row">
            <AlertCircle className="icon-sm" aria-hidden="true" />
            <div>
              <h4 className="alert-title">Add Permission Failed</h4>
              <p className="alert-text">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}
      {resultHash && (
        <div aria-live="polite" className="result-card">
          <div className="result-header">
            <CheckCircle className="icon-sm" aria-hidden="true" />
            <h4 className="data-value">Permission Added</h4>
          </div>
          <p className="mono-box">{resultHash}</p>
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
        <section aria-label="Add Permission demo" className="demo-panel">
          <AddPermissionCard />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <ExampleShell
      accent="violet"
      command="pnpm examples:add-permission:dev"
      description="Create a custom auth.iost permission with an owner signer."
      envVars={[
        "VITE_IOST_RPC_URL",
        "VITE_IOST_ACCOUNT_ADDRESS",
        "VITE_IOST_SECRET_KEY",
      ]}
      icon={Shield}
      notes={[
        "Requires owner permission for the configured account.",
        "Use a disposable account while experimenting.",
      ]}
      title="Add Permission"
    />
  );
}
