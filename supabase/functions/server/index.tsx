import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();
const API_PREFIX = "/make-server-cf64f9a2";
const ROUTE_PREFIXES = ["", API_PREFIX];
const ADMIN_TOKEN = Deno.env.get("ADMIN_TOKEN") || "change-me";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const MEDIA_BUCKET = "make-e50763da-hero-media";

// Idempotently create a public bucket for hero media assets
(async () => {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const exists = buckets?.some((b) => b.name === MEDIA_BUCKET);
    if (!exists) {
      await supabase.storage.createBucket(MEDIA_BUCKET, { public: true });
    }
  } catch (e) {
    console.log("Media bucket init error:", e);
  }
})();

const DATA_KEY  = "restaurant:data";
const SEO_KEY   = "restaurant:seo";
const THEME_KEY = "restaurant:theme";

app.use("/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization", "X-Admin-Token"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

function isAdmin(request: Request) {
  return request.headers.get("X-Admin-Token") === ADMIN_TOKEN;
}

// Register both URL styles:
// 1) /functions/v1/make-server-cf64f9a2/restaurant (Figma Make function slug)
// 2) /functions/v1/server/make-server-cf64f9a2/restaurant (legacy server slug + prefix)
for (const prefix of ROUTE_PREFIXES) {
  // ── Health ───────────────────────────────────────────────────────────────
  app.get(`${prefix}/health`, (c) => c.json({ status: "ok", service: "restaurant-api" }));

  // ── Restaurant data ───────────────────────────────────────────────────────
  app.get(`${prefix}/restaurant`, async (c) => {
    const raw = await kv.get(DATA_KEY);
    const data = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
    return c.json({ data });
  });

  app.put(`${prefix}/admin/restaurant`, async (c) => {
    if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
    const body = await c.req.json();
    await kv.set(DATA_KEY, body);
    return c.json({ data: body });
  });

  // ── SEO config ────────────────────────────────────────────────────────────
  app.get(`${prefix}/seo`, async (c) => {
    const raw = await kv.get(SEO_KEY);
    const data = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
    return c.json({ data });
  });

  app.put(`${prefix}/admin/seo`, async (c) => {
    if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
    const body = await c.req.json();
    await kv.set(SEO_KEY, body);
    return c.json({ data: body });
  });

  // ── Theme ─────────────────────────────────────────────────────────────────
  app.get(`${prefix}/theme`, async (c) => {
    const raw = await kv.get(THEME_KEY);
    const data = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
    return c.json({ data });
  });

  app.put(`${prefix}/admin/theme`, async (c) => {
    if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
    const body = await c.req.json();
    await kv.set(THEME_KEY, body);
    return c.json({ data: body });
  });

  // ── Media upload (hero images / videos) ──────────────────────────────────
  app.post(`${prefix}/admin/upload-media`, async (c) => {
    if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
    try {
      const formData = await c.req.formData();
      const file = formData.get("file") as File;
      if (!file) return c.json({ error: "No file provided" }, 400);

      const ext = (file.name.split(".").pop() || "bin").toLowerCase();
      const path = `hero-${Date.now()}.${ext}`;
      const buffer = await file.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(path, buffer, { contentType: file.type, upsert: true });

      if (uploadError) {
        console.log("Storage upload error:", uploadError);
        return c.json({ error: uploadError.message }, 500);
      }

      const { data: { publicUrl } } = supabase.storage
        .from(MEDIA_BUCKET)
        .getPublicUrl(path);

      return c.json({ url: publicUrl });
    } catch (e: any) {
      console.log("Upload error:", e);
      return c.json({ error: String(e?.message ?? e) }, 500);
    }
  });

  // ── Menu categories (kept for backwards compatibility) ────────────────────
  app.post(`${prefix}/admin/menu/categories`, async (c) => {
    if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
    const raw = await kv.get(DATA_KEY);
    const current = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : {};
    const category = await c.req.json();
    current.menu = [...(current.menu || []), category];
    await kv.set(DATA_KEY, current);
    return c.json({ data: current }, 201);
  });
}

Deno.serve(app.fetch);
