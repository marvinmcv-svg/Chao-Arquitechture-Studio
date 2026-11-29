import { test, expect } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";

const isMobile = info => info.project.name === "mobile";
const PAGES = ["/", "/proyectos", "/proyectos/playa-turquesa", "/proyectos/interiorismo", "/proyectos/guapuru", "/proyectos/terraza", "/proyectos/materializando", "/proyectos/vivienda-render", "/proyectos/las-cruces", "/estudio", "/metodo", "/contacto"];

async function ready(page, path = "/") {
  await page.goto(path);
  if (path === "/") await page.waitForSelector(".loader", { state: "detached", timeout: 15000 });
}
async function scrollToSel(page, sel, extra = 0) {
  await page.evaluate(([s, e]) => { const el = document.querySelector(s); scrollTo({ top: el.getBoundingClientRect().top + scrollY + e, behavior: "instant" }); }, [sel, extra]);
  await page.waitForTimeout(500);
}
/* Walk the whole page so lazy media and observers fire. */
async function walk(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h; y += vh * 0.7) { await page.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(90); }
}
function watchErrors(page) {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  page.on("requestfailed", r => { if (!/fonts\.g/.test(r.url()) && !r.failure()?.errorText.includes("ERR_ABORTED")) errors.push(`${r.url()} ${r.failure()?.errorText}`); });
  page.on("response", r => { if (r.status() >= 400 && !/fonts\.g/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

test.describe("Website", () => {
  test("every page loads cleanly with metadata, one h1, no horizontal scroll", async ({ page }) => {
    test.setTimeout(150_000);
    for (const path of PAGES) {
      const errors = watchErrors(page);
      await ready(page, path);
      await walk(page);
      expect(errors, path).toEqual([]);
      await expect(page, path).toHaveTitle(/CHĀO/);
      expect(await page.getAttribute("html", "lang")).toBe("es");
      expect(await page.getAttribute('meta[property="og:image"]', "content")).toMatch(/^https:\/\/.+\/media\/.+\.jpg$/);
      expect(await page.getAttribute('link[rel="canonical"]', "href")).toMatch(/^https:\/\//);
      expect(await page.locator("h1").count(), path).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(0);
      page.removeAllListeners("pageerror"); page.removeAllListeners("console"); page.removeAllListeners("requestfailed"); page.removeAllListeners("response");
    }
  });

  test("unknown URLs show the 404 page", async ({ page }) => {
    const r = await page.goto("/no-existe");
    expect(r.status()).toBe(404);
    await expect(page.locator("h1")).toContainText("no está en el plano");
  });

  test("navigation: header links reach every section page and mark the current one", async ({ page }, info) => {
    test.skip(isMobile(info), "desktop nav");
    await ready(page);
    for (const [label, path] of [["Proyectos", "/proyectos"], ["Estudio", "/estudio"], ["Método", "/metodo"], ["Contacto", "/contacto"]]) {
      await page.locator(".top__nav a", { hasText: label }).click();
      await expect(page).toHaveURL(new RegExp(path + "$"));
      await expect(page.locator(".top__nav a[aria-current]")).toHaveText(label);
    }
    await page.locator(".top__brand").click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("mobile menu opens, navigates and closes", async ({ page }, info) => {
    test.skip(!isMobile(info), "mobile only");
    await ready(page);
    await page.getByRole("button", { name: "Menú" }).click();
    await expect(page.locator("#menu")).toBeVisible();
    await page.locator("#menu a", { hasText: "Método" }).click();
    await expect(page).toHaveURL(/\/metodo$/);
    await expect(page.locator("#menu")).toBeHidden();
    await page.getByRole("button", { name: "Menú" }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#menu")).toBeHidden();
  });

  test("hero: five slides, wordmark fits, slideshow advances and files swap the image", async ({ page }, info) => {
    await ready(page);
    await expect(page.locator(".hero__title")).toBeVisible();
    await expect(page.locator(".hero__media img")).toHaveCount(5);
    const srcs = await page.locator(".hero__media img").evaluateAll(a => a.map(i => i.getAttribute("src")));
    expect(srcs.some(s => /int-/.test(s)), "no interior shot in the hero").toBe(false);
    const fit = await page.evaluate(() => {
      const w = document.querySelector(".hero__word"), r = w.getBoundingClientRect();
      return [...w.children].every(c => { const l = c.getBoundingClientRect(); return l.left >= r.left - 1 && l.right <= r.right + 1; });
    });
    expect(fit).toBe(true);
    await expect(page.locator(".hero__media img").nth(1)).toHaveClass(/is-on/, { timeout: 8000 });
    if (!isMobile(info)) {
      await page.hover('[data-hero="3"]');
      await expect(page.locator(".hero__media img").nth(3)).toHaveClass(/is-on/);
      await expect(page.locator('[data-hero="3"]')).toHaveClass(/is-on/);
    }
  });

  test("every image and video is the studio's own self-hosted media and loads", async ({ page, request }) => {
    test.setTimeout(150_000);
    const files = new Set(await readdir("media"));
    for (const path of PAGES) {
      await ready(page, path);
      await page.evaluate(async () => {
        for (const img of document.querySelectorAll("img")) {
          if (img.closest("[hidden]") || !img.getAttribute("src")) continue;
          img.loading = "eager";
          if (!img.complete) await new Promise(r => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); setTimeout(r, 8000); });
        }
      });
      const media = await page.evaluate(() => ({
        imgs: [...document.querySelectorAll("img")].filter(i => i.getAttribute("src")).map(i => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.getAttribute("alt") })),
        vids: [...document.querySelectorAll("video")].map(v => ({ src: v.dataset.src, poster: v.getAttribute("poster") }))
      }));
      const base = page.url();
      const external = [...media.imgs.map(i => i.src), ...media.vids.map(v => v.src)].filter(s => s && !new URL(s, base).pathname.startsWith("/media/"));
      expect(external, `${path}: no stock / third-party imagery`).toEqual([]);
      expect(media.imgs.filter(i => !i.ok).map(i => i.src), path).toEqual([]);
      expect(media.imgs.every(i => i.alt !== null), `${path}: every img has alt`).toBe(true);
      for (const v of media.vids) for (const u of [v.src, v.poster]) expect(files.has(u.split("/").pop()), u).toBe(true);
    }
    expect((await request.head("/media/pt-corredor.mp4")).status()).toBe(200);
  });

  test("videos lazy-load, autoplay muted in view and pause out of view", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".statement__media", -200);
    const v = page.locator(".statement__media video");
    await expect.poll(async () => v.evaluate(el => !!el.getAttribute("src") && el.muted && el.readyState >= 2 && !el.paused), { timeout: 15000 }).toBe(true);
    await scrollToSel(page, ".contact");
    await expect.poll(() => v.evaluate(el => el.paused)).toBe(true);
  });

  test("scale meter counts down from 1:1000 to 1:1 while scrolling", async ({ page }, info) => {
    test.skip(isMobile(info), "meter is hidden on small screens");
    await ready(page);
    const meter = page.locator(".js-scale");
    await expect(meter).toHaveText("1:1000");
    await scrollToSel(page, ".method");
    await expect(meter).toHaveText("1:50");
    await scrollToSel(page, ".contact");
    await expect(meter).toHaveText("1:1");
  });

  test("statement words reveal as you scroll", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".statement__text", -page.viewportSize().height * 0.2);
    await expect.poll(() => page.locator(".statement__text .w.on").count()).toBeGreaterThan(5);
  });

  test("“Un día en Playa Turquesa” stays pinned while the clock and photos advance", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".day", 0);
    await expect(page.locator(".js-dayclock")).toHaveText(/^06:2\d$/);
    const vh = page.viewportSize().height;
    const pinned = async () => page.evaluate(() => Math.abs(document.querySelector(".day__pin").getBoundingClientRect().top));
    const opac = async k => page.locator(".day__stack img").nth(k).evaluate(el => +getComputedStyle(el).opacity);
    expect(await opac(0)).toBe(1);
    // midday
    await page.evaluate(() => { const d = document.querySelector(".day"); scrollTo({ top: d.getBoundingClientRect().top + scrollY + (d.offsetHeight - innerHeight) * 0.96 * 0.252, behavior: "instant" }); });
    await expect(page.locator(".js-dayclock")).toHaveText(/^12:0\d$/);
    expect(await pinned()).toBeLessThan(2);
    expect(await opac(1)).toBeGreaterThan(0.9);
    // late afternoon
    await page.evaluate(() => { const d = document.querySelector(".day"); scrollTo({ top: d.getBoundingClientRect().top + scrollY + (d.offsetHeight - innerHeight) * 0.96 * 0.502, behavior: "instant" }); });
    await expect(page.locator(".js-dayclock")).toHaveText(/^16:3\d$/);
    expect(await pinned()).toBeLessThan(2);
    // night: last photo, full progress, the pin never shows an empty frame
    await page.evaluate(() => { const d = document.querySelector(".day"); scrollTo({ top: d.getBoundingClientRect().top + scrollY + d.offsetHeight - innerHeight, behavior: "instant" }); });
    await expect(page.locator(".js-dayclock")).toHaveText("21:00");
    await expect(page.locator(".js-daytext")).toContainText("Noche");
    expect(await opac(4)).toBe(1);
    expect(await pinned()).toBeLessThan(2);
    expect(vh).toBeGreaterThan(0);
  });

  test("reel strip scrolls horizontally", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".reels__track", -200);
    const track = page.locator(".reels__track");
    expect(await track.evaluate(t => t.scrollWidth > t.clientWidth)).toBe(true);
    await track.evaluate(t => t.scrollBy(400, 0));
    await expect.poll(() => track.evaluate(t => t.scrollLeft)).toBeGreaterThan(0);
  });

  test("projects page: filters narrow the grid and every card opens its page", async ({ page }) => {
    await ready(page, "/proyectos");
    const visible = () => page.locator(".pindex__grid .proj:not(.is-out)").count();
    expect(await visible()).toBe(7);
    await page.getByRole("button", { name: /Interiorismo/ }).click();
    expect(await visible()).toBe(1);
    await page.getByRole("button", { name: /Todos/ }).click();
    expect(await visible()).toBe(7);
    const hrefs = await page.locator(".pindex__grid .proj").evaluateAll(a => a.map(x => x.getAttribute("href")));
    expect(hrefs).toHaveLength(7);
    await page.locator('.pindex__grid a[href="/proyectos/terraza"]').click();
    await expect(page).toHaveURL(/\/proyectos\/terraza$/);
    await expect(page.locator("h1")).toContainText("Terraza");
  });

  test("project page: facts, gallery and next-project link", async ({ page }) => {
    await ready(page, "/proyectos/playa-turquesa");
    await expect(page.locator(".facts")).toContainText("Vivienda unifamiliar");
    expect(await page.locator(".gallery .gitem").count()).toBeGreaterThan(5);
    await page.locator(".case-next__link").click();
    await expect(page).toHaveURL(/\/proyectos\/interiorismo$/);
  });

  test("método: drawing scales reveal, process preview swaps, FAQ expands", async ({ page }, info) => {
    await ready(page, "/metodo");
    await scrollToSel(page, ".scale__list", -100);
    await expect.poll(() => page.locator(".scale__list li.is-on").count()).toBeGreaterThan(1);
    if (!isMobile(info)) {
      await scrollToSel(page, ".process");
      await page.locator(".steps li").nth(1).hover();
      await expect(page.locator(".js-step-img")).toHaveAttribute("src", "/media/obra-pizarra.jpg");
    }
    const qa = page.locator(".qa").nth(2);
    await qa.locator("summary").click();
    await expect(qa.locator("p")).toBeVisible();
    await expect(qa.locator("p")).toContainText("confirma directamente");
  });

  test("contact form: validates, walks 3 steps (with back), sends once to Instagram DM", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await ready(page, "/contacto");
    await page.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
    const form = page.locator(".cpage .form");
    await form.locator(".fstep.is-on .js-next").click();                   // empty → error
    await expect(form.locator('input[name="lugar"]').locator("xpath=..")).toHaveClass(/is-error/);
    await form.locator('input[name="lugar"]').fill("Urubó");
    await form.getByText("Interiorismo", { exact: true }).click();
    await form.locator(".fstep.is-on .js-next").click();
    await form.locator('input[name="m2"]').fill("320");
    await expect(form.locator(".js-m2")).toHaveText(/320 m²/);
    await form.locator(".fstep.is-on .js-back").click();
    await expect(form.locator('input[name="lugar"]')).toHaveValue("Urubó");
    await form.locator(".fstep.is-on .js-next").click();
    await form.locator(".fstep.is-on .js-next").click();
    await form.locator('input[name="nombre"]').fill("Ana Pérez");
    await form.locator('input[name="contacto"]').fill("+591 70000000");
    await form.getByRole("button", { name: /Enviar/ }).click();
    await expect(form.locator(".js-ref")).toHaveText(/^CH-\d{4}$/);
    await expect.poll(() => page.evaluate(() => window.__opened)).toEqual(["https://ig.me/m/chao_arquitectura"]);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain("Urubó"); expect(clip).toContain("Interiorismo"); expect(clip).toContain("320");
  });

  test("layout holds at tablet, small-phone and wide widths on every page", async ({ page }) => {
    test.setTimeout(150_000);
    for (const vp of [{ width: 768, height: 1024 }, { width: 360, height: 740 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(vp);
      for (const path of ["/", "/proyectos", "/proyectos/guapuru", "/estudio", "/metodo", "/contacto"]) {
        await ready(page, path);
        await walk(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${JSON.stringify(vp)}`).toBe(0);
      }
    }
  });

  test("reduced motion: content is visible without animation", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.waitForSelector(".loader", { state: "detached", timeout: 8000 });
    await expect(page.locator(".hero__title")).toBeVisible();
    await scrollToSel(page, ".statement__text");
    expect(await page.locator(".statement__text .w").first().evaluate(w => getComputedStyle(w).opacity)).toBe("1");
    await page.goto("/estudio");
    expect(await page.locator(".rv").first().evaluate(w => getComputedStyle(w).opacity)).toBe("1");
    await ctx.close();
  });

  test("accessibility basics: unique ids, named buttons and links, skip link", async ({ page }) => {
    for (const path of ["/", "/proyectos", "/proyectos/guapuru", "/estudio", "/metodo", "/contacto"]) {
      await ready(page, path);
      const a11y = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map(e => e.id);
        const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
        const unnamed = [...document.querySelectorAll("button, a[href]")].filter(el => {
          const name = (el.getAttribute("aria-label") || el.textContent || el.title || "").trim();
          return !name && !el.closest("[hidden]");
        }).map(el => el.outerHTML.slice(0, 80));
        return { dupIds, unnamed, skip: !!document.querySelector('a.skip[href="#main"]') };
      });
      expect(a11y.dupIds, path).toEqual([]);
      expect(a11y.unnamed, path).toEqual([]);
      expect(a11y.skip, path).toBe(true);
    }
  });

  test("security: the NVIDIA key never reaches the browser", async ({ page, request }) => {
    const bodies = [];
    page.on("response", async r => { const ct = r.headers()["content-type"] || ""; if (/text|javascript|json/.test(ct)) bodies.push(await r.text().catch(() => "")); });
    await ready(page);
    for (const f of ["/index.html", "/main.js", "/concierge.js", "/data/knowledge.js", "/styles.css"]) bodies.push(await (await request.get(f)).text());
    expect(bodies.some(b => /nvapi-/.test(b))).toBe(false);
    for (const f of ["index.html", "main.js", "concierge.js", "api/chat.js", "data/knowledge.js", "README.md"]) expect(await readFile(f, "utf8")).not.toMatch(/nvapi-[A-Za-z0-9]/);
  });

  test("visual snapshots of key pages", async ({ page }, info) => {
    test.setTimeout(120_000);
    const dir = `test-results/screens/${info.project.name}`;
    await ready(page);
    await page.screenshot({ path: `${dir}/01-hero.png` });
    for (const [i, sel] of [".statement", ".projects", ".day", ".method", ".reels", ".contact"].entries()) {
      await scrollToSel(page, sel, sel === ".day" ? page.viewportSize().height * 1.5 : 0);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${dir}/${String(i + 2).padStart(2, "0")}-home-${sel.slice(1)}.png` });
    }
    for (const [i, path] of ["/proyectos", "/proyectos/playa-turquesa", "/estudio", "/metodo", "/contacto"].entries()) {
      await ready(page, path);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${dir}/${10 + i}-${path.replace(/\//g, "_").slice(1)}.png` });
    }
  });
});
