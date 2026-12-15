import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MenuCard } from '../components/MenuCard';
import { useRestaurant } from '../context/RestaurantContext';

export function Menu() {
  const { data, text, lang } = useRestaurant();
  const [active, setActive] = useState(data.menu[0]?.id ?? '');
  const [query, setQuery] = useState('');

  const visibleCategories = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return data.menu;
    return data.menu
      .map((category) => ({
        ...category,
        items: category.items.filter((item) =>
          `${item.name.ar} ${item.name.en} ${item.description.ar} ${item.description.en}`.toLowerCase().includes(clean)
        ),
      }))
      .filter((category) => category.items.length);
  }, [data.menu, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <div className="mb-8 text-center">
        <p className="font-bold text-[#C93C2E]">{text('يرجى إعلامنا بأي نوع من الحساسية', 'Please inform us about any allergies')}</p>
        <h1 className="mt-2 text-5xl font-black">{text('القائمة', 'Menu')}</h1>
        <p className="mt-3 text-[#6F5844]">{text('الأسعار تشمل خدمة المطعم ولا تشمل أي رسوم توصيل خارجية.', 'Prices include restaurant service and exclude external delivery fees.')}</p>
      </div>

      <div className="sticky top-[76px] z-30 -mx-4 border-y border-[#E1D1BF] bg-[#F7F0E6]/95 px-4 py-4 backdrop-blur md:mx-0 md:rounded-lg md:border">
        <div className="mb-3 flex items-center gap-2 rounded-full bg-white px-4 py-3 shadow-sm">
          <Search size={18} className="text-[#8B6B53]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text('ابحث في المنيو', 'Search the menu')}
            className="w-full bg-transparent outline-none"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {data.menu.map((category) => (
            <button
              key={category.id}
              onClick={() => {
                setActive(category.id);
                document.getElementById(category.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${active === category.id ? 'bg-[#7B1F19] text-white' : 'bg-white text-[#4B382B]'}`}
            >
              {text(category.title.ar, category.title.en)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-14">
        {visibleCategories.map((category) => (
          <section id={category.id} key={category.id} className="scroll-mt-44">
            <div className="mb-5 flex flex-col justify-between gap-2 md:flex-row md:items-end">
              <div>
                <h2 className="text-3xl font-black">{text(category.title.ar, category.title.en)}</h2>
                {category.note && <p className="mt-1 text-[#8B6B53]">{text(category.note.ar, category.note.en)}</p>}
              </div>
              <span className="text-sm font-bold text-[#8B6B53]">{category.items.length} {lang === 'ar' ? 'أصناف' : 'items'}</span>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {category.items.map((item) => <MenuCard key={item.id} item={item} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
