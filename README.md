# @ivem/core

TypeScript SDK for IOST.

`@ivem/core` provides the core client, account, transaction, and transport primitives for building IOST applications.

## Install

```bash
npm install @ivem/core
```

## Usage

```ts
import { createPublicClient, http, mainnet } from "@ivem/core";

const client = createPublicClient({
  chain: mainnet,
  transport: http(),
});

const chainInfo = await client.getChainInfo();
console.log(chainInfo.head_block);
```
