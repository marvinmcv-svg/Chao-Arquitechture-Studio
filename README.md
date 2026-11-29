# CHĀO — Arquitectura esencial

Website for **CHĀO Arquitectura**, an architecture & interior design studio in Santa Cruz de la Sierra, Bolivia ([@chao_arquitectura](https://www.instagram.com/chao_arquitectura/)).

Multi-page static site, no framework and no runtime dependencies:

| Page | URL | |
|---|---|---|
| Inicio | `/` | hero (5 photos), manifesto, selected work, *Un día en Playa Turquesa*, method, site reels, studio, contact |
| Proyectos | `/proyectos` | filterable index of all projects |
| Proyecto | `/proyectos/<id>` | one case-study page per project (facts, gallery, next project) |
| Estudio | `/estudio` | manifesto, materials, services, numbers |
| Método | `/metodo` | drawing scales, five-step process, site work, FAQ |
| Contacto | `/contacto` | 3-step project request → Instagram DM |

The HTML pages are generated from one shared layout so header, footer and Tato stay identical everywhere:
```bash
npm run build:pages   # node scripts/build.mjs → *.html, proyectos/*.html, sitemap.xml, robots.txt
```
Edit copy and media lists in `scripts/content.mjs` (project facts live in `data/knowledge.js`), then rebuild and commit the generated HTML. Vercel serves the files as-is (`cleanUrls`).

Performance: native scrolling (no smooth-scroll library), one `requestAnimationFrame` scroll loop with cached positions, transform/opacity-only animation, lazy images with `srcset`, and videos that load and play only when on screen.

## Media
All photos and videos in `/media` are the studio's own work, taken from its Instagram posts and optimized for the web:
- images: `name.jpg` (max 1600px) and `name-s.jpg` (max 800px)
- videos: silent H.264 loops (`name.mp4`), with the matching `.jpg` used as poster

Source posts: Playa Turquesa (De-c0atkcYW, DZ6CnY_JkXn), interior design (DawEmpYkeUb), "Materializando" (DajgIDTEZmY), terrace (DZq1ai6ETHQ), Guapurú (DGcGRT0IdMr, DCCprFovAku, DAEwzv-PUA5), site and studio work (DC-OC9Qvlve), Las Cruces sketch (C_bnD4yPsrY), renders (DBfAqwSP0FO, DAcCIZTPM7U).

Higher-resolution originals (especially for Playa Turquesa, whose Instagram covers are 720px) can be dropped into `/media` under the same file names.

## Concept
Layout and typography follow the brief's reference (dark warm palette, Instrument Serif / Inter Tight / Geist Mono, giant wordmark, numbered chapters). The header meter counts the drawing scale down from 1:1000 to 1:1 as you scroll. On the home page, *Un día en Playa Turquesa* pins the screen while scrolling moves the clock from 06:20 to 21:00, crossfading five photos of the house and tinting towards night.

## Run locally
```bash
npm run dev   # http://localhost:4400 (static site + /api/chat with a mock AI)
```

## Contact form
The form on `/contacto` copies the request to the clipboard and opens an Instagram DM. Swap in an email or WhatsApp endpoint if preferred.

## Tato — AI receptionist
Chat + voice receptionist (bottom-right of every page, hidden while the home hero is on screen; also "Preguntar a Tato" / "Hablar con Tato" buttons).
- **Knowledge:** answers only from `data/knowledge.js` (facts published by the studio). Unknown facts (fees, address, phone, hours, team) are never invented; Tato hands off to Instagram DM. **Edit this file to teach Tato new projects or facts.**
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
Playwright runs the site and the real `/api/chat` handler against a mock NVIDIA upstream, on desktop and mobile (Pixel 7): page health, media, scroll interactions, forms, accessibility, layout at 360–1920 px, reduced motion, key safety, and Tato's conversations (streaming, project cards, handoff, intake, voice, language switching, outages, persistence). Screenshots land in `test-results/screens/`.

Local dev server (mock AI): `npm run dev` → http://localhost:4400. Use the real model locally with `LIVE=1 NVIDIA_API_KEY=... npm run dev`.
