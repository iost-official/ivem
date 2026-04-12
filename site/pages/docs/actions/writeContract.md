# writeContract

`writeContract(params)` sends a direct contract write transaction.

```ts
const result = await walletClient.writeContract({
  contract: 'token.iost',
  action: 'transfer',
  args: ['iost', 'from', 'to', '1', 'memo'],
})
```

Returns:

```ts
{ hash: string }
```
