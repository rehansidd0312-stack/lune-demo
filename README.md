# Lune — demo salon website with an AI receptionist

The real, working version of "Version 2" from the design board. Lune is a **made-up salon** and the page says so (DEMO band, sample prices, AI-generated photos, no fake reviews).

## Run it

```powershell
cd "H:\NOVARYX HUB\demo-salon"
npm install
npm start
```

Open http://localhost:4173.

## Switch on the live AI

Without Claude credentials, the chat still works, but with short scripted answers, and it says so in the chat. To get the real receptionist, sign in once:

```powershell
ant auth login
```

Or set an API key from the Claude Console (console.anthropic.com) in a `.env` file next to `server.mjs`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

`.env` is in `.gitignore`. Never commit it or paste the key anywhere else.

> If Claude Code warns that its own `/login` is expiring or has ended, run `/login` first. Otherwise Claude Code can switch to the Console sign-in above without asking, and bill the conversation to that Console account.

## Put it online (Render, free)

Live now at https://lune-demo.onrender.com. Pushing to `main` redeploys it automatically in about 30 seconds. If a change doesn't show up, open the service in Render and click **Manual Deploy → Deploy latest commit**.

First-time setup, for reference:

1. On render.com, sign up with GitHub and allow Render to see the `lune-demo` repo.
2. New → Blueprint → pick `lune-demo`. Render reads `render.yaml`.
3. When it asks for `ANTHROPIC_API_KEY`, paste the key. It stays in Render, never in the repo.
4. Deploy. The link looks like `https://lune-demo-xxxx.onrender.com`.

The free plan sleeps after 15 minutes without visits; the first visit after that takes about 30–60 seconds. Bookings reset whenever it sleeps or redeploys.

Spending guards: 40 messages per visitor per 15 minutes, and at most `LUNE_DAILY_CHAT_LIMIT` (300) AI replies a day for the whole site; after that the chat uses scripted answers until the next day. Change either in Render → Environment.

## How it works

| File | What it does |
|---|---|
| `data/salon.json` | The **only** source of business facts: services and prices (EN + AR), hours, staff, policies, FAQ. For a client, replace this file. |
| `server.mjs` | Serves the page, `POST /api/chat` (streamed), `GET /api/slots`. 40 messages per visitor per 15 minutes. |
| `lib/receptionist.mjs` | The Claude conversation: model `claude-haiku-5-5` (change with `LUNE_MODEL` in `.env`), effort `low`, streamed, three tools (check times, book, hand over to a person). It answers only from `salon.json` and in the client's language. |
| `lib/calendar.mjs` | Demo calendar with made-up busy times. Bookings live in memory and reset on restart. For a real client, swap this for their booking tool (e.g. Fresha). |
| `public/` | The page: `index.html`, `styles.css`, `app.js`, photos, brand fonts. |

Notes:

- **Model:** Claude Haiku 5.5 by default ($0.10 / $0.50 per million tokens), roughly 0.2 US cents per chat message. For a stronger model when filming a demo, set `LUNE_MODEL=claude-sonnet-5-5` in `.env` (about 20x the cost per message). On Sonnet or Opus, server-side refusal fallbacks switch on automatically; Haiku has none.
- **Cost:** the per-visitor limit (40 messages per 15 minutes) keeps a public demo from running up a bill. Watch spend in the Claude Console under Usage.
- **The Messages API, not Managed Agents.** The three tools are tiny local functions, so the loop runs in `server.mjs`. Managed Agents (Anthropic hosts the loop) is an option later, for v2 (WhatsApp/Instagram).

## Before showing it to an owner

- Arabic text needs a native-speaker check.
- Map and Instagram/TikTok links are placeholders.
- Scroll effects use CSS scroll timelines in Chrome/Edge; Safari/Firefox get a simpler fade-in.
- To make a client's site: change `data/salon.json`, the photos, the name in `index.html`, and the words in `public/app.js` (`T`, `NIGHT`).
