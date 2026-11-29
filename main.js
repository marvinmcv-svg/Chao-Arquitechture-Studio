/* CHĀO — Arquitectura esencial · interactions
 * Performance notes: native scrolling (no smooth-scroll library), one rAF-throttled
 * scroll loop, element positions cached on resize, and only transform/opacity
 * written per frame — no layout reads inside the loop.
 */
(() => {
  "use strict";
  const doc = document.documentElement, body = document.body;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pad = n => String(n).padStart(2, "0");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* blocked */ } } };

  /* ---------------- loader (home, first visit) ---------------- */
  const loader = $(".loader");
  const finishLoading = () => { body.classList.add("loaded"); loader && loader.remove(); };
  if (loader && !doc.classList.contains("seen") && !reduce) {
    const count = $(".loader__count"), t0 = performance.now();
    const step = t => { const p = clamp((t - t0) / 1300); count.textContent = Math.max(1, Math.round(1000 * Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => body.classList.add("loaded"), 1500);
    setTimeout(finishLoading, 2300);
  } else finishLoading();
  store.set("chao:seen", "1");

  /* ---------------- clock, year ---------------- */
  const fmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/La_Paz" });
  const tick = () => $$(".js-clock").forEach(el => (el.textContent = fmt.format(new Date())));
  tick(); setInterval(tick, 20000);
  $$(".js-year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------------- fit giant wordmarks to width ---------------- */
  function fitWords() {
    $$(".hero__word, .foot__word").forEach(el => {
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = "100px";
      const w = [...el.children].reduce((a, c) => a + c.offsetWidth, 0);
      el.style.fontSize = `${Math.floor((100 * avail / w) * 0.97)}px`;
    });
  }
  fitWords();
  document.fonts && document.fonts.ready.then(() => { fitWords(); measure(); });

  /* ---------------- statement word split ---------------- */
  $$(".js-words").forEach(p => {
    [...p.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
        });
        ch.replaceWith(frag);
      } else if (ch.classList && ch.classList.contains("pill")) ch.classList.add("w");
    });
  });

  /* ---------------- reveals, videos, counters (IntersectionObserver) ---------------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -6% 0px" });
  $$(".rv, .rv-img").forEach(el => io.observe(el));

  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
      if (!reduce) { const p = v.play(); p && p.catch(() => {}); }
    } else if (!v.paused) v.pause();
  }), { rootMargin: "150px 0px" });
  $$(".js-video").forEach(v => { v.muted = true; vio.observe(v); });

  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    if (reduce) { el.textContent = to + suf; cio.unobserve(el); return; }
    const step = t => { const p = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suf; p < 1 && requestAnimationFrame(step); };
    el.textContent = "0" + suf; requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: .6 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------------- hero slideshow ---------------- */
  const heroImgs = $$(".hero__media img"), heroLinks = $$("[data-hero]"), heroFiles = $(".hero__files");
  let heroIdx = 0, heroTimer = null;
  const setHero = i => {
    heroIdx = i;
    const im = heroImgs[i]; if (im && im.loading === "lazy") im.loading = "eager";
    heroImgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
    heroLinks.forEach((a, k) => { a.classList.remove("is-on"); if (k === i) { void a.offsetWidth; a.classList.add("is-on"); } });
    const nx = heroImgs[(i + 1) % heroImgs.length]; if (nx) nx.loading = "eager";   // preload the next slide
  };
  const autoHero = () => { clearInterval(heroTimer); heroFiles && heroFiles.classList.remove("is-paused"); if (!reduce) heroTimer = setInterval(() => setHero((heroIdx + 1) % heroImgs.length), 5500); };
  if (heroImgs.length) {
    heroLinks.forEach((a, k) => {
      a.addEventListener("mouseenter", () => { clearInterval(heroTimer); heroFiles.classList.add("is-paused"); setHero(k); });
      a.addEventListener("mouseleave", autoHero);
    });
    setTimeout(() => { heroImgs[1] && (heroImgs[1].loading = "eager"); }, 1200);
    autoHero();
    // pause the slideshow while the hero is off-screen
    new IntersectionObserver(([e]) => (e.isIntersecting ? autoHero() : clearInterval(heroTimer))).observe($(".hero"));
  }

  /* ---------------- scroll loop ---------------- */
  const top = $(".top"), scaleEl = $(".js-scale");
  const scaled = $$("[data-scale]");
  const words = $$(".statement__text .w"), stText = $(".statement__text");
  const scaleItems = $$(".scale__list li"), scaleList = $(".scale__list");
  const heroMedia = $(".hero__media"), heroWord = $(".hero__word"), hero = $(".hero");
  const caseMedia = $(".case-hero__media"), caseHero = $(".case-hero");
  const day = $(".day"), dayImgs = $$(".day__stack img"), daySteps = $$(".day__steps li");
  const dayClock = $(".js-dayclock"), dayText = $(".js-daytext"), dayBar = $(".js-daybar"), dayTint = $(".day__tint");
  const DAY = [[380, "Entrada · primera luz sobre la piedra"], [720, "Fachada · el hormigón bajo el sol"], [990, "Piscina · abierta al horizonte"], [1155, "Nicho · la luz se esconde en el muro"], [1260, "Noche · la casa se vuelve lámpara"]];
  const toClock = m => `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}`;

  let M = {}; // cached absolute positions
  const absTop = el => el.getBoundingClientRect().top + scrollY;
  function measure() {
    M = {
      vh: innerHeight,
      scaled: scaled.map(s => [absTop(s), s.dataset.scale]),
      st: stText ? [absTop(stText), stText.offsetHeight] : null,
      sl: scaleList ? [absTop(scaleList), scaleList.offsetHeight] : null,
      hero: hero ? hero.offsetHeight : 0,
      caseH: caseHero ? caseHero.offsetHeight : 0,
      day: day ? [absTop(day), day.offsetHeight] : null
    };
  }

  let lastY = scrollY, dayIdx = -1, wordN = -1, scaleN = -1, curScale = "", ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, vh = M.vh;
    // header hide/show
    if (top && !body.classList.contains("menu-open")) {
      const dy = y - lastY;
      if (Math.abs(dy) > 4) top.classList.toggle("is-hidden", dy > 0 && y > vh * .6);
      top.classList.toggle("is-scrolled", y > 40);
    }
    lastY = y;
    if (hero) body.classList.toggle("at-hero", y < M.hero * .5);
    // scale meter
    if (scaleEl && M.scaled.length) {
      let cur = M.scaled[0][1];
      for (const [t, s] of M.scaled) if (t < y + vh * .5) cur = s;
      if (cur !== curScale) { curScale = cur; scaleEl.textContent = cur; }
    }
    // hero parallax (transform only)
    if (!reduce && heroMedia && y < M.hero) {
      heroMedia.style.transform = `translate3d(0, ${y * .25}px, 0)`;
      heroWord.style.transform = `translate3d(0, ${y * .35}px, 0)`;
    }
    if (!reduce && caseMedia && y < M.caseH) caseMedia.style.transform = `translate3d(0, ${y * .3}px, 0)`;
    // statement words
    if (M.st && !reduce) {
      const p = clamp((y + vh * .85 - M.st[0]) / (M.st[1] + vh * .25));
      const n = Math.floor(p * words.length * 1.05);
      if (n !== wordN) { wordN = n; words.forEach((w, k) => w.classList.toggle("on", k < n)); }
    }
    // drawing scales
    if (M.sl) {
      const p = clamp((y + vh * .75 - M.sl[0]) / M.sl[1]);
      const n = Math.ceil(p * scaleItems.length);
      if (n !== scaleN) { scaleN = n; scaleItems.forEach((li, k) => li.classList.toggle("is-on", k < n)); }
    }
    // un día en Playa Turquesa: time advances with scroll
    if (M.day) {
      const [dt, dh] = M.day;
      if (y > dt - vh && y < dt + dh) {
        const p = clamp((y - dt) / ((dh - vh) * .96));   // the night frame holds for the last stretch
        const f = p * (DAY.length - 1), a = Math.floor(f), b = Math.min(DAY.length - 1, a + 1), r = f - a;
        dayClock.textContent = toClock(DAY[a][0] + (DAY[b][0] - DAY[a][0]) * r);
        dayBar.style.transform = `scaleX(${p})`;
        day.classList.toggle("is-going", p > .02);
        // crossfade: each photo peaks at its hour; slow push-in while it's on screen
        dayImgs.forEach((im, k) => {
          const o = clamp(1 - Math.abs(f - k) * 1.6);
          im.style.opacity = k === 0 && f <= 0 ? 1 : o;
          im.style.transform = reduce ? "" : `scale(${1.1 - .1 * clamp(f - k + .6, 0, 1.2) / 1.2})`;
        });
        // dusk → night tint
        if (dayTint) dayTint.style.opacity = clamp((f - 2.6) / 1.4) * .9;
        const i = Math.min(DAY.length - 1, Math.round(f));
        if (i !== dayIdx) {
          dayIdx = i;
          daySteps.forEach((li, k) => { li.classList.toggle("is-on", k <= i); li.classList.toggle("is-cur", k === i); });
          dayText.textContent = DAY[i][1];
        }
      }
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fitWords(); measure(); frame(); }, 120); });
  addEventListener("load", () => { measure(); frame(); });
  measure(); frame();
  // re-measure when lazy images change layout
  if ("ResizeObserver" in window) { let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { measure(); onScroll(); }, 150); }).observe(body); }

  /* ---------------- process: hover / tap swaps preview ---------------- */
  const stepImg = $(".js-step-img");
  $$(".steps li").forEach(li => li.addEventListener("mouseenter", () => {
    $$(".steps li").forEach(o => o.classList.toggle("is-on", o === li));
    if (stepImg && stepImg.getAttribute("src") !== li.dataset.img) {
      stepImg.style.opacity = 0;
      setTimeout(() => { stepImg.src = li.dataset.img; stepImg.style.opacity = 1; }, 180);
    }
  }));

  /* ---------------- reels: drag to scroll (mouse) ---------------- */
  const track = $(".reels__track");
  if (track && fine) {
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener("pointerup", () => { down = false; track.classList.remove("is-drag"); });
    track.addEventListener("pointermove", e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 3) { moved = true; track.classList.add("is-drag"); } track.scrollLeft = sl - d; });
  }

  /* ---------------- projects: filters + list hover preview ---------------- */
  const filterBtns = $$("[data-filter]");
  filterBtns.forEach(b => b.addEventListener("click", () => {
    const f = b.dataset.filter;
    filterBtns.forEach(o => o.setAttribute("aria-pressed", String(o === b)));
    $$(".pindex [data-tags]").forEach(el => el.classList.toggle("is-out", f !== "todos" && !el.dataset.tags.split(" ").includes(f)));
    measure();
  }));
  const prev = $(".plist__preview");
  if (prev && fine) {
    const pimg = $("img", prev);
    $$(".plist a").forEach(a => {
      a.addEventListener("mouseenter", () => { pimg.src = a.dataset.preview; prev.classList.add("is-on"); });
      a.addEventListener("mouseleave", () => prev.classList.remove("is-on"));
      a.addEventListener("mousemove", e => (prev.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 150}px, 0)`));
    });
  }

  /* ---------------- cursor (event-driven, no permanent rAF loop) ---------------- */
  const cursor = $(".cursor");
  if (cursor && fine) {
    let raf = 0, x = 0, y = 0;
    addEventListener("mousemove", e => {
      x = e.clientX; y = e.clientY; cursor.classList.add("is-active");
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`; });
    }, { passive: true });
    document.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
    $$("[data-cursor]").forEach(el => {
      el.addEventListener("mouseenter", () => { cursor.classList.add("is-big"); $(".cursor__label").textContent = el.dataset.cursor; });
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-big"));
    });
  } else if (cursor) cursor.remove();

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $(".top__menu"), menu = $("#menu");
  const setMenu = open => {
    menu.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Cerrar" : "Menú"; body.classList.toggle("menu-open", open);
    top.classList.remove("is-hidden");
  };
  menuBtn && menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu && $$("a, button", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && menu && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------------- page transitions (internal links) ---------------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash) || url.href === location.href) return;
    if (reduce) return;
    e.preventDefault();
    body.classList.add("is-leaving");
    setTimeout(() => (location.href = url.href), 220);
  });
  addEventListener("pageshow", e => { if (e.persisted) body.classList.remove("is-leaving"); });

  /* ---------------- contact form (3 steps → Instagram DM) ---------------- */
  const form = $(".cpage .form");
  if (form) {
    const steps = $$(".fstep", form), stepNum = $(".js-step", form), prog = $(".js-progress", form);
    let cur = 1;
    const go = n => {
      cur = n;
      steps.forEach(s => s.classList.toggle("is-on", +s.dataset.step === n));
      stepNum.textContent = pad(Math.min(n, 3));
      prog.style.transform = `scaleX(${Math.min(n, 3) / 3})`;
      const f = $(`.fstep[data-step="${n}"] input:not([type=radio]), .fstep[data-step="${n}"] a`, form);
      f && setTimeout(() => f.focus({ preventScroll: true }), 60);
      if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };
    const validate = n => {
      let ok = true;
      $$(`.fstep[data-step="${n}"] [required]`, form).forEach(inp => {
        const bad = !inp.value.trim();
        inp.closest(".field").classList.toggle("is-error", bad);
        if (bad && ok) { inp.focus(); ok = false; }
      });
      return ok;
    };
    $$(".js-next", form).forEach(b => b.addEventListener("click", () => { if (validate(cur)) go(cur + 1); }));
    $$(".js-back", form).forEach(b => b.addEventListener("click", () => go(Math.max(1, cur - 1))));
    $$("input[required]", form).forEach(i => i.addEventListener("input", () => i.closest(".field").classList.remove("is-error")));
    $$(".fstep input:not([type=radio])", form).forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter" && cur < 3) { e.preventDefault(); if (validate(cur)) go(cur + 1); } }));
    const m2 = $('input[name="m2"]', form), m2out = $(".js-m2", form);
    m2.addEventListener("input", () => (m2out.textContent = `${(+m2.value).toLocaleString("es-BO")} m²${+m2.value >= 1200 ? "+" : ""}`));
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!validate(3)) return;
      const d = Object.fromEntries(new FormData(form));
      const ref = "CH-" + Math.floor(1000 + Math.random() * 9000);
      const msg = `Hola CHĀO, quiero iniciar un proyecto (${ref}).\n• Lugar: ${d.lugar}\n• Tipo: ${d.tipo}\n• Escala: ~${d.m2} m²\n• Inicio: ${d.cuando}\n• Nombre: ${d.nombre}\n• Contacto: ${d.contacto}${d.nota ? `\n• Nota: ${d.nota}` : ""}`;
      try { await navigator.clipboard.writeText(msg); } catch (_) { /* clipboard may be blocked */ }
      $(".js-ref", form).textContent = ref;
      go(4);
      window.open("https://ig.me/m/chao_arquitectura", "_blank", "noopener");
    });
    // deep link from Tato / other pages: /contacto?tipo=Interiorismo
    const tipo = new URLSearchParams(location.search).get("tipo");
    if (tipo) { const r = $(`input[name="tipo"][value="${CSS.escape(tipo)}"]`, form); r && (r.checked = true); }
  }

  /* back to top */
  $$(".js-top").forEach(a => a.addEventListener("click", e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); }));
})();
