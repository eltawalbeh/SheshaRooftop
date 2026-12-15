import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import * as kv from "./kv_store.tsx";

const app = new Hono();
const API_PREFIX = "/make-server-cf64f9a2";
const DATA_KEY = "restaurant:data";
const ADMIN_TOKEN = Deno.env.get("ADMIN_TOKEN") || "change-me";

app.use("/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization", "X-Admin-Token"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

function isAdmin(request: Request) {
  return request.headers.get("X-Admin-Token") === ADMIN_TOKEN;
}

app.get(`${API_PREFIX}/health`, (c) => c.json({ status: "ok", service: "restaurant-api" }));

app.get(`${API_PREFIX}/restaurant`, async (c) => {
  const data = await kv.get(DATA_KEY);
  return c.json({ data: data ? JSON.parse(data as string) : null });
});

app.put(`${API_PREFIX}/admin/restaurant`, async (c) => {
  if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
  const body = await c.req.json();
  await kv.set(DATA_KEY, JSON.stringify(body));
  return c.json({ data: body });
});

app.post(`${API_PREFIX}/admin/menu/categories`, async (c) => {
  if (!isAdmin(c.req.raw)) return c.json({ error: "Unauthorized" }, 401);
  const current = JSON.parse((await kv.get(DATA_KEY) as string) || "{}");
  const category = await c.req.json();
  current.menu = [...(current.menu || []), category];
  await kv.set(DATA_KEY, JSON.stringify(current));
  return c.json({ data: current }, 201);
});

Deno.serve(app.fetch);
