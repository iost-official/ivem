# Chain Info

Fetch live IOST chain metadata with createPublicClient and http transport.

## Setup

Create `examples/clients_chain-info/.env` from `examples/clients_chain-info/.env.example` and provide:

- `VITE_IOST_RPC_URL`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:chain-info:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-chain-info build
```

## Notes

- No account credentials are required.
- Uses the configured RPC endpoint or https://api.iost.io by default.
