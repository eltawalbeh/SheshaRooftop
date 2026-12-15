# White-Label Website System — Full Structure

> A reusable, fully configurable website template deployable for any local business.  
> Built on React + Vite + TypeScript + Tailwind CSS v4 + Supabase.

---

## Architecture Overview

```
One codebase → deploy per client (or multi-tenant from one Supabase project)

[Client A domain] ──┐
[Client B domain] ──┼──▶ Same React app + Supabase backend
[Client C domain] ──┘     Content isolated per client via tenant ID
```

### Deployment Models

| Model | Best for | Complexity |
|---|---|---|
| **One deploy per client** | Full isolation, custom domains, easiest | Low — clone + set env vars |
| **Multi-tenant** | Managing many clients from one place | Higher — row-level tenant isolation |

> Recommended starting point: **one deploy per client**.  
> Each client gets their own Supabase project, custom domain, and admin credentials.

---

## 1. Pages

| Route | Purpose | Toggleable |
|---|---|---|
| `/` | Home — hero, intro, featured items/services, story snippet, CTAs | No |
| `/menu` or `/services` | Main catalog — categories, search, card/list view | Yes |
| `/about` | Brand story, team, values | Yes |
| `/contact` | Address, hours, phone, WhatsApp, map, contact form | No |
| `/gallery` | Photo/video gallery | Yes |
| `/offers` | Promotions or seasonal deals | Yes |
| `/admin` | Full dashboard — password protected | — |
| `/admin/login` | Separate login screen | — |

> Every optional page is toggled on/off from the admin dashboard.  
> If the client doesn't need a gallery, it disappears from the nav automatically.

---

## 2. Backend

### Stack
- **Database**: Supabase (PostgreSQL via KV store — no migrations needed)
- **Server**: Supabase Edge Function (Hono framework)
- **Storage**: Supabase Storage (one bucket per client)
- **Auth**: Simple token-based admin auth (no Supabase Auth required)

### KV Store Keys

All content stored as JSON in a single `kv_store` table.

```
site:identity       → brand name, tagline, logo URL, favicon URL
site:hero           → hero title, subtitle, desktop image, mobile image, mobile video
site:story          → story title + body
site:contact        → address, phone, WhatsApp, email, hours, map embed URL
site:social         → instagram, tiktok, snapchat, twitter, facebook (each toggled)
site:seo            → meta title, meta description, GTM ID, GA4 ID, pixel IDs
site:theme          → active color palette name
site:nav            → page visibility config (catalog, gallery, offers, reservation)
site:catalog        → categories + items (menu / services / products)
site:offers         → promotions list with expiry dates
site:gallery        → ordered array of image URLs
site:reservation    → show/hide toggle + form fields config
site:scripts        → custom <head> scripts for 3rd-party tools
site:type           → business type ("restaurant" | "salon" | "clinic" | "store")
site:lang           → active language pair ("ar-en" | "en-fr" | "en-es" | etc.)
```

### Edge Function Routes

```
Public
──────
GET  /site                    → all public site data (identity, catalog, contact, etc.)
GET  /catalog                 → catalog only (categories + items)
GET  /offers                  → active promotions

Admin (X-Admin-Token required)
───────────────────────────────
PUT  /admin/site              → save any site key
POST /admin/upload            → upload image or video → Supabase Storage → returns public URL
GET  /admin/clients           → superadmin: list all clients       [multi-tenant only]
POST /admin/clients           → superadmin: create new client      [multi-tenant only]
DEL  /admin/clients/:id       → superadmin: remove client          [multi-tenant only]
```

### Storage

```
Bucket: {clientId}-media
├── hero/
│   ├── desktop.jpg
│   ├── mobile.jpg
│   └── mobile.mp4
├── logo/
│   └── logo.svg
├── gallery/
│   ├── 001.jpg
│   └── ...
└── catalog/
    ├── item-{id}.jpg
    └── ...
```

---

## 3. Data Model — What Gets White-Labeled

Everything below is configurable from the admin with zero code changes per client.

### Identity
```
name:
  primary: string          # "Shesha Rooftop" / "Bella Salon" / "City Clinic"
  secondary: string        # same name in second language
tagline:
  primary: string
  secondary: string
logo_url: string           # uploaded or external URL
favicon_url: string
business_type: string      # determines terminology in the admin UI
language_pair: string      # "ar-en" | "en-fr" | "en-es" | "ar-fr"
```

