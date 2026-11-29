/*
 * Builds the static pages of the CHĀO website from one shared layout.
 *   node scripts/build.mjs
 * Output (committed, served as-is by Vercel with cleanUrls):
 *   index.html, proyectos.html, proyectos/<id>.html, estudio.html, metodo.html,
 *   contacto.html, 404.html, sitemap.xml, robots.txt
 */
import { writeFile, mkdir, access } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PROJECTS, HERO, DAY, MATERIALS, STEPS, SERVICES, FAQ, REELS } from "./content.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://chao-arquitectura.vercel.app";
const IG = "https://www.instagram.com/chao_arquitectura/";
const V = "6"; // asset version, bump to bust caches
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const exists = async f => access(ROOT + f).then(() => true, () => false);

/* ---------- media snippets ---------- */
const SMALL = new Map(); // name -> [smallWidth, fullWidth]
async function scanSmall() {
  const names = new Set([...PROJECTS.flatMap(p => [p.cover, ...p.gallery.map(g => g.name)]), ...HERO.flatMap(h => [h.name, h.mobile].filter(Boolean)), ...DAY.map(d => d.name), ...MATERIALS.map(m => m.img), ...STEPS.map(s => s.img), ...SERVICES.map(s => s.img), ...REELS.map(r => r[0])]);
  for (const n of names) if (await exists(`media/${n}-s.jpg`)) SMALL.set(n, [jpegWidth(ROOT + `media/${n}-s.jpg`), jpegWidth(ROOT + `media/${n}.jpg`)]);
}
// Real pixel widths, so the browser never picks a file thinking it is bigger than it is.
const srcset = n => SMALL.has(n) ? ` srcset="/media/${n}-s.jpg ${SMALL.get(n)[0]}w, /media/${n}.jpg ${SMALL.get(n)[1]}w"` : "";
function jpegWidth(file) {
  const b = readFileSync(file);
  for (let i = 2; i < b.length;) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return b.readUInt16BE(i + 7);
    i += 2 + len;
  }
  throw new Error("no JPEG size in " + file);
}
function picture(n, alt, { sizes = "100vw", lazy = true, cls = "", priority = false } = {}) {
  return `<img${cls ? ` class="${cls}"` : ""} src="/media/${n}.jpg"${srcset(n)} sizes="${sizes}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""} decoding="async"${priority ? ' fetchpriority="high"' : ""} />`;
}
const video = (n, alt = "") => `<video class="js-video" muted loop playsinline preload="none" poster="/media/${n}.jpg" data-src="/media/${n}.mp4"${alt ? ` aria-label="${esc(alt)}"` : ' aria-hidden="true"'}></video>`;
const media = (m, sizes) => m.kind === "vid" ? video(m.name, m.alt) : picture(m.name, m.alt, { sizes });

/* ---------- shared layout ---------- */
const NAV = [["/proyectos", "Proyectos"], ["/estudio", "Estudio"], ["/metodo", "Método"], ["/contacto", "Contacto"]];
const logo = `<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 36V14a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v22h-9V16a3 3 0 0 0-3-3h-8a3 3 0 0 0-3 3v20z" fill="currentColor"/></svg>`;
const navLinks = path => NAV.map(([h, l]) => `<a href="${h}"${path === h || path.startsWith(h + "/") ? ' aria-current="page"' : ""}>${l}</a>`).join("\n      ");

