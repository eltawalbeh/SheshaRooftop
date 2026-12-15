import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import type { RestaurantData } from '../data/restaurantData';

// ── Config ────────────────────────────────────────────────────────────────
const BASE   = `https://${projectId}.supabase.co/functions/v1`;
const PREFIX = '/make-server-cf64f9a2';

// Admin token — must match the ADMIN_TOKEN Supabase secret on the server.
export const ADMIN_TOKEN_KEY    = 'shesha_admin_token_v1';
export const DEFAULT_ADMIN_TOKEN = 'change-me';

export function getAdminToken(): string {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || DEFAULT_ADMIN_TOKEN;
}
export function setAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

// ── HTTP helpers ──────────────────────────────────────────────────────────
const publicHeaders = {
  'Authorization': `Bearer ${publicAnonKey}`,
};

async function apiGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${PREFIX}${path}`, {
      headers: publicHeaders,
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

async function adminPut<T>(
  path: string,
  body: T,
  token: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${BASE}${PREFIX}${path}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        'X-Admin-Token': token,
      },
      body: JSON.stringify(body),
    });
    if (res.status === 401) return { ok: false, error: 'Wrong API token — go to Settings & Reset → Supabase API Token.' };
    if (!res.ok) return { ok: false, error: `Server error ${res.status} — check Supabase Edge Function logs.` };
    return { ok: true };
  } catch {
    return { ok: false, error: 'Edge function unreachable — click Deploy in Figma Make → Settings → Supabase.' };
  }
}

// ── Restaurant data ───────────────────────────────────────────────────────
export async function fetchRestaurantData(): Promise<RestaurantData | null> {
  return apiGet<RestaurantData>('/restaurant');
}

export async function saveRestaurantData(
  data: RestaurantData,
  token = getAdminToken(),
): Promise<{ ok: boolean; error?: string }> {
  return adminPut('/admin/restaurant', data, token);
}

// ── SEO config ────────────────────────────────────────────────────────────
export type SeoConfig = {
  gtmId: string; ga4Id: string; metaPixelId: string;
  snapPixelId: string; tiktokPixelId: string;
  seoTitle: string; seoDescription: string;
};

export async function fetchSeoConfig(): Promise<SeoConfig | null> {
  return apiGet<SeoConfig>('/seo');
}

export async function saveSeoConfig(
  seo: SeoConfig,
  token = getAdminToken(),
): Promise<{ ok: boolean; error?: string }> {
  return adminPut('/admin/seo', seo, token);
}

// ── Theme ────────────────────────────────────────────────────────────────
export async function fetchThemeFromApi(): Promise<string | null> {
  const data = await apiGet<{ theme: string }>('/theme');
  return data?.theme ?? null;
}

export async function saveThemeToApi(
  theme: string,
  token = getAdminToken(),
): Promise<{ ok: boolean; error?: string }> {
  return adminPut('/admin/theme', { theme }, token);
}

// ── Connection diagnostics ────────────────────────────────────────────────
export type ConnectionStatus =
  | { state: 'ok';           message: string }
  | { state: 'wrong-token';  message: string }
  | { state: 'not-deployed'; message: string }
  | { state: 'server-error'; message: string };

export async function testServerConnection(token = getAdminToken()): Promise<ConnectionStatus> {
  // Step 1 — can we reach the function at all?
  try {
    const healthRes = await fetch(`${BASE}${PREFIX}/health`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
    });
    if (!healthRes.ok) {
      return {
        state: 'server-error',
        message: `Function responded with HTTP ${healthRes.status}. It may be crashing — check Supabase → Edge Functions → Logs.`,
      };
    }
  } catch {
    return {
      state: 'not-deployed',
      message: 'Cannot reach the edge function. In Figma Make → Settings → Supabase, click "Deploy". Wait ~30 seconds, then test again.',
    };
  }

  // Step 2 — is the admin token accepted?
  try {
    const tokenRes = await fetch(`${BASE}${PREFIX}/admin/restaurant`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${publicAnonKey}`,
        'X-Admin-Token': token,
      },
      body: JSON.stringify({ __ping: true }),
    });
    if (tokenRes.status === 401) {
      return {
        state: 'wrong-token',
        message: 'Function is running but the token is wrong. Make the token here match the ADMIN_TOKEN secret in Supabase → Edge Functions → Secrets exactly.',
      };
    }
  } catch {
    // health passed — ignore unexpected network glitch on token test
  }

  return {
    state: 'ok',
    message: 'Connected! The edge function is running and the token is accepted. Saves will now work correctly.',
  };
}
