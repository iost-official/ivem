# createPublicClient

```ts
function createPublicClient(config: {
  chain: { id: string; name: string; rpcUrls: string[] }
  transport: ReturnType<typeof http> | ReturnType<typeof custom>
})
```

Builds a query-focused client for chain reads and receipt polling.
