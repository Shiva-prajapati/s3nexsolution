# S3NEX Technologies

Static React, TypeScript and Vite site. All fonts, images, previews and application logic ship with the site. The demos use fictional, in-memory data. Reload to reset them.

## Run locally

Use Node 22.19 or a newer 22.x release and npm. In PowerShell use npm.cmd and npx.cmd if script execution is restricted.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Open the local URL Vite prints. Serve the built `dist` directory over HTTP. Opening the HTML directly from the file system will not load JavaScript modules.

## Publish to GitHub Pages

1. Select the authorized S3NEX repository. For an existing project, clone it first, copy these sources into it including `.github/workflows/pages.yml`, and review any conflicts before committing. Keep unrelated files. The workflow publishes the contents of `dist` as the Pages site.
2. In repository **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Review any existing deployment before enabling a replacement.
3. For an empty remote and the local Git repository here, use the following commands after replacing the URL. For a fresh ZIP extraction first run `git init -b main`, `git add .` and `git commit -m "Build S3NEX website"` from its root.

```sh
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

4. Open **Actions → Publish S3NEX**. Pushes to main or a manual run build and test the static site, then deploy the Pages artifact and check the homepage and share image. Open the URL printed by the deploy job to verify the site on the public domain.

Vite uses relative assets for both root and repository paths. The workflow reads the Pages base URL for canonical and social metadata. When hosting elsewhere, set `SITE_URL` to the absolute public site URL including its path before building. Without that variable, the local preview uses relative image URLs and omits the canonical.

## Content and contacts

- The Instagram profile URL and business email in `src/config.ts` are public. Keep credentials out of this file.
- The project, service, industry, portfolio and demo enquiry buttons lead to one form. Submit sends a single POST to ShipMyForm. A successful response means the provider accepted it. If delivery cannot be confirmed the form keeps the visitor's inputs for a manual retry. Demo purchases, gym records and sample invoices stay local.
- **Email setup** — Open the ShipMyForm activation email in the business mailbox and confirm the published site. This enables email notifications and the private inbox. See [activation and limits](https://shipmyform.com/docs/instant) and [plan limits](https://shipmyform.com/pricing). Check the provider inbox and spam folders if a notification is missing. Recheck activation after changing the domain or recipient. No private API key is needed on the site.
- Add work to `projects` in that same file. Supply the exact external URL, service index, verified features and image filenames from `public`. The Warriors Gym images are actual public desktop and mobile screenshots. The live project link uses https://warriorsgym.me/.
- The vector mark and lettering were traced from the opening of the S3NEX Instagram reel. Replace `public/mark.svg` and `public/wordmark.svg` with master exports if needed. Hero and sample store artwork were generated for the site. The sharing image is `public/share.jpg` at 1200 × 630.
- The WebGL sculpture initializes on pointer interaction, with a static image fallback and reduced-motion support. The intro plays once per tab session.

## Private inbox on Vercel

Open `/admin` on the production Vercel domain. There is no admin link in the public navigation. The sign-in screen is public. Only an authenticated session can read enquiries, change status or edit notes. Sign out after use, especially on a shared device. CSV downloads contain the filtered client records and private notes.

- Vercel serves `admin.html` and the Node function at `/api/inbox`. GitHub Pages builds only the public site. Requests from either production site go to ShipMyForm first. After acceptance the browser sends a separate copy to the private inbox and retries transient failures once using the same request ID. A network failure or storage limit can prevent a copy from arriving. Check the original ShipMyForm inbox for missing or older submissions. The two systems do not sync edits or deletions.
- The function uses a private Vercel Blob store with production-only `BLOB_READ_WRITE_TOKEN`. It reads fresh data and uses ETag checks when saving changes. The inbox is designed for a small volume of enquiries. Monitor usage and move to a paginated database before the stored JSON approaches the function response size limit. Anyone can submit the public form. Treat the contents as unverified.
- `S3NEX_AUTH` is a sensitive production variable. It contains the SHA-256 digest of a random 24-byte base64url access key and an independent random 32-byte signing secret, both stored as hexadecimal and separated by a dot. Rotate both and redeploy to change the key and invalidate previous sessions. Never put credentials in frontend variables, the repository, static files or chat. Sessions last eight hours.
- The Visitors link opens Vercel Web Analytics with the project owner's Vercel permissions. Tracking is limited to the public Vercel site. Review origins in `src/main.tsx`, `src/Contact.tsx`, `server/handler.js` and the canonical URL in `vite.config.ts` when changing domains.
- Run `npm run test:inbox` for the session and storage tests. Local Playwright admin tests use simulated records and never log in to production.

## Telegram

Sign in at `/admin#telegram`. The website chat button is hidden by default. Preview the personal or business username you control before publishing. Telegram profile phone visibility is a separate setting in Telegram. Bot pairing does not automatically publish any username.

To receive private alerts, create a dedicated bot via [BotFather](https://t.me/BotFather). Enter the token only in the HTTPS admin screen, open its pairing link in your own Telegram account and tap Start. Within 10 minutes choose Verify & send test. No other integration should be consuming the bot's updates. The test and notifications contain an admin link and no client details. A failed notification never discards an enquiry. Disconnect to stop alerts and revoke an exposed token via BotFather.

The server stores settings separately from enquiries. It encrypts bot credentials in private Blob storage with a key derived from the production signing secret. Reconnect the bot after rotating that secret. Only the published username is returned by the public Telegram link endpoint. Changes may be cached for one minute.

## Browser checks

Build first. Tests use the production preview on 127.0.0.1 port 4179. The desktop and laptop projects use installed Chrome and Edge locally. CI uses Playwright Chromium.

```sh
npx playwright install webkit firefox
npm test
```

Use `npm test -- --project=desktop` for a quick Chrome run. The suite checks navigation, responsive layout, product demos, form validation and delivery, the Instagram destination and project link attributes. Tests intercept form submissions before they reach the network. No live orders, email or customer data are needed.
