# Add Permission

Create a custom auth.iost permission with an owner signer.

## Setup

Create `examples/accounts_add-permission/.env` from `examples/accounts_add-permission/.env.example` and provide:

- `VITE_IOST_RPC_URL`
- `VITE_IOST_ACCOUNT_ADDRESS`
- `VITE_IOST_SECRET_KEY`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:add-permission:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-add-permission build
```

## Notes

- Requires owner permission for the configured account.
- Use a disposable account while experimenting.
