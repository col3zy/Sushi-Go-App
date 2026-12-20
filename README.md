# Sushi Go Scorekeeper

A mobile-first scorekeeper for the **original Sushi Go** card game. It uses original card illustrations and keeps games in local browser storage. There is no account, backend, or external gameplay request.

## Run locally

Use Node.js 24 LTS and npm:

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

`npm run build` type-checks the code and writes the production site to `dist/`. `npm run preview` serves that build for local verification. The service worker runs only in production builds; use the preview at `http://localhost:4173` on your computer to check it. Scoring follows the [original Gamewright rulebook](https://gamewright.com/gamewright/pdfs/Rules/SushiGoTM-RULES.pdf).

## Host on GitHub Pages

**The site is public; the repository can stay private.** Publishing Pages from a private personal repository requires GitHub Pro. Anyone with the URL can use or copy the app. The app has no analytics and does not upload player names or games. [GitHub logs IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) when visitors connect to Pages.

1. Pick a hostname you control and will use **only for this app**, such as `sushi.example.com`. A path on `col3zy.github.io` shares browser storage with other projects on that hostname and is not supported for deployment.
2. [Verify the domain in your GitHub account](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Once the app and deployment workflow are on `main`, open the repository’s **Settings → Pages**, set **Source** to **GitHub Actions**, and add the custom hostname. Follow [GitHub’s DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site): use an explicit CNAME for the chosen subdomain pointing to `col3zy.github.io` (no repository path or wildcard). Turn on **Enforce HTTPS** once the certificate is ready.
3. In **Settings → Secrets and variables → Actions → Variables**, add `PAGES_HOSTNAME` with the exact custom hostname (no scheme or path). Under **Actions → Deploy to GitHub Pages**, choose **Run workflow** on `main`. The workflow checks the Pages settings, runs the tests, and rejects unexpected files before uploading the build. Repeat the workflow to publish updates.
4. Open your custom HTTPS URL in Safari and follow the installation steps below. The published build will not open games or create saves on another origin. If you have existing saves at another address, export there first and import on the new site; the move does not erase the old copy.

Never put exported backups or other private files in `public/` or commit them to the repository. Unpublishing the site does not remove copies that visitors already installed or cached. If the app itself must stay private, use the Tailscale option below instead.

## Install on iPhone

1. Use the GitHub Pages deployment URL or serve the **contents of `dist/`** at another stable HTTPS URL. If you want no public URL, one option is to serve the production preview on your computer and use [Tailscale Serve](https://tailscale.com/kb/1312/serve) to expose port `4173` over HTTPS only within your tailnet. With both devices signed in to that tailnet, run `npm run preview`, then `tailscale serve 4173`, and use the HTTPS URL it prints. Keep the computer running for installation and updates. You do not need an App Store submission.
2. Open that URL in Safari. From the Share menu, choose **Add to Home Screen**. Enable **Open as Web App** if Safari offers it.
3. Open the installed app while connected and wait for **Ready for offline play** on the home screen. Do this in the installed app even if Safari already showed the message.
4. Turn on Airplane Mode and make sure Wi‑Fi is off. Close and reopen the Home Screen app. Try creating or resuming a game, entering cards, and opening the scoreboard.

Opening a file from the Files app or using plain `http://` with your computer’s LAN IP does not provide full offline PWA support. The local preview is for checking the production build, not a public production server.

## Keep score

- Start a game, then select each player and tap their cards. Remove individual cards from their tray or use **Undo**.
- Link each Wasabi to the Nigiri it held in the physical game. Scoring does not infer a pairing from tap order.
- Complete the round to see everyone’s breakdown. Use **Scoreboard** to review and edit rounds, change the round plan, or end the game. Pudding adjustments are applied only once the game is ended.
- In **Game history**, export a JSON backup before clearing Safari data, changing the install URL, or switching devices. Import adds valid games without overwriting existing games with matching IDs. Browser storage may be cleared or evicted, and Safari and the installed app can have separate storage.
