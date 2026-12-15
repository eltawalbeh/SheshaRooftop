import { Leaf } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { MenuItem } from '../data/restaurantData';

export function MenuCard({ item }: { item: MenuItem }) {
  const { text, lang } = useRestaurant();

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E1D1BF] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden bg-[#EFE0CD]">
        <img
          src={item.image}
          alt={text(item.name.ar, item.name.en)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {item.featured && (
          <span className="absolute top-3 rounded-full bg-[#C93C2E] px-3 py-1 text-xs font-bold text-white ltr:left-3 rtl:right-3">
            {text('مميز', 'Featured')}
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-xl font-black text-[#241B14]">{text(item.name.ar, item.name.en)}</h3>
          <span className="shrink-0 rounded-full bg-[#F7F0E6] px-3 py-1 text-sm font-black text-[#7B1F19]">
            {item.price.toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
          </span>
        </div>
        <p className="min-h-12 text-sm leading-6 text-[#6F5844]">{text(item.description.ar, item.description.en)}</p>
        {item.vegetarian && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <Leaf size={14} /> {text('نباتي', 'Vegetarian')}
          </div>
        )}
      </div>
    </article>
  );
}
