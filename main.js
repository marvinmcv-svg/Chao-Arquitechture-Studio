/* CHĀO — Arquitectura esencial · interactions */
(() => {
  "use strict";
  const doc = document.documentElement;
  doc.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pad = n => String(n).padStart(2, "0");

  /* ---------------- Santa Cruz clock ---------------- */
  const clockEl = $(".js-clock");
  const fmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/La_Paz" });
  const tick = () => clockEl && (clockEl.textContent = fmt.format(new Date()));
  tick(); setInterval(tick, 20000);
  $$(".js-year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------------- fit giant wordmarks to width ---------------- */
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
  const words = $$(".statement__text .w"), stText = $(".statement__text");

  /* ---------------- reveal + videos + counters ---------------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  $$(".reveal-img").forEach(el => io.observe(el));

  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      const p = v.play(); p && p.catch(() => {});
    } else if (!v.paused) v.pause();
  }), { rootMargin: "200px 0px" });
  $$(".js-video").forEach(v => { v.muted = true; vio.observe(v); });

  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1800); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suf; p < 1 && requestAnimationFrame(step); };
    requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: .6 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------------- hero file links swap the image ---------------- */
  const heroImgs = $$(".hero__media img"), heroLinks = $$("[data-hero]");
  let heroIdx = 0, heroTimer = null;
  const setHero = i => {
    heroIdx = i;
    heroImgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
    heroLinks.forEach((a, k) => a.classList.toggle("is-on", k === i));
  };
  const autoHero = () => { clearInterval(heroTimer); heroTimer = setInterval(() => setHero((heroIdx + 1) % heroImgs.length), 5500); };
  heroLinks.forEach((a, k) => {
    a.addEventListener("mouseenter", () => { clearInterval(heroTimer); setHero(k); });
    a.addEventListener("mouseleave", autoHero);
  });
  if (!reduce) setTimeout(autoHero, 4000);

  /* ---------------- scroll-driven: scale meter, header, day, statement ---------------- */
  const scaleEl = $(".js-scale"), scaled = $$("[data-scale]");
  const scaleItems = $$(".scale__list li"), scaleList = $(".scale__list");
  const top = $(".top"); let lastY = 0;
  const day = $(".day"), dayImgs = $$(".day__stack img"), daySteps = $$(".day__steps li");
  const dayClock = $(".js-dayclock"), dayText = $(".js-daytext");
  const dayData = [
    [6 * 60 + 20, "Entrada · primera luz sobre la piedra"],
    [12 * 60, "Fachada · el hormigón bajo el sol"],
    [16 * 60 + 30, "Piscina · abierta al horizonte"],
    [19 * 60 + 15, "Nicho · la luz se esconde en el muro"],
    [21 * 60, "Noche · la casa se vuelve lámpara"]
  ];
  let dayIdx = -1;
  const toClock = m => `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}`;

  function onScroll() {
    const y = scrollY, vh = innerHeight;
    // scale meter
    let cur = scaled[0];
    for (const s of scaled) if (s.getBoundingClientRect().top < vh * .5) cur = s;
    if (scaleEl && cur) scaleEl.textContent = cur.dataset.scale;
    // header
    if (top && !document.body.classList.contains("menu-open")) {
      top.classList.toggle("is-hidden", y > lastY && y > vh * .8);
      top.classList.toggle("is-scrolled", y > vh * .5);
    }
    lastY = y;
    // statement words
    if (stText && !reduce) {
      const r = stText.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .25)));
      const n = Math.floor(p * words.length * 1.05);
      words.forEach((w, k) => (w.style.opacity = k < n ? 1 : .16));
    }
    // scale list
    if (scaleList) {
      const r = scaleList.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .8 - r.top) / r.height));
      scaleItems.forEach((li, k) => li.classList.toggle("is-on", k < Math.ceil(p * scaleItems.length)));
    }
    // day
    if (day) {
      const r = day.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      const f = p * (dayData.length - 1), a = Math.floor(f), b = Math.min(dayData.length - 1, a + 1);
      dayClock.textContent = toClock(dayData[a][0] + (dayData[b][0] - dayData[a][0]) * (f - a));
      const i = Math.min(dayData.length - 1, Math.round(f));
      if (i !== dayIdx) {
        dayIdx = i;
        dayImgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
        daySteps.forEach((li, k) => { li.classList.toggle("is-on", k <= i); li.classList.toggle("is-cur", k === i); });
        dayText.textContent = dayData[i][1];
      }
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------------- process: hover swaps preview ---------------- */
  const stepImg = $(".js-step-img");
  $$(".steps li").forEach(li => li.addEventListener("mouseenter", () => {
    $$(".steps li").forEach(o => o.classList.toggle("is-on", o === li));
    if (stepImg && stepImg.getAttribute("src") !== li.dataset.img) {
      stepImg.style.opacity = 0;
      setTimeout(() => { stepImg.src = li.dataset.img; stepImg.style.opacity = 1; }, 200);
    }
  }));

  /* ---------------- reels: drag to scroll ---------------- */
  const track = $(".reels__track");
  if (track && fine) {
    let down = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", e => { down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add("is-drag"); });
    addEventListener("pointerup", () => { down = false; track.classList.remove("is-drag"); });
    track.addEventListener("pointermove", e => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
  }

  /* ---------------- cursor ---------------- */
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
  } else if (cursor) cursor.remove();

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $(".top__menu"), menu = $("#menu");
  const setMenu = open => {
    menu.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Cerrar" : "Menú"; document.body.classList.toggle("menu-open", open);
  };
  menuBtn && menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu && $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));

  /* ---------------- project form ---------------- */
  const wrap = $(".form-wrap"), form = $(".form", wrap), steps = $$(".fstep", form), stepNum = $(".js-step");
  let cur = 1, lenis = null, lastFocus = null;
  const go = n => {
    cur = n;
    steps.forEach(s => s.classList.toggle("is-on", +s.dataset.step === n));
    stepNum.textContent = pad(Math.min(n, 3));
    const f = $(`.fstep[data-step="${n}"] input, .fstep[data-step="${n}"] a`, form);
    f && setTimeout(() => f.focus({ preventScroll: true }), 50);
  };
  const openForm = e => { e && e.preventDefault(); lastFocus = document.activeElement; wrap.hidden = false; document.body.style.overflow = "hidden"; lenis && lenis.stop(); go(cur === 4 ? 1 : cur); };
  const closeForm = () => { wrap.hidden = true; document.body.style.overflow = ""; lenis && lenis.start(); lastFocus && lastFocus.focus && lastFocus.focus(); };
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

  /* ---------------- motion: loader, smooth scroll, parallax ---------------- */
  const finishLoading = () => { document.body.classList.remove("is-loading"); const l = $(".loader"); l && l.remove(); };

  function initMotion() {
    const gsap = window.gsap;
    if (!gsap || reduce) { finishLoading(); return; }
    const ST = window.ScrollTrigger;
    ST && gsap.registerPlugin(ST);

    if (window.Lenis) {
      lenis = new window.Lenis({ lerp: .085, smoothWheel: true });
      lenis.on("scroll", () => { ST && ST.update(); onScroll(); });
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
        const id = a.getAttribute("href");
        if (id.length < 2 || a.classList.contains("js-open-form")) return;
        const t = $(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 });
      }));
    }

    const count = $(".loader__count"), obj = { v: 1000 };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(".loader__mark span", { y: 0, duration: 1.1, stagger: .07 })
      .to(obj, { v: 1, duration: 1.5, ease: "power3.inOut", onUpdate: () => (count.textContent = Math.round(obj.v)) }, 0)
      .to(".loader__bar i", { scaleX: 1, duration: 1.5, ease: "power3.inOut" }, 0)
      .to(".loader__mark span", { y: "-110%", duration: .8, stagger: .05, ease: "expo.in" }, "+=.1")
      .to(".loader", { yPercent: -100, duration: 1, ease: "expo.inOut", onComplete: finishLoading }, "-=.25")
      .from(".hero__media", { scale: 1.2, duration: 2.2 }, "-=.7")
      .from(".hero__word span", { yPercent: 105, duration: 1.4, stagger: .08 }, "<.1")
      .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: .1 }, "<.15")
      .from(".hero__intro > *, .hero__meta > *, .top > *", { opacity: 0, y: 14, duration: 1, stagger: .04 }, "<.2");

    if (!ST) return;
    gsap.to(".hero__media", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__word", { yPercent: 35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo(".contact__media img", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: true } });
    $$(".sec-head h2, .place__title, .contact__title, .day__title, .voice p").forEach(h =>
      gsap.from(h, { yPercent: 25, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }));
    gsap.from(".steps li", { opacity: 0, y: 40, duration: 1, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: ".steps", start: "top 80%" } });
    gsap.from(".reel", { opacity: 0, x: 80, duration: 1.2, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: ".reels__track", start: "top 85%" } });
    gsap.from(".foot__word span", { yPercent: 100, duration: 1.4, stagger: .07, ease: "expo.out", scrollTrigger: { trigger: ".foot", start: "top 85%" } });
    addEventListener("load", () => ST.refresh());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMotion);
  else initMotion();
  setTimeout(finishLoading, 6000);
})();
