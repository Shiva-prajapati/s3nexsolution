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

## Browser checks

Build first. Tests use the production preview on 127.0.0.1 port 4179. The desktop and laptop projects use installed Chrome and Edge locally. CI uses Playwright Chromium.

```sh
npx playwright install webkit firefox
npm test
```

Use `npm test -- --project=desktop` for a quick Chrome run. The suite checks navigation, responsive layout, product demos, form validation and delivery, the Instagram destination and project link attributes. Tests intercept form submissions before they reach the network. No live orders, email or customer data are needed.