function layout({ path, title, description, body, ogImage = "terraza-pergola", home = false, bodyClass = "" }) {
  const full = title ? `${title} — CHĀO Arquitectura` : "CHĀO — Arquitectura esencial · Santa Cruz, Bolivia";
  const url = SITE + (path === "/" ? "/" : path);
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${esc(full)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#111110" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="CHĀO Arquitectura" />
  <meta property="og:title" content="${esc(full)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/media/${ogImage}.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <script>document.documentElement.classList.add("js");try{if(sessionStorage.getItem("chao:seen"))document.documentElement.classList.add("seen")}catch(e){}</script>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,900&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css?v=${V}" />
</head>
<body class="${["page", bodyClass, home ? "is-home" : ""].filter(Boolean).join(" ")}">
  <a class="skip" href="#main">Saltar al contenido</a>
${home ? `  <div class="loader" aria-hidden="true">
    <div class="loader__mark"><span>C</span><span>H</span><span>Ā</span><span>O</span></div>
    <div class="loader__meta mono"><span>Escala 1:<b class="loader__count">1000</b></span><span>Santa Cruz — Bolivia</span></div>
    <div class="loader__bar"><i></i></div>
  </div>
` : ""}  <div class="cursor" aria-hidden="true"><span class="cursor__label mono">Ver</span></div>

  <header class="top">
    <a class="top__brand" href="/" aria-label="CHĀO Arquitectura, inicio">
      ${logo}
      <span class="mono">CHĀO<br />Arquitectura</span>
    </a>
    <div class="top__place mono">Santa Cruz — Bolivia<br />Arquitectura · Interiorismo</div>
    <nav class="top__nav mono" aria-label="Principal">
      ${navLinks(path)}
    </nav>
    <div class="top__live mono">
      <span>Ahora: <b class="js-scale">1:1000</b></span>
      <span>Santa Cruz, <b class="js-clock">--:--</b></span>
    </div>
    <button class="top__menu mono" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  </header>

  <div class="menu" id="menu" hidden>
    <nav aria-label="Menú móvil">
      <a href="/"${path === "/" ? ' aria-current="page"' : ""}><small class="mono">00</small>Inicio</a>
      ${NAV.map(([h, l], i) => `<a href="${h}"${path === h || path.startsWith(h + "/") ? ' aria-current="page"' : ""}><small class="mono">0${i + 1}</small>${l}</a>`).join("\n      ")}
    </nav>
    <div class="menu__foot mono">
      <a href="${IG}" target="_blank" rel="noopener">Instagram ↗</a>
      <button type="button" data-open-tato>Hablar con Tato ●</button>
    </div>
  </div>

  <main id="main">
${body}
  </main>

  <footer class="foot">
    <div class="foot__cta">
      <p class="serif">¿Tienes un terreno<br /><em>o un espacio?</em></p>
      <a class="btn btn--light" href="/contacto">Iniciar un proyecto <span>→</span></a>
    </div>
    <div class="foot__row mono">
      <div>CHĀO Arquitectura<br /><span class="muted">Santa Cruz de la Sierra, Bolivia</span></div>
      <nav class="foot__nav" aria-label="Pie de página">
        <a href="/">Inicio</a>${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}
      </nav>
      <div><a href="${IG}" target="_blank" rel="noopener" class="ulink">Instagram ↗</a><br /><button type="button" class="ulink" data-open-tato>Hablar con Tato</button><br /><a href="#main" class="ulink js-top">Volver arriba ↑</a></div>
      <div class="muted">© <span class="js-year">2026</span> CHĀO<br />Fotografía y video: CHĀO</div>
    </div>
    <div class="foot__word" aria-hidden="true"><span>C</span><span>H</span><span>Ā</span><span>O</span></div>
  </footer>

  <!-- ============ TATO · AI RECEPTIONIST ============ -->
  <div id="tato" class="tato" data-state="idle">
    <button class="tato__launcher" type="button" aria-expanded="false" aria-controls="tato-panel">
      <span class="tato__orb" aria-hidden="true"><i></i></span>
      <span class="tato__launchtext"><b>Tato</b><span class="mono">Recepción · voz o texto</span></span>
    </button>
    <section class="tato__panel" id="tato-panel" role="dialog" aria-label="Tato, recepción de CHĀO" hidden>
      <header class="tato__head">
        <span class="tato__orb" aria-hidden="true"><i></i></span>
        <div class="tato__title"><b>Tato</b><span class="mono tato__status" aria-live="polite">Recepción · en línea</span></div>
        <button class="tato__lang mono" type="button">EN</button>
        <button class="tato__tts" type="button" aria-pressed="false" aria-label="Respuestas por voz">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
        <button class="tato__close" type="button" aria-label="Cerrar">✕</button>
      </header>
      <div class="tato__log" role="log" aria-live="polite"></div>
      <div class="tato__chips"></div>
      <form class="tato__form" autocomplete="off">
        <button class="tato__mic" type="button" aria-pressed="false" aria-label="Hablar con Tato">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
        <input class="tato__input" name="q" maxlength="600" placeholder="Escribe o habla con Tato…" aria-label="Mensaje para Tato" />
        <button class="tato__send" type="submit" aria-label="Enviar">→</button>
      </form>
      <p class="tato__note mono">IA · responde con datos publicados por CHĀO</p>
    </section>
  </div>

  <script src="/main.js?v=${V}" defer></script>
  <script type="module" src="/concierge.js?v=${V}"></script>
</body>
</html>
`;
}

const chapter = (n, label, scale) => `<div class="chapter mono"><span>${n} · ${label}</span><span>${scale}</span></div>`;
const projCard = (p, cls = "", sizes = "(max-width: 720px) 100vw, 50vw") => `
        <a class="proj ${cls}" href="/proyectos/${p.id}" data-cursor="Ver" data-tags="${p.tags.join(" ")}">
          <figure class="proj__media rv-img">${p.coverVideo ? video(p.cover) : picture(p.cover, p.heroAlt, { sizes })}<span class="proj__view mono">Ver proyecto →</span></figure>
          <div class="proj__info">
            <p class="mono muted"><b>${p.n}</b> ${esc(p.kicker)}</p>
            <h3><span class="tracked">${esc(p.short)}</span></h3>
          </div>
        </a>`;

/* =================================================================== HOME */
// A cover-fit slide is as wide as the viewport or, on tall screens, wider: tell the browser so it fetches the full file.
const HERO_SIZES = "max(100vw, 100svh)";
function heroSlide(h, i) {
  const img = picture(h.name, h.alt, { sizes: HERO_SIZES, lazy: i > 0, cls: i === 0 ? "is-on" : "", priority: i === 0 });
  if (!h.mobile) return img;
  const src = SMALL.has(h.mobile) ? `/media/${h.mobile}-s.jpg ${SMALL.get(h.mobile)[0]}w, /media/${h.mobile}.jpg ${SMALL.get(h.mobile)[1]}w` : `/media/${h.mobile}.jpg`;
  // alt stays on the <img>; on phones the portrait shot replaces the landscape one
  return `<picture><source media="(max-aspect-ratio: 1/1)" srcset="${src}" sizes="${HERO_SIZES}" />${img}</picture>`;
}
function home() {
  const featured = ["playa-turquesa", "interiorismo", "guapuru", "terraza", "materializando", "vivienda-render"].map(id => PROJECTS.find(p => p.id === id));
  const body = `
    <!-- HERO -->
    <section class="hero" data-scale="1:1000">
      <div class="hero__media">
        ${HERO.map(heroSlide).join("\n        ")}
      </div>
      <div class="hero__shade"></div>
      <div class="hero__content">
        <h1 class="hero__title serif">
          <span class="line"><span>Arquitectura</span></span>
          <span class="line"><span>esencial.</span></span>
        </h1>
        <div class="hero__intro">
          <p class="lead">Proyectamos casas e interiores con pocas cosas, bien resueltas: luz, materia y una junta perfecta. Desde Santa Cruz de la Sierra.</p>
          <div class="hero__ctas mono">
            <a href="/proyectos" class="ulink">Ver proyectos</a>
            <a href="/contacto" class="ulink">Iniciar un proyecto</a>
          </div>
        </div>
      </div>
      <div class="hero__meta mono">
        <div class="hero__where">Dibujado hasta 1:1<br />Obra en Santa Cruz</div>
        <div class="hero__coords">17.7833° S<br />63.1821° O</div>
        <div class="hero__files">
          ${HERO.map((h, i) => `<a href="${h.href}" data-hero="${i}"${i === 0 ? ' class="is-on"' : ""}><b>0${i + 1}</b><span>${h.file}</span><i></i></a>`).join("\n          ")}
        </div>
        <div class="hero__scroll">Desliza ↓<br />1:1000 → 1:1</div>
      </div>
      <div class="hero__word" aria-hidden="true"><span>C</span><span>H</span><span>Ā</span><span>O</span></div>
    </section>

    <!-- 01 MANIFIESTO -->
    <section class="statement pad" data-scale="1:500">
      ${chapter("01 / 07", "Manifiesto", "1:500")}
      <p class="statement__text serif js-words">
        No construimos
        <span class="pill"><img src="/media/pt-fachada-s.jpg" alt="" /></span> cajas.
        Construimos <span class="pill"><img src="/media/terraza-reticula-s.jpg" alt="" /></span> la luz
        que entra en <span class="pill"><img src="/media/pt-corredor-s.jpg" alt="" /></span> ellas.
      </p>
      <div class="statement__grid">
        <div class="statement__copy rv">
          <p class="mono kicker">Hormigón · Piedra · Madera · Luz</p>
          <p class="statement__sub">Una caja clara, rotunda y precisa, abierta de par en par al horizonte. Pocos materiales, honestos, ordenados por la luz del oriente boliviano.</p>
          <a class="ulink mono" href="/estudio">Conoce el estudio →</a>
        </div>
        <figure class="statement__media rv-img">
          ${video("pt-corredor", "Playa Turquesa: corredor en doble altura")}
          <figcaption class="mono"><span>Playa Turquesa · corredor</span><span>CORREDOR.MP4</span></figcaption>
        </figure>
        <div class="statement__quote rv">
          <p class="serif">Los planos se desvanecen.<br /><em>La obra queda.</em></p>
        </div>
      </div>
    </section>

    <!-- 02 PROYECTOS -->
    <section class="projects pad" id="proyectos" data-scale="1:200">
      ${chapter("02 / 07", "Proyectos", "1:200")}
      <header class="sec-head sec-head--row">
        <h2 class="serif rv">Obra<br />seleccionada.</h2>
        <a class="ulink mono" href="/proyectos">Todos los proyectos (${PROJECTS.length}) →</a>
      </header>
      <div class="projects__list">
        ${featured.map((p, i) => projCard(p, i < 2 ? "proj--half" : "proj--third", i < 2 ? "(max-width: 720px) 100vw, 50vw" : "(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw")).join("")}
      </div>
    </section>

    <!-- 03 UN DÍA -->
    <section class="day" data-scale="1:100" aria-label="Un día en Playa Turquesa">
      <div class="day__pin">
        <div class="day__stack">
          ${DAY.map((d, i) => `<img src="/media/${d.name}.jpg" srcset="/media/${d.name}-s.jpg 800w, /media/${d.name}.jpg 1600w" sizes="100vw" alt="${esc(d.alt)}" decoding="async"${i === 0 ? ' class="is-on"' : ""} />`).join("\n          ")}
        </div>
        <div class="day__tint"></div>
        <div class="day__shade"></div>
        <div class="day__ui">
          ${chapter("03 / 07", "Playa Turquesa", "1:100")}
          <h2 class="serif day__title">Un día en<br />Playa Turquesa.</h2>
          <p class="mono day__hint">Desliza para que pase el día ↓</p>
          <div class="day__now">
            <span class="serif day__clock js-dayclock">06:20</span>
            <span class="mono js-daytext">${DAY[0].text}</span>
          </div>
          <div class="day__bar" aria-hidden="true"><i class="js-daybar"></i></div>
          <ol class="day__steps mono">
            ${DAY.map((d, i) => `<li${i === 0 ? ' class="is-on is-cur"' : ""}><b>${String(Math.floor(d.t / 60)).padStart(2, "0")}:${String(d.t % 60).padStart(2, "0")}</b>${d.label}</li>`).join("\n            ")}
          </ol>
          <a class="ulink mono day__link" href="/proyectos/playa-turquesa">Ver el proyecto completo →</a>
        </div>
      </div>
    </section>

    <!-- 04 MÉTODO -->
    <section class="method pad" data-scale="1:50">
      ${chapter("04 / 07", "Método", "1:50")}
      <header class="sec-head sec-head--row">
        <h2 class="serif rv">Arquitectura en<br />cuatro capas.</h2>
        <a class="ulink mono" href="/metodo">Cómo trabajamos →</a>
      </header>
      <ol class="method__grid">
        ${[["obra-terreno", "Lugar", "Leemos el terreno antes de dibujar. Los árboles que ya estaban se quedan; la casa se acomoda a ellos.", "LUGAR.JPG"],
           ["render-cielo", "Forma", "Del croquis a mano al volumen. Losas que vuelan, aleros profundos, cajas que se abren al paisaje.", "FORMA.JPG"],
           ["obra-terrazo", "Materia", "Hormigón visto, piedra, granito, madera. Materiales que envejecen con dignidad en el clima de Santa Cruz.", "MATERIA.JPG"],
           ["pt-azul", "Luz", "La luz es el último material. Rasante en el muro, escondida en el nicho, abierta en el patio.", "LUZ.JPG"]]
          .map(([im, t, d, f], i) => `<li class="mcard rv">
          <figure class="rv-img">${picture(im, "", { sizes: "(max-width: 720px) 50vw, 25vw" })}</figure>
          <span class="mono mcard__file"><b>0${i + 1}</b>${f}</span>
          <h3 class="serif">${t}</h3>
          <p>${d}</p>
        </li>`).join("\n        ")}
      </ol>
    </section>

    <!-- 05 EN OBRA -->
    <section class="reels pad" data-scale="1:20">
      ${chapter("05 / 07", "En obra", "1:20")}
      <header class="sec-head sec-head--row">
        <h2 class="serif rv">Materializando.</h2>
        <p class="mono muted">Detalles de la jornada · desliza →</p>
      </header>
      <div class="reels__track" tabindex="0" aria-label="Videos de obra">
        ${REELS.map(([n, c]) => `<figure class="reel">${video(n)}<figcaption class="mono">${c}</figcaption></figure>`).join("\n        ")}
      </div>
    </section>

    <!-- 06 ESTUDIO -->
    <section class="studio pad" data-scale="1:5">
      ${chapter("06 / 07", "Estudio", "1:5")}
      <blockquote class="voice rv">
        <p class="serif">“Un desarrollo de gran escala donde la conceptualización espacial y el rigor técnico se unen para crear una obra de alto estándar.”</p>
        <footer class="mono">CHĀO · sobre su proyecto de interiorismo, 2026</footer>
      </blockquote>
      <div class="numbers__grid">
        <div class="num"><b class="serif" data-count="4">4</b><span class="mono">Disciplinas: arquitectura, interiorismo, render, obra</span></div>
        <div class="num"><b class="serif" data-count="1">1</b><span class="mono">Equipo de principio a fin</span></div>
        <div class="num"><b class="serif" data-count="100" data-suffix="%">100%</b><span class="mono">Detalles dibujados antes de obra</span></div>
        <div class="num"><b class="serif" data-count="0">0</b><span class="mono">Juntas improvisadas</span></div>
      </div>
      <a class="btn btn--ghost studio__more" href="/estudio">El estudio <span>→</span></a>
    </section>

    <!-- 07 CONTACTO -->
    <section class="contact" data-scale="1:1">
      <figure class="contact__media">${picture("pt-piscina", "Playa Turquesa: la piscina abierta al paisaje")}</figure>
      <div class="contact__shade"></div>
      <div class="contact__inner">
        ${chapter("07 / 07", "Contacto", "1:1 · Construido")}
        <h2 class="serif contact__title">Empecemos<br />en el terreno.</h2>
        <p class="lead">Cuéntanos dónde quieres vivir. Te diremos cómo puede sentirse.</p>
        <div class="contact__ctas">
          <a class="btn btn--light" href="/contacto">Iniciar un proyecto <span>→</span></a>
          <button class="btn btn--ghost" type="button" data-open-tato>Preguntar a Tato <span>●</span></button>
        </div>
        <p class="mono small">Tres pasos, dos minutos. Respondemos en dos días hábiles.</p>
      </div>
    </section>`;
  return layout({ path: "/", home: true, description: "CHĀO es un estudio de arquitectura e interiorismo en Santa Cruz de la Sierra, Bolivia. Dibujamos cada proyecto hasta la escala 1:1.", body });
}

/* ============================================================ PROJECTS INDEX */
function projectsIndex() {
  const filters = [["todos", "Todos"], ["vivienda", "Vivienda"], ["interiorismo", "Interiorismo"], ["obra", "En obra"], ["render", "Croquis y render"]];
  const body = `
    <section class="phead pad" data-scale="1:200">
      ${chapter("Índice", "Proyectos", `${PROJECTS.length} obras`)}
      <h1 class="serif phead__title"><span class="line"><span>Proyectos.</span></span></h1>
      <div class="phead__row">
        <p class="lead">Casas, interiores y croquis. Cada proyecto se dibuja del terreno a la junta y se sigue en obra, jornada a jornada.</p>
        <div class="filters mono" role="group" aria-label="Filtrar proyectos">
          ${filters.map(([k, l], i) => `<button type="button" data-filter="${k}" aria-pressed="${i === 0}">${l}<sup>${k === "todos" ? PROJECTS.length : PROJECTS.filter(p => p.tags.includes(k)).length}</sup></button>`).join("\n          ")}
        </div>
      </div>
    </section>
    <section class="pindex pad pad--tight" data-scale="1:50">
      <div class="pindex__grid">
        ${PROJECTS.map(p => projCard(p, "proj--grid")).join("")}
      </div>
      <ol class="plist mono" aria-label="Lista de proyectos">
        ${PROJECTS.map(p => `<li data-tags="${p.tags.join(" ")}"><a href="/proyectos/${p.id}" data-preview="/media/${p.cover}-s.jpg"><span>${p.n}</span><span class="plist__name">${esc(p.name)}</span><span class="plist__kind">${esc(p.kb.type.es)}</span><span class="plist__year">${esc(p.kb.year)}</span><span>→</span></a></li>`).join("\n        ")}
      </ol>
      <div class="plist__preview" aria-hidden="true"><img alt="" /></div>
    </section>`;
  return layout({ path: "/proyectos", title: "Proyectos", description: "Proyectos de CHĀO Arquitectura: viviendas, interiorismo, croquis y render en Santa Cruz de la Sierra, Bolivia.", body, ogImage: "pt-fachada" });
}

/* ============================================================ PROJECT PAGE */
function projectPage(p, i) {
  const next = PROJECTS[(i + 1) % PROJECTS.length], prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const k = p.kb;
  const facts = [["Tipo", k.type.es], ["Estado", k.status.es], ["Año", k.year], ["Lugar", k.place]];
  const body = `
    <section class="case-hero" data-scale="1:100">
      <div class="case-hero__media">${p.coverVideo ? `<img src="/media/${p.cover}.jpg" alt="${esc(p.heroAlt)}" fetchpriority="high" />` : picture(p.cover, p.heroAlt, { lazy: false, priority: true })}</div>
      <div class="case-hero__shade"></div>
      <div class="case-hero__inner">
        <nav class="crumbs mono" aria-label="Ruta"><a href="/proyectos">Proyectos</a><span>/</span><span aria-current="page">${esc(p.short)}</span></nav>
        <p class="mono case-hero__n">${p.n} / ${String(PROJECTS.length).padStart(2, "0")} · ${esc(p.kicker)}</p>
        <h1 class="serif case-hero__title"><span class="line"><span>${esc(p.name)}</span></span></h1>
      </div>
    </section>

    <section class="case-intro pad" data-scale="1:50">
      ${chapter(p.n, "Memoria", "1:50")}
      <div class="case-intro__grid">
        <h2 class="serif case-intro__title rv">${p.title}</h2>
        <div class="case-intro__text rv">
          <p class="lead">${esc(p.lead)}</p>
          ${p.body.map(t => `<p>${esc(t)}</p>`).join("\n          ")}
        </div>
        <dl class="facts mono rv">
          ${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("\n          ")}
          <div><dt>Publicado</dt><dd><a class="ulink" href="${k.post}" target="_blank" rel="noopener">Instagram ↗</a></dd></div>
        </dl>
      </div>
    </section>

    <section class="gallery pad" data-scale="1:20" aria-label="Galería">
      ${chapter(p.n, "Galería", "1:20")}
      <div class="gallery__grid gallery__grid--${Math.min(p.gallery.length, 6)}">
        ${p.gallery.map((m, j) => `<figure class="gitem gitem--${j % 5} rv-img">${media(m, "(max-width: 720px) 100vw, 50vw")}<figcaption class="mono"><span>${esc(m.alt)}</span><span>${m.cap}</span></figcaption></figure>`).join("\n        ")}
      </div>
    </section>

    <section class="case-quote pad" data-scale="1:5">
      <blockquote class="voice rv"><p class="serif">“${esc(p.quote)}”</p><footer class="mono">CHĀO · ${esc(p.short)}</footer></blockquote>
      <div class="case-cta">
        <a class="btn btn--light" href="/contacto">Iniciar un proyecto así <span>→</span></a>
        <button class="btn btn--ghost" type="button" data-open-tato>Preguntar a Tato <span>●</span></button>
      </div>
    </section>

    <nav class="case-next" aria-label="Más proyectos" data-scale="1:1">
      <a class="case-next__prev mono" href="/proyectos/${prev.id}">← ${esc(prev.short)}</a>
      <a class="case-next__link" href="/proyectos/${next.id}" data-cursor="Siguiente">
        <figure>${picture(next.cover, next.heroAlt, { sizes: "100vw" })}</figure>
        <span class="mono">Siguiente proyecto · ${next.n}</span>
        <span class="serif case-next__name">${esc(next.name)} →</span>
      </a>
    </nav>`;
  return layout({ path: `/proyectos/${p.id}`, title: p.name, description: `${p.name} — ${p.lead}`.slice(0, 300), body, ogImage: p.cover, bodyClass: "is-case" });
}

/* ================================================================== ESTUDIO */
function estudio() {
  const body = `
    <section class="phead pad" data-scale="1:200">
      ${chapter("Estudio", "CHĀO Arquitectura", "Santa Cruz · Bolivia")}
      <h1 class="serif phead__title"><span class="line"><span>Arquitectura</span></span><span class="line"><span><em>esencial.</em></span></span></h1>
      <div class="phead__row">
        <p class="lead">CHĀO es un estudio de arquitectura e interiorismo en Santa Cruz de la Sierra, Bolivia. Un solo equipo acompaña cada proyecto: del croquis en el terreno a la última junta en obra.</p>
      </div>
    </section>

    <section class="split pad pad--tight" data-scale="1:100">
      <figure class="split__media rv-img">${picture("obra-pizarra", "Plantas y volúmenes dibujados en la pizarra del taller", { sizes: "(max-width: 1024px) 100vw, 50vw" })}<figcaption class="mono"><span>El taller</span><span>PIZARRA.JPG</span></figcaption></figure>
      <div class="split__text">
        ${chapter("01", "Manifiesto", "1:100")}
        <ol class="manifesto">
          <li class="rv"><span class="mono">01</span><p class="serif">Pocas cosas, honestas, bien resueltas.</p></li>
          <li class="rv"><span class="mono">02</span><p class="serif">“Dios está en las juntas.” Cada detalle se dibuja antes de llegar a obra.</p></li>
          <li class="rv"><span class="mono">03</span><p class="serif">Una caja clara, rotunda y precisa, abierta de par en par al horizonte.</p></li>
          <li class="rv"><span class="mono">04</span><p class="serif">El terreno manda: los árboles que ya estaban se quedan.</p></li>
        </ol>
      </div>
    </section>

    <section class="materials pad" data-scale="1:20">
      ${chapter("02", "Materia", "1:20")}
      <header class="sec-head sec-head--row">
        <h2 class="serif rv">Seis materiales.<br /><em>Ninguno sobra.</em></h2>
        <p>Los mismos materiales vuelven en cada obra porque funcionan en el clima de Santa Cruz y envejecen con dignidad.</p>
      </header>
      <ul class="materials__grid">
        ${MATERIALS.map((m, i) => `<li class="mat rv"><figure class="rv-img">${picture(m.img, "", { sizes: "(max-width: 720px) 50vw, 33vw" })}</figure><span class="mono mat__n">0${i + 1}</span><h3 class="serif">${m.name}</h3><p>${m.text}</p></li>`).join("\n        ")}
      </ul>
    </section>

    <section class="services pad" data-scale="1:10">
      ${chapter("03", "Servicios", "1:10")}
      <header class="sec-head"><h2 class="serif rv">Lo que hacemos.</h2></header>
      <ol class="services__list">
        ${SERVICES.map(s => `<li class="svc rv" data-img="/media/${s.img}-s.jpg"><span class="mono">${s.n}</span><h3 class="serif">${s.title}</h3><p>${s.text}</p></li>`).join("\n        ")}
      </ol>
    </section>

    <section class="studio pad" data-scale="1:5">
      ${chapter("04", "En cifras", "1:5")}
      <div class="numbers__grid">
        <div class="num"><b class="serif" data-count="4">4</b><span class="mono">Disciplinas: arquitectura, interiorismo, render, obra</span></div>
        <div class="num"><b class="serif" data-count="${PROJECTS.length}">${PROJECTS.length}</b><span class="mono">Proyectos publicados en esta web</span></div>
        <div class="num"><b class="serif" data-count="100" data-suffix="%">100%</b><span class="mono">Detalles dibujados antes de obra</span></div>
        <div class="num"><b class="serif" data-count="0">0</b><span class="mono">Juntas improvisadas</span></div>
      </div>
    </section>

    <section class="contact contact--short" data-scale="1:1">
      <figure class="contact__media">${picture("gua-fachada", "Guapurú entre los árboles")}</figure>
      <div class="contact__shade"></div>
      <div class="contact__inner">
        <h2 class="serif contact__title">Síguenos<br />en obra.</h2>
        <p class="lead">Todo el proceso, jornada a jornada, en Instagram.</p>
        <div class="contact__ctas"><a class="btn btn--light" href="${IG}" target="_blank" rel="noopener">@chao_arquitectura <span>↗</span></a><a class="btn btn--ghost" href="/proyectos">Ver proyectos <span>→</span></a></div>
      </div>
    </section>`;
  return layout({ path: "/estudio", title: "Estudio", description: "CHĀO es un estudio de arquitectura e interiorismo en Santa Cruz de la Sierra, Bolivia: manifiesto, materiales y servicios.", body, ogImage: "obra-pizarra" });
}

/* =================================================================== MÉTODO */
function metodo() {
  const body = `
    <section class="phead pad" data-scale="1:500">
      ${chapter("Método", "Del terreno a la junta", "1:500 → 1:1")}
      <h1 class="serif phead__title"><span class="line"><span>El detalle</span></span><span class="line"><span><em>tiene escala.</em></span></span></h1>
      <div class="phead__row"><p class="lead">Dibujamos cada proyecto desde el terreno hasta la junta. Cuando llega a obra, no queda nada por improvisar.</p></div>
    </section>

    <section class="scale pad pad--tight" data-scale="1:200">
      <ol class="scale__list">
        <li><b class="serif">1:500</b><span>Emplazamiento<br /><em class="muted">el sol, el viento, el árbol</em></span></li>
        <li><b class="serif">1:100</b><span>Planta y volumen<br /><em class="muted">cómo se vive</em></span></li>
        <li><b class="serif">1:50</b><span>Cortes<br /><em class="muted">alturas, aleros, sombra</em></span></li>
        <li><b class="serif">1:20</b><span>Detalle constructivo<br /><em class="muted">cada encuentro, resuelto</em></span></li>
        <li class="is-final"><b class="serif">1:1</b><span>La obra<br /><em>dibujada antes de existir</em></span></li>
      </ol>
    </section>

    <section class="process pad" id="proceso" data-scale="1:50">
      ${chapter("01", "Proceso", "1:50")}
      <div class="process__grid">
        <header class="sec-head process__head">
          <h2 class="serif">Cinco pasos,<br />una escala: 1:1.</h2>
          <p>Del primer croquis en el terreno a la entrega de llaves. Siempre sabes en qué punto está tu proyecto y qué decisión sigue.</p>
          <figure class="process__preview"><img class="js-step-img" src="/media/${STEPS[0].img}.jpg" alt="" /></figure>
        </header>
        <ol class="steps">
          ${STEPS.map((s, i) => `<li data-img="/media/${s.img}.jpg"${i === 0 ? ' class="is-on"' : ""}><span class="mono">${s.n}</span><div><h3 class="serif">${s.title}</h3><p>${s.text}</p><figure class="steps__img">${picture(s.img, "", { sizes: "100vw" })}</figure><span class="mono muted">Escala ${s.scale}</span></div></li>`).join("\n          ")}
        </ol>
      </div>
    </section>

    <section class="obra pad" data-scale="1:20">
      ${chapter("02", "En obra", "1:20")}
      <header class="sec-head sec-head--row"><h2 class="serif rv">Jornada<br /><em>a jornada.</em></h2><p>La obra se sigue en persona. Cada encofrado, cada piso, cada piedra se revisa contra el dibujo.</p></header>
      <div class="obra__grid">
        <figure class="rv-img">${picture("obra-terreno", "Terreno arbolado con la obra al fondo", { sizes: "(max-width: 720px) 100vw, 33vw" })}<figcaption class="mono"><span>Terreno</span><span>TERRENO.JPG</span></figcaption></figure>
        <figure class="rv-img">${video("obra-encofrado", "Encofrado de hormigón")}<figcaption class="mono"><span>Encofrado</span><span>ENCOFRADO.MP4</span></figcaption></figure>
        <figure class="rv-img">${picture("obra-adoquin", "Colocación de adoquines", { sizes: "(max-width: 720px) 100vw, 33vw" })}<figcaption class="mono"><span>Pavimento</span><span>ADOQUIN.JPG</span></figcaption></figure>
        <figure class="rv-img">${picture("obra-galeria", "Galería cubierta en obra", { sizes: "(max-width: 720px) 100vw, 33vw" })}<figcaption class="mono"><span>Galería</span><span>GALERIA.JPG</span></figcaption></figure>
        <figure class="rv-img">${picture("obra-terrazo", "Piso de granito lavado", { sizes: "(max-width: 720px) 100vw, 33vw" })}<figcaption class="mono"><span>Granito lavado</span><span>TERRAZO.JPG</span></figcaption></figure>
        <figure class="rv-img">${video("mat-voladizo", "Voladizo de hormigón visto")}<figcaption class="mono"><span>Voladizo</span><span>VOLADIZO.MP4</span></figcaption></figure>
      </div>
    </section>

    <section class="faq pad" data-scale="1:5">
      ${chapter("03", "Preguntas frecuentes", "1:5")}
      <div class="faq__grid">
        <h2 class="serif rv">Preguntas<br /><em>frecuentes.</em></h2>
        <div class="faq__list">
          ${FAQ.map(([q, a]) => `<details class="qa"><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join("\n          ")}
          <p class="mono muted faq__more">¿Otra pregunta? <button type="button" class="ulink" data-open-tato>Pregúntale a Tato</button></p>
        </div>
      </div>
    </section>`;
  return layout({ path: "/metodo", title: "Método", description: "Cómo trabaja CHĀO: del croquis en el terreno al proyecto ejecutivo y la obra. Proceso, escalas y preguntas frecuentes.", body, ogImage: "detalle-junta" });
}

/* ================================================================= CONTACTO */
function contacto() {
  const body = `
    <section class="cpage" data-scale="1:1">
      <div class="cpage__media"><img src="/media/pt-ventana.jpg" alt="Playa Turquesa: ventana vertical en un muro de hormigón" /><span class="mono">1:1 · Playa Turquesa</span></div>
      <div class="cpage__main">
        ${chapter("Contacto", "Iniciar un proyecto", "1:1")}
        <h1 class="serif cpage__title"><span class="line"><span>Empecemos</span></span><span class="line"><span><em>en el terreno.</em></span></span></h1>
        <p class="lead">Tres pasos, dos minutos. Respondemos en dos días hábiles.</p>

        <form class="form" novalidate aria-labelledby="form-title">
          <div class="form__top mono">
            <span id="form-title">Solicitud de proyecto</span>
            <span><b class="js-step">01</b> / 03</span>
          </div>
          <div class="form__progress" aria-hidden="true"><i class="js-progress"></i></div>

          <fieldset class="fstep is-on" data-step="1">
            <legend class="serif">¿Dónde imaginas tu proyecto?</legend>
            <label class="field"><span class="mono">Ciudad, zona o terreno</span><input name="lugar" required placeholder="Ej. Urubó, Equipetrol, Samaipata…" /></label>
            <span class="mono small muted">Tipo de proyecto</span>
            <div class="chips">
              <label><input type="radio" name="tipo" value="Vivienda" checked /><span>Vivienda</span></label>
              <label><input type="radio" name="tipo" value="Interiorismo" /><span>Interiorismo</span></label>
              <label><input type="radio" name="tipo" value="Render / visualización" /><span>Render</span></label>
              <label><input type="radio" name="tipo" value="Otro" /><span>Otro</span></label>
            </div>
            <div class="fstep__nav"><button type="button" class="btn btn--light js-next">Siguiente <span>→</span></button></div>
          </fieldset>

          <fieldset class="fstep" data-step="2">
            <legend class="serif">¿Qué escala tiene?</legend>
            <div class="range">
              <output class="serif js-m2">180 m²</output>
              <input type="range" name="m2" min="40" max="1200" step="10" value="180" aria-label="Superficie aproximada en metros cuadrados" />
              <div class="mono small muted range__ends"><span>40 m²</span><span>1.200 m²+</span></div>
            </div>
            <span class="mono small muted">¿Cuándo te gustaría empezar?</span>
            <div class="chips">
              <label><input type="radio" name="cuando" value="Lo antes posible" checked /><span>Ya</span></label>
              <label><input type="radio" name="cuando" value="En 3–6 meses" /><span>3–6 meses</span></label>
              <label><input type="radio" name="cuando" value="Solo explorando" /><span>Explorando</span></label>
            </div>
            <div class="fstep__nav"><button type="button" class="btn btn--ghost js-back"><span>←</span> Atrás</button><button type="button" class="btn btn--light js-next">Siguiente <span>→</span></button></div>
          </fieldset>

          <fieldset class="fstep" data-step="3">
            <legend class="serif">¿Cómo te contactamos?</legend>
            <label class="field"><span class="mono">Nombre</span><input name="nombre" required autocomplete="name" /></label>
            <label class="field"><span class="mono">Email o WhatsApp</span><input name="contacto" required autocomplete="email" /></label>
            <label class="field"><span class="mono">Algo más (opcional)</span><textarea name="nota" rows="2"></textarea></label>
            <div class="fstep__nav"><button type="button" class="btn btn--ghost js-back"><span>←</span> Atrás</button><button type="submit" class="btn btn--light">Enviar <span>→</span></button></div>
            <p class="mono small muted">Al enviar, copiamos tu mensaje y abrimos nuestro Instagram para que lo pegues en un mensaje directo.</p>
          </fieldset>

          <div class="fstep fstep--done" data-step="4">
            <p class="mono">Solicitud <b class="js-ref">CH-0000</b> · Lista</p>
            <p class="serif done__title">Gracias.<br />Ahora, el terreno.</p>
            <p class="muted">Tu mensaje ya está copiado. Pégalo en el chat de Instagram que acabamos de abrir y te respondemos en dos días hábiles.</p>
            <a class="btn btn--light" href="https://ig.me/m/chao_arquitectura" target="_blank" rel="noopener">Abrir Instagram <span>↗</span></a>
          </div>
        </form>

        <div class="cpage__alt">
          <div><span class="mono muted">Mensaje directo</span><a class="serif" href="https://ig.me/m/chao_arquitectura" target="_blank" rel="noopener">@chao_arquitectura ↗</a></div>
          <div><span class="mono muted">Recepción 24/7</span><button class="serif" type="button" data-open-tato>Hablar con Tato ●</button></div>
          <div><span class="mono muted">Estudio</span><p class="serif">Santa Cruz de la Sierra, Bolivia · <span class="js-clock">--:--</span></p></div>
        </div>
      </div>
    </section>`;
  return layout({ path: "/contacto", title: "Contacto", description: "Inicia tu proyecto con CHĀO Arquitectura en Santa Cruz de la Sierra, Bolivia: tres pasos, dos minutos.", body, ogImage: "pt-ventana", bodyClass: "is-contact" });
}

/* ====================================================================== 404 */
function notFound() {
  const body = `
    <section class="nf" data-scale="1:1">
      <figure class="nf__media">${picture("croquis-lascruces", "")}</figure>
      <div class="nf__inner">
        <p class="mono">Error 404 · Escala desconocida</p>
        <h1 class="serif nf__title">Esta página<br /><em>no está en el plano.</em></h1>
        <div class="contact__ctas"><a class="btn btn--light" href="/">Volver al inicio <span>→</span></a><a class="btn btn--ghost" href="/proyectos">Ver proyectos <span>→</span></a></div>
      </div>
    </section>`;
  return layout({ path: "/404", title: "Página no encontrada", description: "Página no encontrada.", body });
}

/* ==================================================================== WRITE */
await scanSmall();
const pages = [["index.html", home()], ["proyectos.html", projectsIndex()], ["estudio.html", estudio()], ["metodo.html", metodo()], ["contacto.html", contacto()], ["404.html", notFound()]];
PROJECTS.forEach((p, i) => pages.push([`proyectos/${p.id}.html`, projectPage(p, i)]));
await mkdir(ROOT + "proyectos", { recursive: true });
for (const [f, html] of pages) await writeFile(ROOT + f, html);

const urls = ["/", "/proyectos", ...PROJECTS.map(p => `/proyectos/${p.id}`), "/estudio", "/metodo", "/contacto"];
await writeFile(ROOT + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u === "/" ? "/" : u}</loc></url>`).join("\n")}\n</urlset>\n`);
await writeFile(ROOT + "robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

/* sanity: every referenced media file exists */
const missing = new Set();
for (const [, html] of pages) for (const m of html.matchAll(/\/media\/([a-z0-9-]+\.(?:jpg|mp4))/g)) if (!(await exists("media/" + m[1]))) missing.add(m[1]);
if (missing.size) { console.error("Missing media:", [...missing]); process.exit(1); }
console.log(`Built ${pages.length} pages.`);
