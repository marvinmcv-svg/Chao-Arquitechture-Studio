/*
 * Cloudflare Worker entry: serves the static site from Workers Static Assets
 * and runs Tato's /api/chat handler (the same code as the Vercel Edge Function).
 */
import chat from "../api/chat.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") {
      chat.envOverride = env;
      const headers = new Headers(request.headers);
      const ip = request.headers.get("cf-connecting-ip");
      if (ip) headers.set("x-forwarded-for", ip);
      return chat(new Request(request, { headers }));
    }
    return env.ASSETS.fetch(request);
  }
};
