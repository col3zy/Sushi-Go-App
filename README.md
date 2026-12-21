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

1. Once the workflow is on `main`, open the repository’s [Settings → Pages](https://github.com/col3zy/Sushi-Go-App/settings/pages) in a browser. Set **Source** to **GitHub Actions** and leave **Custom domain** empty. Enable **Enforce HTTPS** if it is not already enabled. No workflow template, DNS setup, or repository variable is needed.
2. Open [Deploy to GitHub Pages](https://github.com/col3zy/Sushi-Go-App/actions/workflows/pages.yml), select **Run workflow** on `main`, and wait for it to succeed. The workflow checks the Pages settings, runs the tests, and rejects unexpected files before uploading the build. Run it again to publish updates.
3. Open [https://col3zy.github.io/Sushi-Go-App/](https://col3zy.github.io/Sushi-Go-App/) in Safari and follow the installation steps below. If you have saves at another address, export there first and import at the new URL.

Other projects you publish on `col3zy.github.io` share this app’s browser storage even if they use different paths. Only host code you trust on that hostname. Never put exported backups or other private files in `public/` or commit them to the repository. Unpublishing the site does not remove copies that visitors already installed or cached. If the app itself must stay private, use the Tailscale option below instead.

## Install on iPhone

1. Use the GitHub Pages deployment URL or serve the **contents of `dist/`** at another stable HTTPS URL. If you want no public URL, one option is to serve the production preview on your computer and use [Tailscale Serve](https://tailscale.com/kb/1312/serve) to expose port `4173` over HTTPS only within your tailnet. With both devices signed in to that tailnet, run `npm run preview`, then `tailscale serve 4173`, and use the HTTPS URL it prints. Keep the computer running for installation and updates. You do not need an App Store submission.
2. Open that URL in Safari. From the Share menu, choose **Add to Home Screen**. Enable **Open as Web App** if Safari offers it.
3. Open the installed app while connected and wait for **Ready for offline play** on the home screen. Do this in the installed app even if Safari already showed the message.
4. Turn on Airplane Mode and make sure Wi‑Fi is off. Close and reopen the Home Screen app. Try creating or resuming a game, entering cards, and opening the scoreboard.

Opening a file from the Files app or using plain `http://` with your computer’s LAN IP does not provide full offline PWA support. The local preview is for checking the production build, not a public production server.

## Keep score

- Start a game and tap the first player's cards. Use **Next player** to move through the trays, or tap a player tab to jump back. Remove individual cards from the tray or use **Undo**.
- Link each Wasabi to the Nigiri it held in the physical game. Scoring does not infer a pairing from tap order.
- On the last player, tap **Complete round** to see everyone's breakdown. Tap **Edit round** on the summary to fix a missed card, or select any completed round in the **Scoreboard** to edit it later, even after ending the game. Corrections are saved and scores are recalculated automatically. Use the scoreboard to change the round plan or end the game; pudding adjustments apply only once the game is ended.
- In **Game history**, export a JSON backup before clearing Safari data, changing the install URL, or switching devices. Import adds valid games without overwriting existing games with matching IDs. Browser storage may be cleared or evicted, and Safari and the installed app can have separate storage.

### End-game card insights

**Cards & conversation** on the final results shows each player's favourite (most collected) card and highest/lowest points per collected card, including ties. Chopsticks is excluded from most/least impactful highlights, but remains in favourites and card tables. Expand **All card counts & points** for counts, total points, and averages across completed rounds. Tables default to average points per card, highest first. Tap the card name, count, points, or points-per-card column heading to sort all players' card tables together; tap the same heading again to reverse the order. Cards with no average stay at the bottom. Existing saved games work too, and editing a round recalculates the insights.

Impact uses earned points, not hypothetical points from removing a card. Incomplete sets and unused Wasabi count towards averages; sets still score within each round. Nigiri receives its base value and Wasabi receives the extra bonus. Maki points and averages combine all roll types, with each type's count shown separately. For impact comparisons only, Pudding uses **(final pudding points + 6) / puddings collected**, normalizing a -6 penalty to zero before dividing. The card tables and final scores retain actual, unnormalized points. With zero puddings there is no per-card average. Uncollected cards are excluded from highlights. Chopsticks reflects only recorded end-of-round cards, not swaps made during play, so zero points does not imply zero strategic value.
