# iGas Management

Pledge and unpledge IOST resources with gas.iost actions.

## Setup

Create `examples/resources_igas/.env` from `examples/resources_igas/.env.example` and provide:

- `VITE_IOST_RPC_URL`
- `VITE_IOST_ACCOUNT_ADDRESS`
- `VITE_IOST_SECRET_KEY`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:igas:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-igas build
```

## Notes

- Requires a configured account.
