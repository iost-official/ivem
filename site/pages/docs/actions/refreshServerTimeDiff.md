# refreshServerTimeDiff

Manually refresh wallet server time diff state.

```ts
await walletClient.refreshServerTimeDiff()
await walletClient.refreshServerTimeDiff({ force: true })
```

Behavior:
- per-client cached offset
- midpoint estimation
- TTL refresh
- force refresh support