### Hero Section
```
headline:
  primary: string
  secondary: string
subheadline:
  primary: string
  secondary: string
cta_primary:
  label_primary: string
  label_secondary: string
  href: string
cta_secondary:
  label_primary: string
  label_secondary: string
  href: string
media:
  desktop_image: string    # URL — 1800×900px recommended
  mobile_image: string     # URL — 900×1200px recommended
  mobile_video: string     # Direct MP4 URL (hosted on CDN, not GitHub raw)
```

### Catalog (Menu / Services / Products)
```
categories[]:
  id: string               # URL slug (e.g. "grills", "hair-care")
  title:
    primary: string
    secondary: string
  note:
    primary: string        # optional note (e.g. "Served until 1PM")
    secondary: string
  items[]:
    id: string
    name:
      primary: string
      secondary: string
    description:
      primary: string
      secondary: string
    price: number
    currency: string       # "JOD" | "SAR" | "AED" | "USD"
    image: string
    tags[]: string         # "featured" | "new" | "bestseller" | "vegetarian" | "spicy"
    available: boolean
```

### Contact
```
address:
  primary: string
  secondary: string
phone: string
whatsapp: string           # international format, digits only
email: string
hours:
  primary: string
  secondary: string
map_embed_url: string      # Google Maps embed URL
reservation_enabled: boolean
```

### Social Media
```
instagram:  { url: string, enabled: boolean }
tiktok:     { url: string, enabled: boolean }
snapchat:   { url: string, enabled: boolean }
twitter:    { url: string, enabled: boolean }
facebook:   { url: string, enabled: boolean }
youtube:    { url: string, enabled: boolean }
```

### Offers / Promotions
```
offers[]:
  id: string
  title:
    primary: string
    secondary: string
  description:
    primary: string
    secondary: string
  image: string
  expires_at: string       # ISO date or null for no expiry
  active: boolean
```

---

## 4. Admin Dashboard Features

### Roles

| Role | Access |
|---|---|
| **Superadmin** (you / agency) | Everything — SEO, theme, system, client management |
| **Admin** (business owner) | Content only — catalog, copy, images, contact |

### Dashboard Sections

#### Overview
- Site health check (hero set, items count, SEO connected, WhatsApp set)
- Quick stats: categories, items, featured, active offers
- Quick action shortcuts

#### Identity & Hero
- Business name and tagline (both languages)
- Hero headline, subheadline, CTA buttons
- Desktop hero image URL
- Mobile hero image URL
- Mobile hero video URL (direct MP4 link)

#### Catalog Manager
- Category list with ↑↓ reorder buttons
- Edit category modal (name, slug, note)
- Item table with:
  - Search across names, categories
  - Multi-select + bulk delete
  - Featured / vegetarian / available toggles
  - Per-item edit modal
- Add item form with live preview panel
- Bulk CSV import (downloadable template, 10-column format, preview before import)
- Item image upload or URL paste

#### Our Story
- Story title (both languages)
- Story body text (both languages)

#### Gallery
- Upload or paste image URLs
- Drag-and-drop or ↑↓ reorder
- Toggle gallery page visibility

#### Offers & Promotions
- Add / edit / delete offers
- Set expiry date
- Toggle active/expired
- Toggle offers page visibility

#### Contact & Reservations
- All contact fields (both languages)
- Google Maps embed URL
- Reservation form toggle
- Form fields configuration (name, phone, date, party size, notes)

#### Social Media
- URL + on/off toggle per platform

#### SEO & Tracking *(superadmin only)*
- Meta title and meta description
- GTM ID, GA4 ID
- Meta Pixel ID, Snap Pixel ID, TikTok Pixel ID
- Auto-generated embed code snippets ready to paste into any CMS
- Live JSON-LD preview

#### Theme *(superadmin only)*
- Color palette switcher (preset packs)
- Custom primary color picker
- Font selector (serif / sans-serif options)

#### System *(superadmin only)*
- Admin user management (usernames + passwords)
- Language pair selector
- Business type selector (changes terminology throughout admin)
- Supabase connection test
- Reset all content to defaults

---

## 5. White-Label Specific Features

### Per-Client Launch Process

