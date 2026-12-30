import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative assets work at both the domain root and a Pages project path.
const site =
  process.env.SITE_URL?.replace(/\/+$/, '') ||
  (process.env.VERCEL_ENV === 'production' ? 'https://s3nexsolution.vercel.app' : undefined)
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: process.env.GITHUB_ACTIONS ? 'index.html' : ['index.html', 'admin.html'],
    },
  },
  plugins: [
    react(),
    {
      name: 'sharing-metadata',
      transformIndexHtml(html) {
        if (!site || !html.includes('property="og:site_name"')) return html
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
