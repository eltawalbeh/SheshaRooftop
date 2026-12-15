import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MenuCard } from '../components/MenuCard';
import { useRestaurant } from '../context/RestaurantContext';

export function Menu() {
  const { data, text, lang } = useRestaurant();
  const [active, setActive] = useState(data.menu[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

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

  function closeSearch() {
    setSearchOpen(false);
    setQuery('');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <div className="mb-8 text-center">
        <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">
          {text('يرجى إعلامنا بأي نوع من الحساسية', 'Please inform us about any allergies')}
        </p>
        <h1
          className="mt-3 text-3xl font-black text-white md:text-5xl"
          style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
        >
          {text('القائمة', 'Menu')}
        </h1>
        <p className="mt-3 text-neutral-500">
          {text('الأسعار تشمل خدمة المطعم ولا تشمل أي رسوم توصيل خارجية.', 'Prices include restaurant service and exclude external delivery fees.')}
        </p>
      </div>

      {/* Single sticky row: tabs + search button/input */}
      <div className="sticky top-[76px] z-30 -mx-4 border-y border-white/10 bg-[#0a0a0a]/95 backdrop-blur md:mx-0 md:border">
        <div className="flex items-stretch">

          {searchOpen ? (
            /* Expanded search input — fills the whole bar */
            <div className="flex flex-1 items-center gap-2 px-4 py-3 mx-[0px] my-[10px]">
              <Search size={16} className="shrink-0 text-neutral-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={text('ابحث في المنيو...', 'Search menu...')}
                className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-neutral-600"
              />
              <button onClick={closeSearch} className="shrink-0 text-neutral-500 hover:text-white transition">
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              {/* Category tabs — scrollable */}
              <div className="flex flex-1 gap-0 overflow-x-auto scrollbar-none mx-[0px] my-[10px]">
                {data.menu.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      setActive(category.id);
                      document.getElementById(category.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`shrink-0 whitespace-nowrap px-4 py-3 text-sm font-bold border-b-2 transition ${
                      active === category.id
                        ? 'border-white text-white'
                        : 'border-transparent text-neutral-500 hover:text-white'
                    }`}
                  >
                    {text(category.title.ar, category.title.en)}
                  </button>
                ))}
              </div>

              {/* Search button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="shrink-0 border-s border-white/10 px-4 text-neutral-500 hover:text-white transition"
                aria-label={text('بحث', 'Search')}
              >
                <Search size={17} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-14">
        {visibleCategories.map((category) => (
          <section id={category.id} key={category.id} className="scroll-mt-32">
            <div className="mb-5 flex flex-col justify-between gap-2 border-b border-white/10 pb-4 md:flex-row md:items-end">
              <div>
                <h2
                  className="text-3xl font-black text-white"
                  style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
                >
                  {text(category.title.ar, category.title.en)}
                </h2>
                {category.note && (
                  <p className="mt-1 text-neutral-500">{text(category.note.ar, category.note.en)}</p>
                )}
              </div>
              <span className="text-sm font-bold text-neutral-600">
                {category.items.length} {lang === 'ar' ? 'أصناف' : 'items'}
              </span>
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
