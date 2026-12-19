# Girish Pawar — portfolio

Static site, no build step. Serve the folder over http (GitHub Pages works as is). Opening index.html straight from disk (file://) works, except the on-device model, which needs http(s).

- `index.html`, `style.css`, `script.js` — the whole site
- Pages (Chat, Projects, About, Contact) switch by URL hash, e.g. `#/projects`. The old `aboutme.html`, `projects.html` and `contact.html` redirect to them.
- Edit the `KB`, `EXP`, `SK`, `CE` arrays at the top of `script.js`: the chat answers and the pages update together.
- Questions not covered by `KB` go to a small on-device model (Transformers.js 3.7.6, SmolLM2-360M-Instruct) after the visitor agrees to a one-time download. Change `MODEL` in `script.js` to swap it.
- Contact form uses EmailJS; the visit counter uses a Google Apps Script web app.

MIT licensed.
