# Girish Pawar — portfolio

Static site, no build step. The home page is a Claude Code style terminal chat. **About** (profile and projects in one page) and **Contact** use a floating pill nav, sticky section titles, stacking project cards and isometric art. Press `⌘K` / `Ctrl+K` (or `/`) anywhere for search. `#/projects` still works and lands on the Work section of About.

## Deploy on GitHub Pages
1. Push this folder to a repository's `main` branch.
2. **Settings → Pages → Source: GitHub Actions.**
3. Every push runs `.github/workflows/pages.yml`, which publishes the site and bundles the model beside it.

Preview locally: `python3 -m http.server` and open http://localhost:8000 (the model needs http, not `file://`).

## The on-device model
`SmolLM2-360M-Instruct` (q4) starts downloading in the background. The browser caches it, so return visits are fast. Progress shows in the status line under the prompt. With Data Saver, 2G/3G or under 4 GB RAM it is skipped and offered on demand. Add `?nomodel` to the URL to skip it.

The site looks for the model in `./models/` first, then the Hugging Face Hub. The model file is far over GitHub's 100 MB git limit, so it is **not committed**: the workflow runs `node scripts/fetch-model.mjs` at deploy time. To test self-hosting locally, run the same command (it writes to `./models`, which is git-ignored). To swap models, change `ID` in that script and `MODEL` in `script.js`.

## Chat tools (`tools.js`)
Routed by intent, run in the visitor's browser, no API keys: web lookup (Google if configured, otherwise Wikipedia), weather and local time (Open-Meteo), Hacker News headlines, your live GitHub repos, and a calculator. Unmatched questions go to web lookup first; the model then writes the answer from what was found. Add a tool by adding an entry to `T` and a rule in `T.match`.

## Google Search for the chat
Questions that aren't about Girish go to the web. Google has no keyless search, so it is opt-in:
1. Create a [Programmable Search Engine](https://programmablesearchengine.google.com/) set to search the entire web and copy its **Search engine ID**.
2. In Google Cloud, enable *Custom Search API* and create an API key. **Restrict the key to your site's URL (HTTP referrers)**, because it is visible in the page source.
3. Put both values in `config.js`. Free tier: 100 searches a day.

With `config.js` left blank the chat falls back to Wikipedia.

## Editing content
`KB`, `PATH`, `SK`, `CE`, `STATS` and `SUGG` at the top of `script.js` drive the chat answers, the four terminal suggestions and the About page. Isometric scenes are box lists in `iso.js`. The contact form uses EmailJS and the visit counter a Google Apps Script web app.

MIT licensed.
