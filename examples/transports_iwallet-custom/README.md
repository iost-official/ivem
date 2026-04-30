# iWallet Custom Transport

Use custom(window.IWalletJS) to run provider-backed wallet actions.

## Setup

This example runs without a local `.env` file.

- No environment variables are required.

## Run

From the repository root:

```bash
pnpm install
pnpm examples:iwallet-custom:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-iwallet-custom build
```

## Notes

- Requires iWallet Pro to inject window.IWalletJS.
- Connect the wallet before running the custom transport action.