To onboard a new client, you only need:

```
1. Clone the template repo
2. Create new Supabase project → copy URL + anon key
3. Set environment variables:
     VITE_SUPABASE_URL
     VITE_SUPABASE_ANON_KEY
     ADMIN_TOKEN (set in Supabase secrets)
4. Deploy to Vercel / Netlify / Cloudflare Pages
5. Point client domain → deployment
6. Log in to /admin → fill in all content
7. Hand off credentials to client

Total time: ~30 minutes per client
```

### Configurable Terminology

The admin panel adapts its labels based on `site:type`:

| `site:type` | Catalog label | Items label | Category label |
|---|---|---|---|
| `restaurant` | Menu | Dishes | Categories |
| `salon` | Services | Treatments | Sections |
| `clinic` | Services | Procedures | Departments |
| `store` | Products | Items | Collections |
| `gym` | Programs | Classes | Types |
| `hotel` | Offerings | Rooms / Packages | Categories |

### Language Pairs

| Pair | Target market |
|---|---|
| `ar-en` | Gulf, MENA, Jordan |
| `ar-fr` | North Africa |
| `en-fr` | International / France |
| `en-es` | Latin America, Spain |
| `en-tr` | Turkey |
| `en-de` | Germany, Austria |

### Theme Presets by Industry

| Preset | Best for |
|---|---|
| Dark / moody | Restaurants, lounges, rooftops, nightlife |
| Warm / ivory | Cafes, bakeries, home services |
| Clean / white | Clinics, salons, spas, wellness |
| Bold / modern | Retail, gyms, co-working, tech |
| Earthy / green | Organic, farm-to-table, eco brands |

### WhatsApp Integration
- Floating chat button (always visible, configurable position)
- Pre-filled message template from admin
- Click-to-WhatsApp on all CTAs

### Reservation / Booking Form
Repurposed per business type:

| Type | Form purpose |
|---|---|
| Restaurant | Table reservation |
| Salon / Spa | Appointment booking |
| Clinic | Consultation request |
| Store | Product inquiry |
| Any | Callback request |

---

## 6. Frontend Architecture

### Component Tree

```
App
└── RouterProvider
    ├── Root (layout)
    │   ├── SiteHeader (transparent on home hero, solid on scroll)
    │   ├── Outlet
    │   │   ├── Home
    │   │   │   ├── HeroSection (image/video bg, transparent nav overlay)
    │   │   │   ├── FeaturedSection (hidden if no featured items)
    │   │   │   ├── StorySection
    │   │   │   └── CtaBanner
    │   │   ├── Catalog (Menu/Services/Products)
    │   │   │   ├── CategoryNav (sticky, scroll-spy, horizontal scroll + arrows)
    │   │   │   ├── SearchBar (mobile: inside header; desktop: in nav)
    │   │   │   ├── ViewToggle (card ↔ list)
    │   │   │   └── CatalogSection[] → CatalogCard / CatalogRow
    │   │   ├── About
    │   │   │   ├── StorySection
    │   │   │   └── ValuesSection
    │   │   ├── Contact
    │   │   │   ├── ContactInfo
    │   │   │   ├── MapEmbed
    │   │   │   └── ReservationForm (toggleable)
    │   │   ├── Gallery (optional)
    │   │   └── Offers (optional)
    │   └── SiteFooter
    └── Admin (lazy loaded, separate bundle)
        ├── LoginScreen
        └── Dashboard
            ├── Sidebar + MobileDrawer
            └── Sections[] (see admin features above)
```

### Context / State

```
RestaurantContext (or SiteContext for white-label)
├── data: SiteData            # all content from Supabase
├── loading: boolean
├── lang: "primary" | "secondary"
├── setLang: fn
├── text(primary, secondary)  # returns correct language string
├── saveData: fn              # saves to Supabase KV
└── resetData: fn
```

### Key UI Behaviours

| Feature | Behaviour |
|---|---|
| Transparent navbar | Mobile only, home page only, turns solid after 10px scroll |
| Scroll-spy | Active category tab follows page scroll, nav auto-scrolls to active tab |
| View toggle | Card (grid) on desktop default, list on mobile default |
| Search | Mobile: icon beside hamburger dispatched via CustomEvent; Desktop: inline |
| Bilingual | Full UI switches between primary/secondary language via context |
| RTL/LTR | `dir` attribute on root element switches based on active language |
| Featured section | Hidden automatically if no items are marked featured |

