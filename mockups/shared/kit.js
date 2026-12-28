/* Shared behaviour for the ten mockups: reveals, on-screen video, count-ups,
   word-fill text, header state, and the "roam" bar that links every site. */
(() => {
  const SITES = [["chao-hormigon","CHĀO · Hormigón"],["chao-horizonte","CHĀO · Horizonte"],["chao-cuaderno","CHĀO · Cuaderno"],["chao-juntas","CHĀO · Juntas"],["chao-materia","CHĀO · Materia"],["chao-revista","CHĀO · Revista"],["chao-diario","CHĀO · Diario de obra"],["chao-caja","CHĀO · La caja"],["chao-luz","CHĀO · Luz"],["chao-terreno","CHĀO · Terreno"],["nocte","Nocte"],["veranda","Veranda"],["moss","Moss"],["orbital","Orbital"],["ledgerline","Ledgerline"],["halden","Halden"],["atlas","Atlas & Ash"],["kaen","Kaen"],["spire","Spire"],["aurelle","Aurelle"]];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach(el => io.observe(el));

  // Videos play only while visible
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduce) { if (v.dataset.src && !v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.05 });
  $$("video[data-auto]").forEach(v => { v.muted = true; v.playsInline = true; v.loop = true; vio.observe(v); });

  // Count-up numbers
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length, t0 = performance.now(), dur = reduce ? 0 : 1600;
    const step = t => { const p = dur ? Math.min(1, (t - t0) / dur) : 1, k = 1 - Math.pow(1 - p, 3); el.textContent = (to * k).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.4 });
  $$("[data-count]").forEach(el => cio.observe(el));

  // Word-fill: words light up as the block scrolls through the viewport
  const fills = $$("[data-fill]").map(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
    return { el, words: $$(".w", el) };
  });

  const header = document.querySelector("[data-header]");
  let ticking = false;
  function onScroll() {
    ticking = false;
    if (header) header.classList.toggle("scrolled", scrollY > 40);
    const vh = innerHeight;
    for (const f of fills) {
      const r = f.el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * f.words.length);
      f.words.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    document.documentElement.style.setProperty("--scroll", scrollY);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Roam bar: hub link + previous / next mockup
  const id = document.body.dataset.site;
  const i = SITES.findIndex(s => s[0] === id);
  if (i >= 0) {
    const prev = SITES[(i + SITES.length - 1) % SITES.length], next = SITES[(i + 1) % SITES.length];
    const bar = document.createElement("nav");
    bar.className = "roam away"; const away = () => bar.classList.toggle("away", scrollY < 240); addEventListener("scroll", away, { passive: true }); bar.setAttribute("aria-label", "Mockup navigation");
    bar.innerHTML = `<a href="/${prev[0]}/" aria-label="Previous mockup: ${prev[1]}">&larr;</a><a class="roam-hub" href="/">${String(i + 1).padStart(2, "0")} / ${SITES.length} &middot; All mockups</a><a href="/${next[0]}/" aria-label="Next mockup: ${next[1]}">&rarr;</a>`;
    document.body.appendChild(bar);
    const css = document.createElement("style");
    css.textContent = `.roam{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:999;display:flex;gap:2px;padding:4px;border-radius:999px;background:rgba(15,15,15,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:500 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.roam a{color:#f2f2f0;text-decoration:none;padding:10px 14px;border-radius:999px;transition:background .2s}.roam a:hover,.roam a:focus-visible{background:rgba(255,255,255,.14);outline:none}.roam-hub{white-space:nowrap}
.roam{transition:opacity .4s,transform .4s}@media (max-width:760px){.roam.away{opacity:0;transform:translate(-50%,24px);pointer-events:none}}
@media print{.roam{display:none}}`;
    document.head.appendChild(css);
    addEventListener("keydown", e => { if (e.target.closest("input,textarea,select")) return; if (e.key === "[") location.href = `/${prev[0]}/`; if (e.key === "]") location.href = `/${next[0]}/`; });
  }
})();
