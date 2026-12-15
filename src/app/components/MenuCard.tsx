import { Leaf } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { MenuItem } from '../data/restaurantData';

export function MenuCard({ item }: { item: MenuItem }) {
  const { text, lang } = useRestaurant();

  return (
    <article className="group overflow-hidden border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-foreground/5">
      <div className="relative h-52 overflow-hidden bg-muted">
        <img
          src={item.image}
          alt={text(item.name.ar, item.name.en)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {item.featured && (
          <span className="absolute top-3 bg-primary px-3 py-1 text-xs font-bold text-primary-foreground ltr:left-3 rtl:right-3">
            {text('مميز', 'Featured')}
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-xl font-black text-foreground">{text(item.name.ar, item.name.en)}</h3>
          <span className="shrink-0 border border-border px-3 py-1 text-sm font-black text-foreground">
            {item.price.toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
          </span>
        </div>
        <p className="min-h-12 text-sm leading-6 text-muted-foreground">
          {text(item.description.ar, item.description.en)}
        </p>
        {item.vegetarian && (
          <div className="mt-4 inline-flex items-center gap-1.5 border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-bold text-emerald-400">
            <Leaf size={14} /> {text('نباتي', 'Vegetarian')}
          </div>
        )}
      </div>
    </article>
  );
}
