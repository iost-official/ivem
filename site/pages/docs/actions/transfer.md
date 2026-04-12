# transfer

Convenience method for `token.iost` transfer flow.

```ts
await walletClient.transfer({
  token: 'iost',
  from: 'fromAccount',
  to: 'toAccount',
  amount: '1.00000000',
  memo: 'test',
  gasRatio: 1,
  gasLimit: 100000,
})
```
