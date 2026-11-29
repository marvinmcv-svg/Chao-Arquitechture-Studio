import { test, expect } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";

const isMobile = info => info.project.name === "mobile";

async function ready(page) {
  await page.goto("/");
  await page.waitForSelector(".loader", { state: "detached", timeout: 15000 });
}
async function scrollToSel(page, sel, extra = 0) {
  await page.evaluate(([s, e]) => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY + e); }, [sel, extra]);
  await page.waitForTimeout(700);
}
/* Walk the whole page so lazy media and observers fire. */
async function walk(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h; y += vh * 0.7) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
}

test.describe("Website", () => {
  test("loads cleanly: no console errors, no failed requests, correct metadata", async ({ page }) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => m.type() === "error" && errors.push(m.text()));
    page.on("requestfailed", r => { if (!/fonts\.g|jsdelivr/.test(r.url()) && !r.failure()?.errorText.includes("ERR_ABORTED")) errors.push(`${r.url()} ${r.failure()?.errorText}`); });
    page.on("response", r => { if (r.status() >= 400 && !/fonts\.g|jsdelivr/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
    await ready(page);
    await walk(page);
    expect(errors).toEqual([]);
    await expect(page).toHaveTitle(/CHĀO — Arquitectura esencial/);
    expect(await page.getAttribute("html", "lang")).toBe("es");
    expect(await page.getAttribute('meta[property="og:image"]', "content")).toMatch(/^https:\/\/.+\/media\/.+\.jpg$/);
    expect(await page.locator("h1").count()).toBe(1);
  });

  test("hero: loader exits, wordmark fits the viewport, no horizontal scroll", async ({ page }) => {
    await ready(page);
    await expect(page.locator(".hero__title")).toBeVisible();
    const fit = await page.evaluate(() => {
      const w = document.querySelector(".hero__word"), r = w.getBoundingClientRect();
      const letters = [...w.children].map(c => c.getBoundingClientRect());
      return { overflow: document.documentElement.scrollWidth - innerWidth, inside: letters.every(l => l.left >= r.left - 1 && l.right <= r.right + 1) };
    });
    expect(fit.overflow).toBe(0);
    expect(fit.inside).toBe(true);
  });

  test("every image and video is the studio's own self-hosted media and loads", async ({ page, request }) => {
    await ready(page);
    await walk(page);
    // bring every lazy image into view and wait until the browser has decoded it
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll("img")) {
        if (img.closest("[hidden]")) continue;
        img.loading = "eager";
        if (!img.complete) await new Promise(r => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); setTimeout(r, 8000); });
      }
    });
    const base = page.url();
    const media = await page.evaluate(() => ({
      imgs: [...document.querySelectorAll("img")].map(i => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.getAttribute("alt") })),
      vids: [...document.querySelectorAll("video")].map(v => ({ src: v.dataset.src, poster: v.poster }))
    }));
    const external = [...media.imgs.map(i => i.src), ...media.vids.map(v => v.src)].filter(s => s && !new URL(s, base).pathname.startsWith("/media/"));
    expect(external, "no stock / third-party imagery").toEqual([]);
    const broken = media.imgs.filter(i => !i.ok && !i.src.includes("alero")).map(i => i.src);
    expect(broken).toEqual([]);
    expect(media.imgs.every(i => i.alt !== null), "every img has an alt attribute").toBe(true);
    for (const v of media.vids) {
      const r = await request.head(v.src);
      expect(r.status(), v.src).toBe(200);
      expect((await request.head(new URL(v.poster).pathname)).status(), v.poster).toBe(200);
    }
    // every referenced asset exists on disk
    const files = new Set(await readdir("media"));
    const html = await readFile("index.html", "utf8");
    for (const m of html.matchAll(/\/media\/([a-z0-9-]+\.(?:jpg|mp4))/g)) expect(files.has(m[1]), m[1]).toBe(true);
  });

  test("videos lazy-load and autoplay muted when scrolled into view", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".statement__media", -200);
    const v = page.locator(".statement__media video");
    await expect.poll(async () => v.evaluate(el => !!el.src && el.muted && el.readyState >= 2 && !el.paused), { timeout: 15000 }).toBe(true);
    await scrollToSel(page, ".contact");
    await expect.poll(() => v.evaluate(el => el.paused)).toBe(true);
  });

  test("scale meter counts down from 1:1000 to 1:1 while scrolling", async ({ page }, info) => {
    test.skip(isMobile(info), "meter is hidden on small screens");
    await ready(page);
    const meter = page.locator(".js-scale");
    await expect(meter).toHaveText("1:1000");
    await scrollToSel(page, ".method");
    await expect(meter).toHaveText("1:100");
    await scrollToSel(page, ".contact");
    await expect(meter).toHaveText("1:1");
  });

  test("hero file links swap the hero image on hover", async ({ page }, info) => {
    test.skip(isMobile(info), "hover only");
    await ready(page);
    await page.hover('[data-hero="2"]');
    await expect(page.locator(".hero__media img").nth(2)).toHaveClass(/is-on/);
    await expect(page.locator('[data-hero="2"]')).toHaveClass(/is-on/);
  });

  test("navigation links scroll to their sections", async ({ page }, info) => {
    test.skip(isMobile(info), "desktop nav");
    await ready(page);
    for (const [link, target] of [["Proyectos", "#proyectos"], ["Método", "#metodo"], ["Contacto", "#contacto"]]) {
      await page.locator(".top__nav a", { hasText: link }).click();
      await expect.poll(() => page.evaluate(t => Math.abs(document.querySelector(t).getBoundingClientRect().top), target), { timeout: 5000 }).toBeLessThan(80);
    }
  });

  test("statement words and drawing scales reveal as you scroll", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".statement__text", -page.viewportSize().height * 0.2);
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll(".statement__text .w")].filter(w => w.style.opacity === "1").length)).toBeGreaterThan(5);
    await scrollToSel(page, ".scale__list", -100);
    await expect.poll(() => page.locator(".scale__list li.is-on").count()).toBeGreaterThan(1);
  });

  test("“Un día en Playa Turquesa” advances clock and photos with scroll", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".day", 0);
    await expect(page.locator(".js-dayclock")).toHaveText(/^06:2\d$/);
    await expect(page.locator(".day__stack img").first()).toHaveClass(/is-on/);
    const vh = page.viewportSize().height;
    await scrollToSel(page, ".day", vh * 4.3);
    await expect(page.locator(".js-dayclock")).toHaveText("21:00");
    await expect(page.locator(".day__stack img").nth(4)).toHaveClass(/is-on/);
    await expect(page.locator(".js-daytext")).toContainText("Noche");
  });

  test("process steps swap the preview image on hover", async ({ page }, info) => {
    test.skip(isMobile(info), "hover only; preview hidden on mobile");
    await ready(page);
    await scrollToSel(page, ".process");
    await page.locator(".steps li").nth(1).hover();
    await expect(page.locator(".js-step-img")).toHaveAttribute("src", "/media/obra-pizarra.jpg");
  });

  test("reel strip scrolls horizontally", async ({ page }) => {
    await ready(page);
    await scrollToSel(page, ".reels__track", -200);
    const track = page.locator(".reels__track");
    expect(await track.evaluate(t => t.scrollWidth > t.clientWidth)).toBe(true);
    await track.evaluate(t => t.scrollBy(400, 0));
    await expect.poll(() => track.evaluate(t => t.scrollLeft)).toBeGreaterThan(0);
  });

  test("project form: validates, walks 3 steps, sends once to Instagram DM", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await ready(page);
    await page.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
    await scrollToSel(page, ".contact");
    await page.locator(".contact .js-open-form").click();
    const dlg = page.getByRole("dialog", { name: "Iniciar un proyecto" });
    await expect(dlg).toBeVisible();
    await dlg.locator(".fstep.is-on .js-next").click();                  // empty → error
    await expect(dlg.locator('input[name="lugar"]').locator("xpath=..")).toHaveClass(/is-error/);
    await dlg.locator('input[name="lugar"]').fill("Urubó");
    await dlg.getByText("Interiorismo", { exact: true }).click();
    await dlg.locator(".fstep.is-on .js-next").click();
    await dlg.locator('input[name="m2"]').fill("320");
    await expect(dlg.locator(".js-m2")).toHaveText(/320 m²/);
    await dlg.locator(".fstep.is-on .js-next").click();
    await dlg.locator('input[name="nombre"]').fill("Ana Pérez");
    await dlg.locator('input[name="contacto"]').fill("+591 70000000");
    await dlg.getByRole("button", { name: /Enviar/ }).click();
    await expect(dlg.locator(".js-ref")).toHaveText(/^CH-\d{4}$/);
    await expect.poll(() => page.evaluate(() => window.__opened)).toEqual(["https://ig.me/m/chao_arquitectura"]);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain("Urubó"); expect(clip).toContain("Interiorismo"); expect(clip).toContain("320");
    await page.keyboard.press("Escape");
    await expect(dlg).toBeHidden();
  });

  test("mobile menu opens, navigates and closes", async ({ page }, info) => {
    test.skip(!isMobile(info), "mobile only");
    await ready(page);
    await page.getByRole("button", { name: "Menú" }).click();
    await expect(page.locator("#menu")).toBeVisible();
    await page.locator("#menu a", { hasText: "Proyectos" }).click();
    await expect(page.locator("#menu")).toBeHidden();
    await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector("#proyectos").getBoundingClientRect().top)), { timeout: 5000 }).toBeLessThan(80);
  });

  test("layout holds at tablet and small-phone widths", async ({ page }) => {
    for (const vp of [{ width: 768, height: 1024 }, { width: 360, height: 740 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(vp);
      await ready(page);
      await walk(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), JSON.stringify(vp)).toBe(0);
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
    await ctx.close();
  });

  test("accessibility basics: unique ids, named buttons and links, skip link", async ({ page }) => {
    await ready(page);
    const a11y = await page.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map(e => e.id);
      const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
      const unnamed = [...document.querySelectorAll("button, a[href]")].filter(el => {
        const name = (el.getAttribute("aria-label") || el.textContent || el.title || "").trim();
        return !name && !el.closest("[hidden]");
      }).map(el => el.outerHTML.slice(0, 80));
      return { dupIds, unnamed, skip: !!document.querySelector('a.skip[href="#main"]') };
    });
    expect(a11y.dupIds).toEqual([]);
    expect(a11y.unnamed).toEqual([]);
    expect(a11y.skip).toBe(true);
  });

  test("security: the NVIDIA key never reaches the browser", async ({ page, request }) => {
    const bodies = [];
    page.on("response", async r => { const ct = r.headers()["content-type"] || ""; if (/text|javascript|json/.test(ct)) bodies.push(await r.text().catch(() => "")); });
    await ready(page);
    for (const f of ["/index.html", "/main.js", "/concierge.js", "/data/knowledge.js", "/styles.css"]) bodies.push(await (await request.get(f)).text());
    expect(bodies.some(b => /nvapi-/.test(b))).toBe(false);
    for (const f of ["index.html", "main.js", "concierge.js", "api/chat.js", "data/knowledge.js", "README.md"]) expect(await readFile(f, "utf8")).not.toMatch(/nvapi-[A-Za-z0-9]/);
  });

  test("visual snapshots of key sections", async ({ page }, info) => {
    await ready(page);
    const dir = `test-results/screens/${info.project.name}`;
    await page.screenshot({ path: `${dir}/01-hero.png` });
    for (const [i, sel] of [".statement", ".scale", ".method", ".place", ".projects", ".process", ".reels", ".contact"].entries()) {
      await scrollToSel(page, sel, sel === ".projects" ? 300 : 0);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${dir}/${String(i + 2).padStart(2, "0")}-${sel.slice(1)}.png` });
    }
  });
});
