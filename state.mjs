import { getStore } from "@netlify/blobs";

const STORE = "cyberdepo-elszamolas";
const keyFor = (user) => `state-v1-${user}.json`;

export default async (request) => {
  try {
    const url = new URL(request.url);
    const user = (url.searchParams.get("user") || "").trim();

    if (!user) {
      return new Response(JSON.stringify({ error: "missing user" }), {
        status: 400,
        headers: { "content-type": "application/json; charset=utf-8" }
      });
    }

    const store = getStore(STORE);

    if (request.method === "GET") {
      const raw = await store.get(keyFor(user), { type: "text" });
      if (!raw) {
        return new Response(JSON.stringify({ state: { version: 1, updatedAt: 0, entries: [] }, updatedAt: 0 }), {
          status: 200,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
        });
      }
      let parsed;
      try { parsed = JSON.parse(raw); } catch { parsed = null; }
      const state = parsed && parsed.state ? parsed.state : (parsed || { version: 1, updatedAt: 0, entries: [] });
      const updatedAt = (parsed && typeof parsed.updatedAt === "number") ? parsed.updatedAt : (state && typeof state.updatedAt === "number" ? state.updatedAt : 0);

      return new Response(JSON.stringify({ state, updatedAt }), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }

    if (request.method === "PUT") {
      const bodyText = await request.text();
      let body;
      try { body = JSON.parse(bodyText || "{}"); } catch { body = {}; }

      // Expect { user, state, updatedAt }
      const incomingState = body && body.state ? body.state : null;
      const incomingUpdatedAt = body && typeof body.updatedAt === "number" ? body.updatedAt : Date.now();

      if (!incomingState || typeof incomingState !== "object") {
        return new Response(JSON.stringify({ error: "missing state" }), {
          status: 400,
          headers: { "content-type": "application/json; charset=utf-8" }
        });
      }

      // Store wrapper to keep compatibility
      const payload = { state: incomingState, updatedAt: incomingUpdatedAt };
      await store.set(keyFor(user), JSON.stringify(payload));

      return new Response(JSON.stringify({ ok: true, updatedAt: incomingUpdatedAt }), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }

    return new Response(JSON.stringify({ error: "method not allowed" }), {
      status: 405,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: "server error" }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
};
