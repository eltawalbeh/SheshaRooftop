import { Leaf, UtensilsCrossed } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { MenuItem } from '../data/restaurantData';

// Consistent accent hue per item (warm, Middle-Eastern-inspired palette)
const PLACEHOLDERS = [
  { bg: '#3d2b1f', text: '#c9a87c' },
  { bg: '#1f3028', text: '#7cb899' },
  { bg: '#2b2035', text: '#a890c9' },
  { bg: '#352018', text: '#c97c4a' },
  { bg: '#1a2e38', text: '#6aafbf' },
  { bg: '#312018', text: '#bf9d6a' },
];

function palette(id: string) {
  const h = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return PLACEHOLDERS[h % PLACEHOLDERS.length];
}

interface MenuCardProps {
  item: MenuItem;
  variant?: 'card' | 'list';
}

export function MenuCard({ item, variant = 'card' }: MenuCardProps) {
  const { text, lang } = useRestaurant();

  if (variant === 'list') {
    return (
      <article className="group flex items-center gap-4 border-b border-border/60 py-4 last:border-0 transition hover:bg-foreground/[0.02] px-1">
        {/* Thumbnail or initial circle */}
        <div className="shrink-0 h-14 w-14 overflow-hidden border border-border">
          {item.image ? (
            <img
              src={item.image}
              alt={text(item.name.ar, item.name.en)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{ background: palette(item.id).bg }}
            >
              <span
                className="text-xl font-black leading-none"
                style={{ color: palette(item.id).text }}
                aria-hidden="true"
              >
                {(item.name.ar || item.name.en || '?')[0]}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-black text-foreground leading-snug">
                {text(item.name.ar, item.name.en)}
              </h3>
              {item.featured && (
                <span className="inline-block bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {text('مميز', 'Featured')}
                </span>
              )}
              {item.vegetarian && (
                <span className="inline-flex items-center gap-1 border border-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                  <Leaf size={10} /> {text('نباتي', 'Veg')}
                </span>
              )}
            </div>
            {(item.description.ar || item.description.en) && (
              <p className="mt-0.5 text-sm text-muted-foreground line-clamp-1">
                {text(item.description.ar, item.description.en)}
              </p>
            )}
          </div>
          <span className="shrink-0 border border-border px-3 py-1 text-sm font-black text-foreground whitespace-nowrap">
            {(item.price ?? 0).toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
          </span>
        </div>
      </article>
    );
  }

  // Card variant
  const pal = palette(item.id);
  const hasImage = Boolean(item.image);

  return (
    <article className="group overflow-hidden border border-border bg-card transition duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-xl hover:shadow-black/20">
      {/* Image or placeholder */}
      <div className="relative h-52 overflow-hidden">
        {hasImage ? (
          <img
            src={item.image}
            alt={text(item.name.ar, item.name.en)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className="relative flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center"
            style={{ background: `linear-gradient(135deg, ${pal.bg} 0%, ${pal.bg}cc 100%)` }}
          >
            {/* Dot-grid pattern */}
            <svg
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id={`dot-${item.id}`}
                  x="0" y="0" width="20" height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="10" cy="10" r="1" fill={pal.text} opacity="0.18" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#dot-${item.id})`} />
            </svg>

            {/* Ghost icon */}
            <UtensilsCrossed
              size={20}
              style={{ color: pal.text, opacity: 0.25 }}
              className="relative"
              aria-hidden="true"
            />

            {/* Item name displayed in placeholder */}
            <p
              className="relative z-10 text-lg font-black leading-snug"
              style={{ color: pal.text }}
            >
              {item.name.ar}
            </p>
            {item.name.en && (
              <p
                className="relative z-10 text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: pal.text, opacity: 0.5 }}
              >
                {item.name.en}
              </p>
            )}
          </div>
        )}

        {/* Featured badge */}
        {item.featured && (
          <span className="absolute top-3 bg-primary px-3 py-1 text-xs font-bold text-primary-foreground ltr:left-3 rtl:right-3">
            {text('مميز', 'Featured')}
          </span>
        )}

        {/* No-image label */}
        {!hasImage && (
          <span className="absolute bottom-3 border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/40 ltr:right-3 rtl:left-3">
            {text('صورة قريباً', 'Photo soon')}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-lg font-black leading-snug text-foreground">
            {text(item.name.ar, item.name.en)}
          </h3>
          <span className="shrink-0 border border-border px-3 py-1 text-sm font-black text-foreground">
            {(item.price ?? 0).toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
          </span>
        </div>

        {(item.description.ar || item.description.en) ? (
          <p className="text-sm leading-6 text-muted-foreground line-clamp-3">
            {text(item.description.ar, item.description.en)}
          </p>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground/30 italic">
            {text('لا يوجد وصف بعد', 'No description yet')}
          </p>
        )}

        {item.vegetarian && (
          <div className="mt-4 inline-flex items-center gap-1.5 border border-emerald-800 bg-emerald-950/50 px-3 py-1 text-xs font-bold text-emerald-400">
            <Leaf size={12} /> {text('نباتي', 'Vegetarian')}
          </div>
        )}
      </div>
    </article>
  );
}
