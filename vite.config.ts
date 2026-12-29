import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative assets work at both the domain root and a Pages project path.
const site = process.env.SITE_URL?.replace(/\/+$/, '')
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'sharing-metadata',
      transformIndexHtml(html) {
        if (!site) return html
        const url = new URL(site + '/').href
        return html
          .replaceAll('content="./share.jpg"', 'content="' + url + 'share.jpg"')
          .replace(
            '</head>',
            '<link rel="canonical" href="' +
              url +
              '"><meta property="og:url" content="' +
              url +
              '"></head>',
          )
      },
    },
  ],
})
