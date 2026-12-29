import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4179/'
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 45000,
  use: { baseURL, reducedMotion: 'reduce', actionTimeout: 6500, screenshot: 'only-on-failure' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4179 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        browserName: 'chromium',
        channel: process.env.CI ? undefined : 'chrome',
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'phone',
      use: {
        browserName: 'webkit',
        isMobile: true,
        hasTouch: true,
        viewport: { width: 390, height: 844 },
      },
    },
    { name: 'tablet', use: { browserName: 'firefox', viewport: { width: 820, height: 1180 } } },
    {
      name: 'laptop',
      use: {
        browserName: 'chromium',
        channel: process.env.CI ? undefined : 'msedge',
        viewport: { width: 1280, height: 720 },
      },
    },
  ],
})
