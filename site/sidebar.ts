import type { Sidebar } from 'vocs'

export const sidebar: Sidebar = [
  {
    text: "Docs",
    items: [
      { text: "Getting Started", link: "/docs/getting-started" },
      { text: "Installation", link: "/docs/installation" }
    ]
  },
  {
    text: "Accounts",
    items: [{ text: "Overview", link: "/docs/accounts" }]
  },
  {
    text: "Clients",
    items: [
      { text: "Public Client", link: "/docs/clients/public" },
      { text: "Wallet Client", link: "/docs/clients/wallet" },
      { text: "Custom Transport", link: "/docs/clients/custom" }
    ]
  },
  {
    text: "Transports",
    items: [
      { text: "http", link: "/docs/transports/http" },
      { text: "custom", link: "/docs/transports/custom" }
    ]
  },
  {
    text: "Wallet Actions",
    items: [
      { text: "callContract", link: "/docs/actions/callContract" },
      { text: "writeContract", link: "/docs/actions/writeContract" },
      { text: "readContract", link: "/docs/actions/readContract" },
      { text: "transfer", link: "/docs/actions/transfer" },
      {
        text: "refreshServerTimeDiff",
        link: "/docs/actions/refreshServerTimeDiff"
      }
    ]
  },
  {
    text: "Reference",
    items: [
      { text: "createPublicClient", link: "/docs/reference/createPublicClient" },
      { text: "createWalletClient", link: "/docs/reference/createWalletClient" }
    ]
  }
]
