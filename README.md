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

**A private repository does not make its Pages site private.** On a personal account, publishing Pages from a private repository requires GitHub Pro, and the published app is public. Private Pages access requires an eligible GitHub Enterprise Cloud organization. Only the app files are published; games and player names stay on your device. If the app itself must stay private, use the Tailscale option below instead.

1. Once the app and deployment workflow are on `main`, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
2. Under **Actions → Deploy to GitHub Pages**, choose **Run workflow** on `main`. The workflow runs the scoring tests and deploys only the production `dist/` folder. Run it again manually to publish updates.
3. Use the deployment URL shown in the workflow or Pages settings. For this repository, the default public URL is `https://col3zy.github.io/Sushi-Go-App/`. Open it in Safari and follow the installation steps below.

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