---

## 7. SEO & GEO Architecture

### SEO (Google, Bing)

#### Per-page meta tags
```html
<title>{seo.title} — {brand.name}</title>
<meta name="description" content="{seo.description}" />
<link rel="canonical" href="{origin}{pathname}" />
<meta property="og:title" content="{seo.title}" />
<meta property="og:description" content="{seo.description}" />
<meta property="og:image" content="{hero.desktop_image}" />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
```

#### JSON-LD Schemas

**Homepage:**
```json
{
  "@type": "LocalBusiness",         // or Restaurant, MedicalBusiness, etc.
  "name": "",
  "alternateName": "",              // second language name
  "description": "",
  "url": "",
  "telephone": "",
  "email": "",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "",
    "addressLocality": "",
    "addressCountry": ""
  },
  "geo": {
    "@type": "GeoCoordinates",      // enables Google Maps pack
    "latitude": "",
    "longitude": ""
  },
  "openingHoursSpecification": [],
  "priceRange": "$$",
  "servesCuisine": [],              // or serviceType, productOffered
  "hasMenu": "{origin}/menu",
  "sameAs": ["{instagram}", "{facebook}"],
  "aggregateRating": {}             // populated once reviews are available
}
```

**WebSite schema:**
```json
{
  "@type": "WebSite",
  "name": "",
  "url": "",
  "inLanguage": ["ar", "en"],
  "potentialAction": {
    "@type": "SearchAction",
    "target": "{origin}/menu?q={search_term_string}"
  }
}
```

**Catalog page — ItemList:**
```json
{
  "@type": "ItemList",
  "name": "Menu",
  "itemListElement": [
    {
      "@type": "MenuItem",
      "name": "",
      "description": "",
      "offers": { "price": "", "priceCurrency": "" }
    }
  ]
}
```

**Contact page — FAQPage:**
```json
{
  "@type": "FAQPage",
  "mainEntity": [
    { "name": "What are your opening hours?", "acceptedAnswer": { "text": "" } },
    { "name": "Do you accept reservations?",  "acceptedAnswer": { "text": "" } },
    { "name": "Where are you located?",       "acceptedAnswer": { "text": "" } }
  ]
}
```

**Inner pages — BreadcrumbList:**
```json
{
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "position": 1, "name": "Home", "item": "{origin}" },
    { "position": 2, "name": "Menu", "item": "{origin}/menu" }
  ]
}
```

---

### GEO (ChatGPT, Perplexity, Google AI Overview, Claude)

GEO = making your content easy for AI to read, summarize, and cite.

#### Content rules
| Rule | Why |
|---|---|
| Every item has a clear English name AND description | AI parsers read this verbatim when answering "what does X serve?" |
| About page is plain-prose, factual, first-person | AI summarizers prefer clear declarative sentences over marketing fluff |
| Contact page has structured hours, location, phone in text form (not just image) | AI can extract and cite this directly |
| NAP (Name, Address, Phone) is identical and consistent across all pages | Entity consistency — tells AI this is one real business |
| Brand name appears in the first sentence of every page | Helps AI attribute the content to the right entity |

#### Technical GEO additions
```
speakable schema      → marks key paragraphs AI should read aloud / cite
hasOfferCatalog       → links from LocalBusiness to catalog for crawlability
sameAs (social)       → entity disambiguation across the web
aggregateRating       → trust signal; fetch from Google Places API or Tripadvisor
mentions              → link to neighborhood, city, cuisine type entities
```

#### AI-optimized content structure per page

**Home:**
```
Sentence 1: {Brand} is a {type} located in {city}.
Sentence 2: It serves {cuisine/service type}.
Sentence 3: Open {hours}.
```

**Menu/Services:**
```
Each item: clear name + 1-2 sentence description + price.
No slang, no vague descriptions ("delicious" → useless to AI).
Include ingredients, technique, origin where relevant.
```

**About:**
```
Paragraph 1: Founding story (who, when, where, why).
Paragraph 2: What makes it different.
Paragraph 3: Who it serves.
Avoid: adjectives like "amazing", "world-class", "best".
```

