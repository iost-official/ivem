# Message Signing

Sign arbitrary messages with a local IOST account through createWalletClient.

## Setup

Create `examples/signing_sign-message/.env` from `examples/signing_sign-message/.env.example` and provide:

- `VITE_IOST_RPC_URL`
- `VITE_IOST_ACCOUNT_ADDRESS`
- `VITE_IOST_SECRET_KEY`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:sign-message:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-sign-message build
```

## Notes

- Create a local .env file before signing.
- Never commit real account secrets.
