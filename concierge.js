/* Alero — CHĀO's AI receptionist (chat + voice). */
import { STUDIO, PROJECTS } from "/data/knowledge.js";

const $ = (s, c = document) => c.querySelector(s);
const root = $("#alero");
if (root) init();

function init() {
  const panel = $(".alero__panel", root), log = $(".alero__log", root), chips = $(".alero__chips", root);
  const form = $(".alero__form", root), input = $(".alero__input", root), mic = $(".alero__mic", root);
  const launcher = $(".alero__launcher", root), status = $(".alero__status", root);
  const ttsBtn = $(".alero__tts", root), langBtn = $(".alero__lang", root);

  const PAGE_ANCHOR = { "playa-turquesa": "#p-playa", interiorismo: "#p-interior", guapuru: "#p-guapuru", terraza: "#p-terraza", materializando: "#p-caja", "vivienda-render": "#p-render" };
  const store = {
    get(k, d) { try { const v = sessionStorage.getItem("alero:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { sessionStorage.setItem("alero:" + k, JSON.stringify(v)); } catch { /* storage blocked */ } }
  };

  let lang = store.get("lang", (navigator.language || "es").startsWith("en") ? "en" : "es");
  let history = store.get("history", []);      // [{role, content}] sent to the model
  let speakReplies = store.get("tts", false);
  let busy = false, intake = null, sentRefs = new Set();

  const T = {
    es: {
      hello: `Hola, soy Alero, la recepción de ${STUDIO.name}. Puedo contarte sobre nuestros proyectos, cómo trabajamos o ayudarte a iniciar el tuyo.`,
      chips: ["Ver proyectos", "¿Cómo trabajan?", "¿Qué servicios ofrecen?", "Iniciar un proyecto", "Hablar con una persona"],
      placeholder: "Escribe o habla con Alero…", online: "Recepción · en línea", thinking: "Pensando…", listening: "Escuchando…", speaking: "Hablando…",
      error: "No pude conectarme ahora mismo. Puedes escribirnos directo por Instagram y el equipo te responde.",
      handoff: "Te conecto con el equipo de CHĀO. Escríbenos por mensaje directo en Instagram:", dm: "Escribir al equipo ↗",
      seeWeb: "Ver en la web", seeIg: "Instagram ↗", projectsIntro: "Estos son algunos de nuestros proyectos:",
      startIntake: "Iniciar solicitud →", noVoice: "Tu navegador no admite reconocimiento de voz. Puedes escribir.",
      micDenied: "No tengo permiso para usar el micrófono. Puedes escribir.", reset: "Listo, empezamos de nuevo.",
      intake: {
        intro: "Perfecto. Son 6 preguntas rápidas; puedes escribir o tocar una opción. Di «cancelar» para salir.",
        tipo: ["¿Qué tipo de proyecto tienes en mente?", ["Vivienda", "Interiorismo", "Remodelación", "Render / visualización", "Otro"]],
        lugar: ["¿Dónde está el terreno o el espacio? (zona, barrio o ciudad)"],
        escala: ["¿Qué escala aproximada tiene?", ["Menos de 100 m²", "100 – 250 m²", "250 – 500 m²", "Más de 500 m²", "Aún no sé"]],
        plazo: ["¿Cuándo te gustaría empezar?", ["Lo antes posible", "En 3 – 6 meses", "Más adelante", "Solo explorando"]],
        nombre: ["¿Cómo te llamas?"],
        contacto: ["¿Un email o WhatsApp para responderte?"],
        review: "Revisa tu solicitud antes de enviarla:", confirm: "Confirmar y enviar", edit: "Empezar de nuevo",
        labels: { tipo: "Tipo", lugar: "Lugar", escala: "Escala", plazo: "Inicio", nombre: "Nombre", contacto: "Contacto" },
        sent: ref => `Solicitud ${ref} lista. Copié el mensaje: pégalo en el chat de Instagram que se abrió y el equipo te responde en dos días hábiles.`,
        cancelled: "Solicitud cancelada. ¿En qué más te ayudo?", invalid: "Necesito un email o un número de WhatsApp válido."
      }
    },
    en: {
      hello: `Hi, I'm Alero, the front desk of ${STUDIO.name}. I can tell you about our projects, how we work, or help you start yours.`,
      chips: ["See projects", "How do you work?", "What services do you offer?", "Start a project", "Talk to a person"],
      placeholder: "Type or talk to Alero…", online: "Front desk · online", thinking: "Thinking…", listening: "Listening…", speaking: "Speaking…",
      error: "I couldn't connect right now. You can message the team directly on Instagram.",
      handoff: "I'll connect you with the CHĀO team. Send us a direct message on Instagram:", dm: "Message the team ↗",
      seeWeb: "View on site", seeIg: "Instagram ↗", projectsIntro: "Here are some of our projects:",
      startIntake: "Start request →", noVoice: "Your browser doesn't support speech recognition. You can type instead.",
      micDenied: "I don't have microphone permission. You can type instead.", reset: "Done, starting over.",
      intake: {
        intro: "Great. Six quick questions; type or tap an option. Say “cancel” to exit.",
        tipo: ["What kind of project do you have in mind?", ["House", "Interior design", "Renovation", "Render / visualisation", "Other"]],
        lugar: ["Where is the site or space? (area, neighbourhood or city)"],
        escala: ["Roughly how big is it?", ["Under 100 m²", "100 – 250 m²", "250 – 500 m²", "Over 500 m²", "Not sure yet"]],
        plazo: ["When would you like to start?", ["As soon as possible", "In 3 – 6 months", "Later on", "Just exploring"]],
        nombre: ["What's your name?"],
        contacto: ["An email or WhatsApp number to reply to?"],
        review: "Please check your request before sending:", confirm: "Confirm and send", edit: "Start over",
        labels: { tipo: "Type", lugar: "Location", escala: "Size", plazo: "Start", nombre: "Name", contacto: "Contact" },
        sent: ref => `Request ${ref} is ready. I copied the message: paste it into the Instagram chat that just opened and the team will reply within two working days.`,
        cancelled: "Request cancelled. What else can I help with?", invalid: "I need a valid email or WhatsApp number."
      }
    }
  };
  const t = () => T[lang];
  const SLOTS = ["tipo", "lugar", "escala", "plazo", "nombre", "contacto"];

  /* ---------------- rendering ---------------- */
  function bubble(role, text = "") {
    const el = document.createElement("div");
    el.className = `alero__msg alero__msg--${role}`;
    const p = document.createElement("p"); p.textContent = text; el.appendChild(p);
    log.appendChild(el); scroll();
    return el;
  }
  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const stripTags = s => s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\[\[[^\]]*$/, "").replace(/\*\*/g, "").trim();
  const tagsOf = s => [...s.matchAll(/\[\[([a-z]+)(?::([a-z0-9-]+))?\]\]/g)].map(m => ({ type: m[1], id: m[2] }));

  function projectCard(p) {
    const a = document.createElement("article");
    a.className = "alero__card";
    a.dataset.project = p.id;
    const img = document.createElement("img"); img.src = p.image; img.alt = p.name; img.loading = "lazy";
    const body = document.createElement("div");
    const h = document.createElement("h4"); h.textContent = p.name;
    const m = document.createElement("p"); m.textContent = `${p.type[lang]} · ${p.year}`;
    const links = document.createElement("div"); links.className = "alero__cardlinks";
    if (PAGE_ANCHOR[p.id]) {
      const w = document.createElement("a"); w.href = PAGE_ANCHOR[p.id]; w.textContent = t().seeWeb;
      w.addEventListener("click", e => { e.preventDefault(); setOpen(false); const el = $(PAGE_ANCHOR[p.id]); el && el.scrollIntoView({ behavior: "smooth", block: "center" }); });
      links.appendChild(w);
    }
    const ig = document.createElement("a"); ig.href = p.post; ig.target = "_blank"; ig.rel = "noopener"; ig.textContent = t().seeIg;
    links.appendChild(ig);
    body.append(h, m, links); a.append(img, body);
    return a;
  }
  function attach(el, nodes) { const wrap = document.createElement("div"); wrap.className = "alero__attach"; nodes.forEach(n => wrap.appendChild(n)); el.appendChild(wrap); scroll(); }
  function actionBtn(label, fn, cls = "") { const b = document.createElement("button"); b.type = "button"; b.className = "alero__action " + cls; b.textContent = label; b.addEventListener("click", fn); return b; }
  function dmLink() { const a = document.createElement("a"); a.className = "alero__action alero__action--solid"; a.href = STUDIO.dm; a.target = "_blank"; a.rel = "noopener"; a.textContent = t().dm; return a; }

  function setChips(list, onPick) {
    chips.innerHTML = "";
    (list || []).forEach(label => {
      const b = document.createElement("button"); b.type = "button"; b.className = "alero__chip"; b.textContent = label;
      b.addEventListener("click", () => (onPick ? onPick(label) : handleUser(label)));
      chips.appendChild(b);
    });
  }
  const defaultChips = () => setChips(t().chips);
  function setStatus(s) { status.textContent = s || t().online; root.dataset.state = s === t().listening ? "listening" : s === t().thinking ? "thinking" : s === t().speaking ? "speaking" : "idle"; }

  /* ---------------- conversation ---------------- */
  function greet() {
    log.innerHTML = "";
    bubble("bot", t().hello);
    history.forEach(m => {
      const el = bubble(m.role === "user" ? "user" : "bot", m.role === "user" ? m.content : stripTags(m.content));
      if (m.role === "assistant") renderTags(el, m.content);
    });
    defaultChips();
  }

  function detectLang(text) {
    if (/\b(the|what|how|where|who|your|you|projects?|hello|hi|please|price|do|can|start)\b/i.test(text) && !/[ñáéíóú¿¡]/i.test(text)) return "en";
    if (/[ñáéíóú¿¡]|\b(hola|qué|que|cómo|como|dónde|donde|proyecto|precio|quiero|gracias|ustedes)\b/i.test(text)) return "es";
    return lang;
  }

  function localCommand(text) {
    const s = text.toLowerCase().trim();
    if (/^(empezar de nuevo|start over|reiniciar|reset)$/.test(s)) { history = []; intake = null; store.set("history", history); greet(); bubble("bot", t().reset); return true; }
    if (/(hablar con (una |alguien|el equipo|una persona)|^hablar con una persona$|talk to (a |the )?(person|human|team|someone))/.test(s)) { bubble("user", text); handoff(); return true; }
    if (/^(iniciar un proyecto|start a project|empezar un proyecto|quiero empezar un proyecto)$/.test(s)) { bubble("user", text); startIntake(); return true; }
    if (/^(ver proyectos|see projects|proyectos|projects)$/.test(s)) { bubble("user", text); showProjects(); return true; }
    return false;
  }

  function showProjects() {
    const el = bubble("bot", t().projectsIntro);
    attach(el, PROJECTS.slice(0, 6).map(projectCard));
    defaultChips();
  }
  function handoff() {
    const el = bubble("bot", t().handoff);
    attach(el, [dmLink()]);
    speak(t().handoff);
  }

  async function handleUser(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    if (intake) return intakeAnswer(text);
    const newLang = detectLang(text);
    if (newLang !== lang) { lang = newLang; store.set("lang", lang); applyLang(); }
    if (localCommand(text)) return;
    bubble("user", text);
    history.push({ role: "user", content: text });
    await ask();
  }

  async function ask() {
    busy = true; setChips([]); setStatus(t().thinking);
    const el = bubble("bot", ""); el.classList.add("is-typing");
    const p = $("p", el);
    let full = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12), lang })
      });
      if (!res.ok || !res.body) throw new Error("http " + res.status);
      const reader = res.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += dec.decode(value, { stream: true });
        const visible = stripTags(full);
        if (visible) { el.classList.remove("is-typing"); p.textContent = visible; scroll(); }
      }
      if (!stripTags(full)) throw new Error("empty");
      history.push({ role: "assistant", content: full });
      store.set("history", history.slice(-20));
      renderTags(el, full);
      speak(stripTags(full));
    } catch (e) {
      el.classList.remove("is-typing"); p.textContent = t().error;
      attach(el, [dmLink()]);
      history.pop(); // don't keep the unanswered turn
    } finally {
      busy = false; if (!speaking) setStatus(); if (!intake) defaultChips();
    }
  }

  function renderTags(el, text) {
    const tags = tagsOf(text), nodes = [];
    const seen = new Set();
    tags.filter(x => x.type === "project").forEach(x => {
      const p = PROJECTS.find(q => q.id === x.id);
      if (p && !seen.has(p.id) && seen.size < 2) { seen.add(p.id); nodes.push(projectCard(p)); }
    });
    if (tags.some(x => x.type === "intake")) nodes.push(actionBtn(t().startIntake, startIntake, "alero__action--solid"));
    if (tags.some(x => x.type === "handoff")) nodes.push(dmLink());
    if (nodes.length) attach(el, nodes);
  }

  /* ---------------- guided project request (adapted "order" flow) ---------------- */
  function startIntake() {
    intake = { step: 0, data: {}, ref: null };
    bubble("bot", t().intake.intro);
    askSlot();
  }
  function askSlot() {
    const slot = SLOTS[intake.step];
    const [q, options] = t().intake[slot];
    bubble("bot", q); speak(q);
    setChips(options || [], v => intakeAnswer(v));
    input.focus({ preventScroll: true });
  }
  function intakeAnswer(text) {
    if (/^(cancelar|cancel|salir|exit)$/i.test(text.trim())) { intake = null; bubble("user", text); bubble("bot", t().intake.cancelled); defaultChips(); return; }
    const slot = SLOTS[intake.step];
    if (slot === "contacto" && !/(@.+\..+)|(\d[\d\s+()-]{6,})/.test(text)) { bubble("user", text); bubble("bot", t().intake.invalid); return; }
    bubble("user", text);
    intake.data[slot] = text.slice(0, 200);
    intake.step++;
    if (intake.step < SLOTS.length) askSlot(); else review();
  }
  function review() {
    const L = t().intake.labels;
    const el = bubble("bot", t().intake.review);
    const dl = document.createElement("dl"); dl.className = "alero__review";
    SLOTS.forEach(k => { const dt = document.createElement("dt"); dt.textContent = L[k]; const dd = document.createElement("dd"); dd.textContent = intake.data[k]; dl.append(dt, dd); });
    const confirm = actionBtn(t().intake.confirm, () => send(confirm), "alero__action--solid alero__confirm");
    const again = actionBtn(t().intake.edit, () => { again.disabled = true; startIntake(); });
    attach(el, [dl, confirm, again]);
    setChips([]);
    speak(t().intake.review);
  }
  async function send(btn) {
    if (!intake || intake.ref) return;               // idempotent: one request per confirmation
    btn.disabled = true;
    const d = intake.data, ref = "CH-" + Math.floor(1000 + Math.random() * 9000);
    intake.ref = ref; sentRefs.add(ref);
    const msg = `Hola CHĀO, quiero iniciar un proyecto (${ref}).\n• Tipo: ${d.tipo}\n• Lugar: ${d.lugar}\n• Escala: ${d.escala}\n• Inicio: ${d.plazo}\n• Nombre: ${d.nombre}\n• Contacto: ${d.contacto}`;
    try { await navigator.clipboard.writeText(msg); } catch { /* clipboard blocked */ }
    window.open(STUDIO.dm, "_blank", "noopener");
    const el = bubble("bot", t().intake.sent(ref)); el.dataset.ref = ref;
    attach(el, [dmLink()]);
    speak(t().intake.sent(ref));
    intake = null; defaultChips();
  }

  /* ---------------- voice: speech in, speech out ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false, speaking = false, wakeLock = null;
  async function lockScreen(on) {
    try {
      if (on && "wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => (wakeLock = null)); }
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch { /* wake lock unavailable */ }
  }
  function stopSpeaking() { if (window.speechSynthesis) speechSynthesis.cancel(); speaking = false; }
  function speak(text) {
    if (!speakReplies || !window.speechSynthesis || !text) return;
    stopSpeaking();
    const u = new SpeechSynthesisUtterance(text.replace(/m²/g, lang === "es" ? " metros cuadrados" : " square metres").replace(/https?:\/\/\S+/g, ""));
    u.lang = lang === "es" ? "es-BO" : "en-US";
    const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(lang === "es" ? "es" : "en"));
    if (voice) u.voice = voice;
    u.rate = 1.02;
    u.onstart = () => { speaking = true; setStatus(t().speaking); lockScreen(true); };
    u.onend = u.onerror = () => { speaking = false; setStatus(); if (!listening) lockScreen(false); };
    speechSynthesis.speak(u);
  }
  function startListening() {
    if (!SR) { bubble("bot", t().noVoice); return; }
    stopSpeaking();                                    // barge-in
    rec = new SR();
    rec.lang = lang === "es" ? "es-BO" : "en-US";
    rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
    let finalText = "";
    rec.onresult = e => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      input.value = (finalText + " " + interim).trim();
    };
    rec.onerror = e => { if (e.error === "not-allowed" || e.error === "service-not-allowed") bubble("bot", t().micDenied); };
    rec.onend = () => {
      listening = false; mic.setAttribute("aria-pressed", "false"); setStatus(); lockScreen(false);
      const said = input.value.trim();
      if (said) { input.value = ""; handleUser(said); }
    };
    listening = true; mic.setAttribute("aria-pressed", "true"); setStatus(t().listening); lockScreen(true);
    if (!speakReplies) { speakReplies = true; store.set("tts", true); syncTts(); } // talking implies voice replies
    rec.start();
  }
  mic.addEventListener("click", () => (listening ? rec && rec.stop() : startListening()));
  if (!SR) { mic.classList.add("is-unsupported"); mic.title = T[lang].noVoice; }

  function syncTts() { ttsBtn.setAttribute("aria-pressed", String(speakReplies)); ttsBtn.title = speakReplies ? "Voz activada" : "Voz desactivada"; }
  ttsBtn.addEventListener("click", () => { speakReplies = !speakReplies; store.set("tts", speakReplies); if (!speakReplies) stopSpeaking(); syncTts(); });

  function applyLang() {
    input.placeholder = t().placeholder; langBtn.textContent = lang === "es" ? "EN" : "ES";
    langBtn.setAttribute("aria-label", lang === "es" ? "Switch to English" : "Cambiar a español");
    root.lang = lang; setStatus();
  }
  langBtn.addEventListener("click", () => { lang = lang === "es" ? "en" : "es"; store.set("lang", lang); applyLang(); if (!intake) defaultChips(); });

  /* ---------------- open / close ---------------- */
  let greeted = false;
  function setOpen(open) {
    panel.hidden = !open;
    root.classList.toggle("is-open", open);
    launcher.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!greeted) { greet(); greeted = true; }
      setTimeout(() => input.focus({ preventScroll: true }), 60);
    } else { stopSpeaking(); if (listening && rec) rec.stop(); launcher.focus({ preventScroll: true }); }
  }
  launcher.addEventListener("click", () => setOpen(panel.hidden));
  $(".alero__close", root).addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
  document.querySelectorAll("[data-open-alero]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); setOpen(true); }));
  form.addEventListener("submit", e => { e.preventDefault(); const v = input.value; input.value = ""; handleUser(v); });

  applyLang(); syncTts();
  window.alero = { open: () => setOpen(true), close: () => setOpen(false) };
}
