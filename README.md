# Shesha & Grill Restaurant Website

Complete Figma Make compatible React/Vite project for a one-branch restaurant website.

## What is included

- Arabic and English interface with RTL/LTR support.
- Home page inspired by modern Levantine restaurant websites.
- Searchable food menu with categories, prices, images, featured items, and vegetarian labels.
- About page, contact/reservation page, WhatsApp link, and footer.
- Admin dashboard at `/admin` for editing restaurant identity, contact details, and menu categories/items.
- Local persistence through browser storage so edits are visible immediately.
- Backend-ready Supabase Edge Function sample in `supabase/functions/server`.

## Main Figma Make files

```text
src/
├── main.tsx
├── app/
│   ├── App.tsx
│   ├── routes.ts
│   ├── components/
│   │   ├── SiteHeader.tsx
│   │   ├── SiteFooter.tsx
│   │   └── MenuCard.tsx
│   ├── context/
│   │   └── RestaurantContext.tsx
│   ├── data/
│   │   └── restaurantData.ts
│   └── pages/
│       ├── Home.tsx
│       ├── Menu.tsx
│       ├── About.tsx
│       ├── Contact.tsx
│       ├── NotFound.tsx
│       └── admin/Admin.tsx
└── styles/
    ├── fonts.css
    ├── index.css
    ├── tailwind.css
    └── theme.css
```

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The latest local build passed successfully.
