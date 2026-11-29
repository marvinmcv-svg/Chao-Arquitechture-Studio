# CHĀO — Arquitectura esencial

Website for **CHĀO Arquitectura**, an architecture & interior design studio in Santa Cruz de la Sierra, Bolivia ([@chao_arquitectura](https://www.instagram.com/chao_arquitectura/)).

Static site with no build step: `index.html`, `styles.css`, `main.js`, using GSAP + ScrollTrigger and Lenis from jsDelivr.

## Media
All photos and videos in `/media` are the studio's own work, taken from its Instagram posts and optimized for the web:
- images: `name.jpg` (max 1600px) and `name-s.jpg` (max 800px)
- videos: silent H.264 loops (`name.mp4`), with the matching `.jpg` used as poster

Source posts: Playa Turquesa (De-c0atkcYW, DZ6CnY_JkXn), interior design (DawEmpYkeUb), "Materializando" (DajgIDTEZmY), terrace (DZq1ai6ETHQ), Guapurú (DGcGRT0IdMr, DCCprFovAku, DAEwzv-PUA5), site and studio work (DC-OC9Qvlve), Las Cruces sketch (C_bnD4yPsrY), renders (DBfAqwSP0FO, DAcCIZTPM7U).

Higher-resolution originals (especially for Playa Turquesa, whose Instagram covers are 720px) can be dropped into `/media` under the same file names.

## Concept
Layout and typography follow the brief's reference (dark warm palette, Instrument Serif / Inter Tight / Geist Mono, giant wordmark, numbered chapters). The header meter counts the drawing scale down from 1:1000 to 1:1 as you scroll, ending at "1:1 · Construido".

## Run locally
```bash
npx serve .
```

## Contact form
The form copies the request to the clipboard and opens an Instagram DM. Swap in an email or WhatsApp endpoint if preferred.

## Alero — AI receptionist
Chat + voice receptionist (bottom-right of every page, and "Preguntar a Alero" in the contact section).
- **Knowledge:** answers only from `data/knowledge.js` (facts published by the studio). Unknown facts (fees, address, phone, hours, team) are never invented; Alero hands off to Instagram DM. **Edit this file to teach Alero new projects or facts.**
- **Model:** NVIDIA `nvidia/nemotron-3-ultra-550b-a55b` via `api/chat.js` (Vercel Edge Function). The key lives only in the Vercel env var `NVIDIA_API_KEY` (sensitive). Set `CONCIERGE_THINKING=1` to enable reasoning (slower).
- **Voice:** browser speech recognition + speech synthesis, barge-in, screen wake lock; falls back to text where unsupported.
- **Project request:** 6-step guided intake inside the chat → read-back → single confirmation → message copied + Instagram DM opened.
- **Safety:** input validation, same-origin check, per-IP rate limit (`RATE_LIMIT_MAX`, default 40 / 10 min), prompt-injection rules, no key in the browser.
- **Diagnostics:** `GET /api/chat?k=<CONCIERGE_TEST_TOKEN>&q=<question>` returns a JSON answer for live checks.

## Tests
```bash
npm install
npm test
```
Playwright runs the site and the real `/api/chat` handler against a mock NVIDIA upstream, on desktop and mobile (Pixel 7): page health, media, scroll interactions, forms, accessibility, layout at 360–1920 px, reduced motion, key safety, and Alero's conversations (streaming, project cards, handoff, intake, voice, language switching, outages, persistence). Screenshots land in `test-results/screens/`.

Local dev server (mock AI): `npm run dev` → http://localhost:4400. Use the real model locally with `LIVE=1 NVIDIA_API_KEY=... npm run dev`.
