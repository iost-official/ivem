import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vocs'
import { sidebar } from './sidebar'

export default defineConfig({
  title: 'ivem',
  titleTemplate: '%s · ivem',
  description: 'Modern IOST SDK with lightweight, composable, and type-safe clients.',
  rootDir: '.',
  sidebar,
  topNav: [
    { text: 'Docs', link: '/docs/getting-started', match: '/docs' },
    {
      text: 'GitHub',
      link: 'https://github.com/iost-official/ivem'
    }
  ],
  socials: [{ icon: 'github', link: 'https://github.com/iost-official/ivem' }],
  editLink: {
    pattern: 'https://github.com/iost-official/ivem/edit/main/site/pages/:path',
    text: 'Suggest changes to this page'
  },
  vite: {
    plugins: [tailwindcss()]
  }
})
