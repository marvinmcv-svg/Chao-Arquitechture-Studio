/* CHĀO — Arquitectura esencial · interactions */
(() => {
  "use strict";
  const doc = document.documentElement;
  doc.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = () => typeof window.gsap !== "undefined";

  /* ---------------- Santa Cruz clock + sun elevation ---------------- */
  const LAT = -17.7833, LON = -63.1821;
  function sunElevation(date) {
    const rad = Math.PI / 180;
    const jd = date.getTime() / 86400000 + 2440587.5;
    const n = jd - 2451545.0;
    const L = (280.46 + 0.9856474 * n) % 360;
    const g = ((357.528 + 0.9856003 * n) % 360) * rad;
    const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
    const eps = (23.439 - 0.0000004 * n) * rad;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
    const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
    const lst = (gmst * 15 + LON) * rad;
    const ha = lst - ra;
    const el = Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(ha));
    return el / rad;
  }
  const clockEl = $(".js-clock"), sunEl = $(".js-sun");
  const fmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/La_Paz" });
  function tick() {
    const now = new Date();
    if (clockEl) clockEl.textContent = fmt.format(now);
    if (sunEl) {
      const e = Math.round(sunElevation(now));
      sunEl.textContent = e > 0 ? `${e}°` : "bajo el horizonte";
    }
  }
  tick(); setInterval(tick, 30000);
  $$(".js-year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------------- fit giant wordmarks to viewport width ---------------- */
  function fitWords() {
    $$(".hero__word, .foot__word").forEach(el => {
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = "100px";
      const w = [...el.children].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
      el.style.fontSize = `${Math.floor((100 * avail / w) * 0.97)}px`;
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitWords);
  addEventListener("resize", fitWords);

  /* ---------------- word split for manifesto ---------------- */
  $$(".js-words").forEach(p => {
    const walk = node => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          ch.replaceWith(frag);
        } else if (ch.classList && ch.classList.contains("pill")) {
          ch.classList.add("w");
        }
      });
    };
    walk(p);
  });

  /* ---------------- image reveal ---------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  $$(".reveal-img").forEach(el => io.observe(el));

  /* ---------------- counters ---------------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "";
      const start = performance.now(), dur = 1800;
      const step = t => {
        const p = Math.min(1, (t - start) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 4)));
        el.textContent = v + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: .6 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------------- daylight: scroll progress = time of day ---------------- */
  const rail = $(".rail"), railTime = $(".js-railtime"), railSun = $(".js-railsun"), railLabel = $(".js-raillabel");
  const DAY_START = 6 * 60, DAY_END = 19 * 60;
  const labels = [[0, "Amanecer"], [.2, "Mañana"], [.45, "Mediodía"], [.7, "Tarde"], [.9, "Ocaso"]];
  const pad = n => String(n).padStart(2, "0");
  const toClock = m => `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}`;
  function onScrollDay() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    doc.style.setProperty("--warm", p.toFixed(3));
    if (!rail) return;
    rail.classList.toggle("is-on", scrollY > innerHeight * .6);
    railTime.textContent = toClock(DAY_START + (DAY_END - DAY_START) * p);
    railSun.style.top = `${p * 100}%`;
    let l = labels[0][1]; labels.forEach(([t, n]) => { if (p >= t) l = n; });
    railLabel.textContent = l;
  }

  /* ---------------- header hide on scroll ---------------- */
  const top = $(".top"); let lastY = 0;
  function onScrollHeader() {
    const y = scrollY;
    if (top && !document.body.classList.contains("menu-open")) top.classList.toggle("is-hidden", y > lastY && y > innerHeight * .8);
    lastY = y;
  }

  /* ---------------- pinned day section ---------------- */
  const day = $(".day"), dayImgs = $$(".day__stack img"), daySteps = $$(".day__steps li");
  const dayClock = $(".js-dayclock"), dayText = $(".js-daytext");
  const dayData = [
    [6 * 60 + 20, "El sol entra por el oriente"],
    [12 * 60, "Aleros profundos, sombra justa"],
    [16 * 60 + 30, "La luz rasante dibuja la materia"],
    [18 * 60 + 45, "Abierta de par en par al horizonte"],
    [21 * 60, "El patio se enciende"]
  ];
  let dayIdx = 0;
  function onScrollDaySection() {
    if (!day) return;
    const r = day.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const f = p * (dayData.length - 1);
    const i = Math.min(dayData.length - 1, Math.round(f));
    const a = Math.floor(f), b = Math.min(dayData.length - 1, a + 1);
    const mins = dayData[a][0] + (dayData[b][0] - dayData[a][0]) * (f - a);
    dayClock.textContent = toClock(mins);
    if (i !== dayIdx) {
      dayIdx = i;
      dayImgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
      daySteps.forEach((li, k) => li.classList.toggle("is-on", k <= i));
      dayText.textContent = dayData[i][1];
    }
  }

  /* ---------------- manifesto word scrub (no-GSAP fallback too) ---------------- */
  const words = $$(".manifesto__text .w");
  const manifesto = $(".manifesto__text");
  function onScrollWords() {
    if (!manifesto || reduce) return;
    const r = manifesto.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .25)));
    const n = Math.floor(p * words.length * 1.05);
    words.forEach((w, k) => (w.style.opacity = k < n ? 1 : .14));
  }

  function onScroll() { onScrollDay(); onScrollHeader(); onScrollDaySection(); onScrollWords(); }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------------- services floating image ---------------- */
  const float = $(".svc__float"), floatImg = float && $("img", float);
  if (float && fine) {
    let fx = 0, fy = 0, tx = 0, ty = 0;
    $$(".svc__row").forEach(row => {
      row.addEventListener("mouseenter", () => { floatImg.src = row.dataset.img; float.classList.add("is-on"); });
      row.addEventListener("mouseleave", () => float.classList.remove("is-on"));
    });
    addEventListener("mousemove", e => { tx = e.clientX + 24; ty = e.clientY - 105; });
    const loop = () => { fx += (tx - fx) * .12; fy += (ty - fy) * .12; float.style.translate = `${fx}px ${fy}px`; requestAnimationFrame(loop); };
    loop();
  }

  /* ---------------- cursor + magnetic ---------------- */
  const cursor = $(".cursor");
  if (cursor && fine) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cursor.style.translate = `${cx}px ${cy}px`; requestAnimationFrame(loop); };
    loop();
    $$("[data-cursor]").forEach(el => {
      el.addEventListener("mouseenter", () => { cursor.classList.add("is-big"); $(".cursor__label").textContent = el.dataset.cursor; });
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-big"));
    });
    $$("[data-magnetic]").forEach(el => {
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)"; el.style.transform = ""; setTimeout(() => (el.style.transition = ""), 600); });
    });
  } else if (cursor) cursor.remove();

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $(".top__menu"), menu = $("#menu");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Cerrar" : "Menú";
    document.body.classList.toggle("menu-open", open);
  }
  menuBtn && menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu && $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));

  /* ---------------- form dialog ---------------- */
  const wrap = $(".form-wrap"), form = $(".form", wrap);
  const steps = $$(".fstep", form), stepNum = $(".js-step");
  let cur = 1, lenis = null, lastFocus = null;
  const go = n => {
    cur = n;
    steps.forEach(s => s.classList.toggle("is-on", +s.dataset.step === n));
    stepNum.textContent = pad(Math.min(n, 3));
    const f = $(`.fstep[data-step="${n}"] input, .fstep[data-step="${n}"] a`, form);
    f && setTimeout(() => f.focus({ preventScroll: true }), 50);
  };
  const openForm = e => {
    e && e.preventDefault();
    lastFocus = document.activeElement;
    wrap.hidden = false; document.body.style.overflow = "hidden"; lenis && lenis.stop();
    go(cur === 4 ? 1 : cur);
  };
  const closeForm = () => {
    wrap.hidden = true; document.body.style.overflow = ""; lenis && lenis.start();
    lastFocus && lastFocus.focus && lastFocus.focus();
  };
  $$(".js-open-form").forEach(b => b.addEventListener("click", openForm));
  $$(".js-close-form").forEach(b => b.addEventListener("click", closeForm));
  addEventListener("keydown", e => { if (e.key === "Escape" && !wrap.hidden) closeForm(); });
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
  const m2 = $('input[name="m2"]', form), m2out = $(".js-m2");
  m2.addEventListener("input", () => (m2out.textContent = `${(+m2.value).toLocaleString("es-BO")} m²${+m2.value >= 1200 ? "+" : ""}`));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validate(3)) return;
    const d = Object.fromEntries(new FormData(form));
    const ref = "CH-" + Math.floor(1000 + Math.random() * 9000);
    const msg = `Hola CHĀO, quiero iniciar un proyecto (${ref}).\n• Lugar: ${d.lugar}\n• Tipo: ${d.tipo}\n• Escala: ~${d.m2} m²\n• Inicio: ${d.cuando}\n• Nombre: ${d.nombre}\n• Contacto: ${d.contacto}${d.nota ? `\n• Nota: ${d.nota}` : ""}`;
    try { await navigator.clipboard.writeText(msg); } catch (_) { /* clipboard may be blocked */ }
    $(".js-ref").textContent = ref;
    go(4);
    window.open("https://ig.me/m/chao_arquitectura", "_blank", "noopener");
  });

  /* ---------------- smooth scroll + GSAP choreography ---------------- */
  function finishLoading() {
    document.body.classList.remove("is-loading");
    const l = $(".loader"); l && l.remove();
  }

  function initMotion() {
    if (!hasGSAP() || reduce) { finishLoading(); return; }
    const { gsap } = window;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    const ST = window.ScrollTrigger;

    if (window.Lenis && !reduce) {
      lenis = new window.Lenis({ lerp: .085, smoothWheel: true });
      lenis.on("scroll", () => { ST && ST.update(); onScroll(); });
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
        const id = a.getAttribute("href");
        if (id.length < 2 || a.classList.contains("js-open-form")) return;
        const t = $(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 });
      }));
    }

    /* loader → hero */
    const count = $(".loader__count"), obj = { v: 0 };
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".loader__mark span", { y: 0, duration: 1.1, stagger: .07 })
      .to(obj, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => (count.textContent = pad(Math.round(obj.v)).padStart(3, "0")) }, 0)
      .to(".loader__bar i", { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0)
      .to(".loader__mark span", { y: "-105%", duration: .8, stagger: .05, ease: "expo.in" }, "+=.15")
      .to(".loader", { yPercent: -100, duration: 1, ease: "expo.inOut", onComplete: finishLoading }, "-=.25")
      .from(".hero__media img", { scale: 1.25, duration: 2.2, ease: "expo.out" }, "-=.7")
      .from(".hero__word span", { yPercent: 100, duration: 1.4, stagger: .08 }, "<.1")
      .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: .1 }, "<.15")
      .from(".hero__intro > *, .hero__meta > *, .top > *", { opacity: 0, y: 16, duration: 1, stagger: .05 }, "<.2");

    if (!ST) return;

    /* parallax */
    gsap.to(".hero__media img", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__word", { yPercent: 30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo(".statement__media img", { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".statement", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".contact__media img", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: true } });
    $$(".proj__media img").forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));

    /* headline line reveals */
    $$(".statement__title, .contact__title, .sec-head h2, .day__title").forEach(h => {
      gsap.from(h, { yPercent: 30, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } });
    });
    $$(".statement__title .line > span").forEach((s, i) => gsap.from(s, { yPercent: 110, duration: 1.3, delay: i * .08, ease: "expo.out", scrollTrigger: { trigger: ".statement__title", start: "top 80%" } }));

    /* steps + services stagger */
    gsap.from(".steps li", { opacity: 0, y: 40, duration: 1, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: ".steps", start: "top 80%" } });
    gsap.from(".svc__row", { opacity: 0, y: 30, duration: 1, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: ".svc", start: "top 85%" } });

    /* footer wordmark */
    gsap.from(".foot__word span", { yPercent: 100, duration: 1.4, stagger: .07, ease: "expo.out", scrollTrigger: { trigger: ".foot", start: "top 85%" } });

    addEventListener("load", () => ST.refresh());
  }

  // Wait for deferred CDN scripts (they run before this file because of order + defer)
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMotion);
  else initMotion();
  // Safety net: never trap the user behind the loader
  setTimeout(finishLoading, 6000);
})();
