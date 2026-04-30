# Transport Request Logging

Override transport.request to inspect outbound RPC method and path pairs.

## Setup

Create `examples/transports_request-logging/.env` from `examples/transports_request-logging/.env.example` and provide:

- `VITE_IOST_RPC_URL`
- `VITE_IOST_ACCOUNT_ADDRESS`
- `VITE_IOST_SECRET_KEY`

## Run

From the repository root:

```bash
pnpm install
pnpm examples:transport-request:dev
```

Build this example:

```bash
pnpm --filter @ivem/example-transport-request build
```

## Notes

- The public-client path does not require account credentials.
- The wallet-client refresh demo requires local account credentials.
