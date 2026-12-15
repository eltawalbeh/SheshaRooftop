import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search, X } from 'lucide-react';
import { MenuCard } from '../components/MenuCard';
import { useRestaurant } from '../context/RestaurantContext';
import { SeoHead } from '../components/SeoHead';

export function Menu() {
  const { data, text, lang } = useRestaurant();
  const location = useLocation();
  const navigate = useNavigate();

  // Read the hash from the URL on first load (e.g. /menu#grills → 'grills')
  const hashId = location.hash.replace('#', '');
  const [active, setActive] = useState(hashId || (data.menu[0]?.id ?? ''));
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);
  const navScrollRef = useRef<HTMLDivElement>(null);

  function updateScrollIndicators() {
    const el = navScrollRef.current;
    if (!el) return;
    setCanScrollStart(el.scrollLeft !== 0);
    setCanScrollEnd(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }

  useEffect(() => {
    updateScrollIndicators();
    const el = navScrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollIndicators, { passive: true });
    const ro = new ResizeObserver(updateScrollIndicators);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', updateScrollIndicators); ro.disconnect(); };
  }, [data.menu]);

  function scrollNav(dir: 'start' | 'end') {
    const el = navScrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.6;
    // In RTL the logical scroll direction is inverted in some browsers
    el.scrollBy({ left: dir === 'end' ? amount : -amount, behavior: 'smooth' });
  }

  // When the page loads with a hash in the URL, scroll to that section
  useEffect(() => {
    const id = location.hash.replace('#', '');
    if (id) {
      setActive(id);
      // Small delay so the page has rendered before scrolling
      const t = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(t);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleCategories = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return data.menu;
    return data.menu
      .map((category) => ({
        ...category,
        items: category.items.filter((item) =>
          `${item.name.ar} ${item.name.en} ${item.description.ar} ${item.description.en}`
            .toLowerCase()
            .includes(clean)
        ),
      }))
      .filter((category) => category.items.length);
  }, [data.menu, query]);

  function closeSearch() {
    setSearchOpen(false);
    setQuery('');
  }

  const menuSchema = {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: text('قائمة الطعام والمشروبات', 'Food & Drinks Menu'),
    description: text(
      'قائمة مطعم شيشة روف توب الكاملة — مازة، مشاوي، حلويات وشيشة',
      'Full Shesha Rooftop menu — mezze, grills, desserts and shisha'
    ),
    inLanguage: ['ar', 'en'],
    hasMenuSection: data.menu.map((cat) => ({
      '@type': 'MenuSection',
      name: cat.title.en,
      alternateName: cat.title.ar,
      ...(cat.note ? { description: cat.note.en } : {}),
      hasMenuItem: cat.items.map((item) => ({
        '@type': 'MenuItem',
        name: item.name.en,
        alternateName: item.name.ar,
        description: item.description.en,
        image: item.image || undefined,
        suitableForDiet: item.vegetarian
          ? 'https://schema.org/VegetarianDiet'
          : undefined,
        offers: {
          '@type': 'Offer',
          price: item.price,
          priceCurrency: 'JOD',
          availability: 'https://schema.org/InStock',
        },
      })),
    })),
  };

  return (
    <>
      <SeoHead
        title={`${text('القائمة', 'Menu')} | ${text(data.brand.ar, data.brand.en)}`}
        description={text(
          'قائمة مطعم شيشة روف توب — مازة باردة وساخنة، مشاوي، ترويقة، حلويات، مشروبات وشيشة معسل. الأسعار بالدينار الأردني.',
          'Shesha Rooftop menu — cold & hot mezze, grills, breakfast, desserts, drinks and shisha. Prices in JOD.'
        )}
        canonical="/menu"
        lang={lang}
        jsonLd={menuSchema}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            {text('يرجى إعلامنا بأي نوع من الحساسية', 'Please inform us about any allergies')}
          </p>
          <h1
            className="mt-3 text-3xl font-black text-foreground md:text-5xl"
            style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
          >
            {text('القائمة', 'Menu')}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {text(
              'الأسعار تشمل خدمة المطعم ولا تشمل أي رسوم توصيل خارجية.',
              'Prices include restaurant service and exclude external delivery fees.',
            )}
          </p>
        </div>

        {/* Sticky category bar */}
        <nav aria-label={text('تصفح الأقسام', 'Browse categories')} className="sticky top-[76px] z-30 -mx-4 border-y border-border bg-background/95 backdrop-blur md:mx-0 md:border">
          <div className="flex items-stretch">
            {searchOpen ? (
              <div className="flex flex-1 items-center gap-2 px-4 py-3 mx-[0px] my-[10px]">
                <Search size={16} className="shrink-0 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={text('ابحث في المنيو...', 'Search menu...')}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                <button onClick={closeSearch} className="shrink-0 text-muted-foreground hover:text-foreground transition">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="relative flex flex-1 min-w-0 my-[10px]">
                  {/* Start fade + arrow */}
                  {canScrollStart && (
                    <>
                      <div
                        className="pointer-events-none absolute start-0 top-0 bottom-0 w-10 z-10"
                        style={{ background: lang === 'ar' ? 'linear-gradient(to left, transparent, var(--color-background))' : 'linear-gradient(to right, transparent, var(--color-background))' }}
                      />
                      <button
                        onClick={() => scrollNav('start')}
                        className="absolute start-0 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground transition"
                        aria-label={text('تمرير لليمين', 'Scroll left')}
                      >
                        {lang === 'ar' ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                      </button>
                    </>
                  )}
                  <div
                    ref={navScrollRef}
                    className="flex flex-1 gap-0 overflow-x-auto scrollbar-none"
                  >
                    {data.menu.map((category) => (
                      <button
                        key={category.id}
                        onClick={(e) => {
                          setActive(category.id);
                          navigate(`/menu#${category.id}`, { replace: true });
                          document.getElementById(category.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          (e.currentTarget as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                        }}
                        className={`shrink-0 whitespace-nowrap px-4 py-3 text-sm font-bold border-b-2 transition ${
                          active === category.id
                            ? 'border-foreground text-foreground'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {text(category.title.ar, category.title.en)}
                      </button>
                    ))}
                  </div>
                  {/* End fade + arrow */}
                  {canScrollEnd && (
                    <>
                      <div
                        className="pointer-events-none absolute end-0 top-0 bottom-0 w-10 z-10"
                        style={{ background: lang === 'ar' ? 'linear-gradient(to right, transparent, var(--color-background))' : 'linear-gradient(to left, transparent, var(--color-background))' }}
                      />
                      <button
                        onClick={() => scrollNav('end')}
                        className="absolute end-0 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground transition"
                        aria-label={text('تمرير لليسار', 'Scroll right')}
                      >
                        {lang === 'ar' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </>
                  )}
                </div>
                <div className="flex shrink-0 items-stretch border-s border-border">
                  <button
                    onClick={() => setViewMode('card')}
                    className={`px-3 transition ${viewMode === 'card' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-label={text('عرض بطاقات', 'Card view')}
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 transition border-s border-border ${viewMode === 'list' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-label={text('عرض قائمة', 'List view')}
                  >
                    <List size={15} />
                  </button>
                  <button
                    onClick={() => setSearchOpen(true)}
                    className="border-s border-border px-4 text-muted-foreground hover:text-foreground transition"
                    aria-label={text('بحث في القائمة', 'Search menu')}
                  >
                    <Search size={17} />
                  </button>
                </div>
              </>
            )}
          </div>
        </nav>

        <div className="mt-10 grid gap-14">
          {visibleCategories.map((category) => (
            <section id={category.id} key={category.id} className="scroll-mt-32">
              <div className="mb-5 flex flex-col justify-between gap-2 border-b border-border pb-4 md:flex-row md:items-end">
                <div>
                  <h2
                    className="text-3xl font-black text-foreground"
                    style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
                  >
                    {text(category.title.ar, category.title.en)}
                  </h2>
                  {category.note && (
                    <p className="mt-1 text-muted-foreground">
                      {text(category.note.ar, category.note.en)}
                    </p>
                  )}
                </div>
                <span className="text-sm font-bold text-muted-foreground/60">
                  {category.items.length} {lang === 'ar' ? 'أصناف' : 'items'}
                </span>
              </div>
              {viewMode === 'card' ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {category.items.map((item) => (
                    <MenuCard key={item.id} item={item} variant="card" />
                  ))}
                </div>
              ) : (
                <div className="border border-border bg-card px-4">
                  {category.items.map((item) => (
                    <MenuCard key={item.id} item={item} variant="list" />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