**Contact:**
```
All info in plain text (not embedded in images or iframes only).
Hours in both human-readable AND schema format.
Google Maps link (not just embed).
```

---

## 8. Tracking & Analytics Setup

All configured from admin, no code changes:

```
Google Tag Manager    → single GTM container manages everything below
Google Analytics 4    → page views, events, conversion goals
Meta Pixel            → Facebook / Instagram ad tracking
Snap Pixel            → Snapchat ad tracking
TikTok Pixel          → TikTok ad tracking
WhatsApp click event  → fired on every WhatsApp CTA click
Reservation submit    → fired on form submission
Menu view             → fired when catalog page loads
Item view             → fired when a catalog item is visible (Intersection Observer)
```

Admin generates the exact embed snippets to paste into GTM → no developer needed for pixel setup.

---

## 9. Deployment & Client Handoff

### Per-client checklist

```
Setup
─────
□ Clone template repo
□ Create Supabase project
□ Set env vars (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
□ Set ADMIN_TOKEN in Supabase secrets
□ Deploy to Vercel / Netlify / Cloudflare Pages
□ Add custom domain → wait for SSL

Content
───────
□ Log in to /admin
□ Set business type and language pair
□ Upload logo and favicon
□ Fill in hero media (image + optional mobile video)
□ Fill in brand name, tagline, headline, subheadline
□ Add all catalog items (or bulk import CSV)
□ Fill in contact details
□ Add social media links
□ Set theme / color palette
□ Enable/disable pages (gallery, offers, reservation)
□ Fill in SEO title and description
□ Add GTM ID (client provides this)

Handoff
───────
□ Share /admin URL with client
□ Share admin login credentials
□ Retain superadmin credentials for yourself
□ Document what the client CAN and CANNOT change
□ Schedule 30-min walkthrough call
```

### What you retain as the agency
- Superadmin access to SEO, theme, system settings
- Access to tracking pixels and GTM
- Ability to push code updates across all clients
- Supabase dashboard access (database, storage, functions)

### What the client owns
- Their content (text, images, prices)
- Their admin login
- Their domain name
- Their analytics accounts

---

## 10. Monetization Options (Agency Model)

| Tier | Includes | Monthly price idea |
|---|---|---|
| **Starter** | Website live, client manages own content | $X/mo |
| **Growth** | + SEO setup, GTM, all pixels, monthly report | $XX/mo |
| **Full-service** | + Content updates, menu changes, offers management | $XXX/mo |
| **One-time setup** | Launch fee regardless of tier | $X,XXX |

Upsells:
- Custom domain setup
- Professional photography (hero images, catalog items)
- Google Business Profile optimization (feeds into GEO)
- Social media link-in-bio page
- Monthly SEO performance reports

---

## Summary: Build Checklist

### Already built (from Shesha template)
- [x] Bilingual system (AR + EN) with RTL/LTR
- [x] KV store backend (no migrations)
- [x] Transparent mobile hero navbar
- [x] Scroll-spy category nav
- [x] Card / list view toggle
- [x] Mobile search in header
- [x] Featured items section (auto-hidden if empty)
- [x] Admin dashboard with roles
- [x] Catalog manager (add, edit, delete, reorder, bulk import)
- [x] Hero media (desktop image, mobile image, mobile video URL)
- [x] SEO & tracking tab (GTM, GA4, pixels)
- [x] Theme switcher (3 presets)
- [x] Reservation form toggle
- [x] WhatsApp CTA
- [x] JSON-LD Restaurant schema
- [x] Supabase connection test

### Needs building for full white-label
- [ ] `site:type` selector → dynamic terminology throughout admin
- [ ] Language pair selector (beyond AR/EN)
- [ ] Gallery page + gallery manager in admin
- [ ] Offers/promotions page + manager in admin
- [ ] Page visibility toggles in admin
- [ ] FAQPage JSON-LD on contact page
- [ ] BreadcrumbList schema on inner pages
- [ ] `geo` coordinates field in contact (for map pack)
- [ ] `aggregateRating` (Google Places API integration)
- [ ] Font selector in theme settings
- [ ] Custom primary color picker
- [ ] Deploy script / one-click client setup
- [ ] Client management view (superadmin only, multi-tenant model)
- [ ] WhatsApp floating button (configurable)
- [ ] Booking/reservation form field config
- [ ] speakable schema
