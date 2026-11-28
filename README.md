# CHĀO — Arquitectura esencial

Website for **CHĀO Arquitectura**, an architecture & interior design studio in Santa Cruz de la Sierra, Bolivia ([@chao_arquitectura](https://www.instagram.com/chao_arquitectura/)).

Static site — no build step. `index.html`, `styles.css`, `main.js`, with GSAP + ScrollTrigger and Lenis from jsDelivr.

## Concept
"Luz, materia, tiempo." Scrolling the page walks through one day of light in Santa Cruz (06:00 → 19:00): a daylight rail tracks the hour, the page warms toward dusk, and the header shows the live Santa Cruz time and the real sun elevation over the city.

## Run locally
```bash
npx serve .
```

## Deploy
Deployed on Vercel as a static project (`vercel.json` holds headers).

## Content to replace
- **Photography**: currently free Unsplash images as placeholders. Swap the `images.unsplash.com` URLs for the studio's own project photos.
- **Project names** other than *Playa Turquesa* (Interior Equipetrol, Cabaña del Monte, Casa Urubó) are placeholders inferred from Instagram posts.
- **Contact**: the project form copies the message and opens an Instagram DM. Add an email/WhatsApp number or a form backend if preferred.
