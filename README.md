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
