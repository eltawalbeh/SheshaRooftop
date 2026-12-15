import { useEffect } from 'react';

const SEO_CACHE_KEY = 'shesha_seo_config_v1';

export interface SeoHeadProps {
  title: string;
  description?: string;
  image?: string;
  canonical?: string;
  lang?: string;
  jsonLd?: object | object[];
}

function readSeoCache(): { seoTitle: string; seoDescription: string } {
  try {
    const raw = localStorage.getItem(SEO_CACHE_KEY);
    return raw ? JSON.parse(raw) : { seoTitle: '', seoDescription: '' };
  } catch {
    return { seoTitle: '', seoDescription: '' };
  }
}

function setMeta(nameOrProp: string, content: string, isProperty = false) {
  if (!content) return;
  const attr = isProperty ? 'property' : 'name';
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${nameOrProp}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, nameOrProp);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string, extra?: Record<string, string>) {
  const extraQ = extra
    ? Object.entries(extra).map(([k, v]) => `[${k}="${v}"]`).join('')
    : '';
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]${extraQ}`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (extra) Object.entries(extra).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.href = href;
}

export function SeoHead({ title, description, image, canonical, lang, jsonLd }: SeoHeadProps) {
  useEffect(() => {
    const cached = readSeoCache();

    // Admin-set title/description take priority if this is the home page
    const resolvedTitle = (canonical === '/' && cached.seoTitle) ? cached.seoTitle : title;
    const resolvedDesc  = (canonical === '/' && cached.seoDescription) ? cached.seoDescription : description;

    const origin  = typeof window !== 'undefined' ? window.location.origin : '';
    const path    = canonical || window.location.pathname;
    const pageUrl = `${origin}${path}`;
    const locale  = lang === 'ar' ? 'ar_JO' : 'en_US';
    const altLoc  = lang === 'ar' ? 'en_US' : 'ar_JO';

    // ── Title ──────────────────────────────────────────────────
    document.title = resolvedTitle;

    // ── Basic meta ─────────────────────────────────────────────
    if (resolvedDesc) setMeta('description', resolvedDesc);
    setMeta('robots', 'index, follow');
    setMeta('googlebot', 'index, follow');

    // ── Open Graph ─────────────────────────────────────────────
    setMeta('og:type', 'website', true);
    setMeta('og:title', resolvedTitle, true);
    if (resolvedDesc) setMeta('og:description', resolvedDesc, true);
    setMeta('og:url', pageUrl, true);
    setMeta('og:site_name', 'Shesha Rooftop | شيشة روف توب', true);
    setMeta('og:locale', locale, true);
    setMeta('og:locale:alternate', altLoc, true);
    if (image) setMeta('og:image', image, true);

    // ── Twitter / X Card ──────────────────────────────────────
    setMeta('twitter:card', image ? 'summary_large_image' : 'summary');
    setMeta('twitter:title', resolvedTitle);
    if (resolvedDesc) setMeta('twitter:description', resolvedDesc);
    if (image) setMeta('twitter:image', image);

    // ── Canonical ─────────────────────────────────────────────
    setLink('canonical', pageUrl);

    // ── hreflang — same URL, language toggled in-app ──────────
    // This signals bilingual capability to search engines
    setLink('alternate', pageUrl, { hreflang: 'ar' });
    setLink('alternate', pageUrl, { hreflang: 'en' });
    setLink('alternate', pageUrl, { hreflang: 'x-default' });

    // ── JSON-LD structured data ────────────────────────────────
    if (jsonLd) {
      let script = document.querySelector<HTMLScriptElement>('script[data-shesha-ld]');
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-shesha-ld', '1');
        document.head.appendChild(script);
      }
      const payload = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      script.textContent = JSON.stringify(payload.length === 1 ? payload[0] : payload);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, image, canonical, lang, JSON.stringify(jsonLd)]);

  return null;
}
