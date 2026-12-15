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
  const [viewMode, setViewMode] = useState<'card' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'card'
  );
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const programmaticScroll = useRef(false);

  // Scroll-spy: watch each category section with IntersectionObserver
  useEffect(() => {
    if (!data.menu.length) return;
    const ids = data.menu.map(c => c.id);

    const observer = new IntersectionObserver(
      (entries) => {
        if (programmaticScroll.current) return;
        // Pick the topmost visible section
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visible.length) return;
        const id = visible[0].target.id;
        if (id && ids.includes(id)) {
          setActive(id);
          navigate(`/menu#${id}`, { replace: true });
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    );

    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [data.menu]); // eslint-disable-line react-hooks/exhaustive-deps

  // Whenever active changes, scroll the matching tab into view in the nav
  useEffect(() => {
    const btn = tabRefs.current[active];
    if (!btn) return;
    btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [active]);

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

  // Listen for the search trigger dispatched by SiteHeader on mobile
  useEffect(() => {
    const handler = () => setSearchOpen(true);
    window.addEventListener('menu-search-open', handler);
    return () => window.removeEventListener('menu-search-open', handler);
  }, []);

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
            style={{ fontFamily: "'Thmanyah Sans', sans-serif", fontWeight: 400 }}
          >
            {text('القائمة', 'Menu')}
          </h1>
          {(data.menuSubtitle?.ar || data.menuSubtitle?.en) && (
            <p className="mt-3 text-muted-foreground">
              {text(data.menuSubtitle.ar, data.menuSubtitle.en)}
            </p>
          )}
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
                <div className="flex flex-1 min-w-0 items-center my-[10px]">
                  {/* Start arrow — takes up its own space, no overlap */}
                  <button
                    onClick={() => scrollNav('start')}
                    className={`shrink-0 flex h-full w-8 items-center justify-center border-e border-border text-muted-foreground hover:text-foreground transition ${canScrollStart ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    aria-label={text('تمرير لليمين', 'Scroll backward')}
                    tabIndex={canScrollStart ? 0 : -1}
                  >
                    {lang === 'ar' ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                  </button>

                  {/* Scrollable category list */}
                  <div
                    ref={navScrollRef}
                    className="flex flex-1 gap-0 overflow-x-auto scrollbar-none"
                  >
                    {data.menu.map((category) => (
                      <button
                        key={category.id}
                        ref={el => { tabRefs.current[category.id] = el; }}
                        onClick={() => {
                          setActive(category.id);
                          navigate(`/menu#${category.id}`, { replace: true });
                          // Suppress the IO during programmatic scroll so it doesn't fight back
                          programmaticScroll.current = true;
                          document.getElementById(category.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          setTimeout(() => { programmaticScroll.current = false; }, 800);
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

                  {/* End arrow — takes up its own space, no overlap */}
                  <button
                    onClick={() => scrollNav('end')}
                    className={`shrink-0 flex h-full w-8 items-center justify-center border-s border-border text-muted-foreground hover:text-foreground transition ${canScrollEnd ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    aria-label={text('تمرير لليسار', 'Scroll forward')}
                    tabIndex={canScrollEnd ? 0 : -1}
                  >
                    {lang === 'ar' ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
                  </button>
                </div>
                <div className="flex shrink-0 items-stretch border-s border-border">
                  <button
                    onClick={() => setViewMode(viewMode === 'card' ? 'list' : 'card')}
                    className="flex items-center gap-1.5 px-3 text-muted-foreground hover:text-foreground transition text-xs font-bold whitespace-nowrap"
                    aria-label={viewMode === 'card' ? text('عرض قائمة', 'List view') : text('عرض بطاقات', 'Grid view')}
                  >
                    {viewMode === 'card' ? <List size={14} /> : <LayoutGrid size={14} />}
                    <span className="hidden sm:inline">
                      {viewMode === 'card' ? text('قائمة', 'List view') : text('شبكة', 'Grid view')}
                    </span>
                  </button>
                  <button
                    onClick={() => setSearchOpen(true)}
                    className="hidden md:flex border-s border-border px-4 text-muted-foreground hover:text-foreground transition items-center"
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
                    style={{ fontFamily: "'Thmanyah Sans', sans-serif", fontWeight: 400 }}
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
                <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3">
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
