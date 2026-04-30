# Transfer Transaction

Prepare, sign, and broadcast an IOST token transfer with @ivem/core.

## Setup

Create `examples/transactions_transfer/.env` from `examples/transactions_transfer/.env.example` and provide:

- `VITE_IOST_RPC_URL`
- `VITE_IOST_ACCOUNT_ADDRESS`
- `VITE_IOST_SECRET_KEY`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:transfer:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-transfer build
```

## Notes

- Requires a funded account.
