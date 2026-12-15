import { Link } from 'react-router';
import { useState, useRef, useEffect } from 'react';
import {
  Plus, RotateCcw, Save, Trash2, Eye, PlusCircle,
  Building2, UtensilsCrossed, LayoutDashboard, Upload, Link2, X, Leaf, Star,
  Search, Copy, Check, Info, ExternalLink
} from 'lucide-react';
import { RestaurantProvider, useRestaurant } from '../../context/RestaurantContext';
import { defaultRestaurantData, type MenuCategory, type MenuItem, type RestaurantData } from '../../data/restaurantData';

/* ─── SEO Config ─── */
type SeoConfig = {
  gtmId: string;
  ga4Id: string;
  metaPixelId: string;
  snapPixelId: string;
  tiktokPixelId: string;
  seoTitle: string;
  seoDescription: string;
};

const SEO_KEY = 'shesha_seo_config_v1';
const defaultSeo: SeoConfig = { gtmId: '', ga4Id: '', metaPixelId: '', snapPixelId: '', tiktokPixelId: '', seoTitle: '', seoDescription: '' };

function loadSeo(): SeoConfig {
  try { const r = localStorage.getItem(SEO_KEY); return r ? { ...defaultSeo, ...JSON.parse(r) } : defaultSeo; } catch { return defaultSeo; }
}

/* ─── Entry ─── */
export function Admin() {
  return (
    <RestaurantProvider>
      <AdminShell />
    </RestaurantProvider>
  );
}

type Section = 'overview' | 'identity' | 'menu-public' | 'menu-add' | 'seo';

/* ─── Shell with sidebar ─── */
function AdminShell() {
  const { data, saveData, resetData, text, lang, setLang } = useRestaurant();
  const [draft, setDraft] = useState<RestaurantData>(data);
  const [section, setSection] = useState<Section>('overview');
  const [saved, setSaved] = useState(false);
  const [seo, setSeo] = useState<SeoConfig>(loadSeo);

  useEffect(() => {
    const handler = (e: Event) => setSection((e as CustomEvent).detail as Section);
    document.addEventListener('admin-nav', handler);
    return () => document.removeEventListener('admin-nav', handler);
  }, []);

  function commit() {
    saveData(draft);
    localStorage.setItem(SEO_KEY, JSON.stringify(seo));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  const totalItems = draft.menu.reduce((sum, c) => sum + c.items.length, 0);

  const nav: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: 'overview',    label: text('نظرة عامة', 'Overview'),              icon: <LayoutDashboard size={18} /> },
    { id: 'identity',    label: text('هوية الموقع', 'Site Identity'),       icon: <Building2 size={18} /> },
    { id: 'menu-public', label: text('المنيو — عرض عام', 'Menu — Public'), icon: <Eye size={18} /> },
    { id: 'menu-add',    label: text('المنيو — إضافة صنف', 'Add Item'),    icon: <PlusCircle size={18} /> },
    { id: 'seo',         label: text('SEO والتتبع', 'SEO & Tracking'),      icon: <Search size={18} /> },
  ];

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]" dir={lang === 'ar' ? 'rtl' : 'ltr'}>

      {/* ── Sidebar ── */}
      <aside className="hidden w-64 shrink-0 flex-col border-e border-white/10 bg-[#0d0d0d] md:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <p
            className="text-2xl leading-none text-white"
            style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
          >
            {text(draft.brand.ar, draft.brand.en)}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">Admin Panel</p>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {nav.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-bold transition text-start ${
                section === item.id
                  ? 'bg-white text-black'
                  : 'text-neutral-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 p-4 flex flex-col gap-2">
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="w-full border border-white/20 py-2 text-sm font-bold text-white hover:bg-white/5 transition"
          >
            {lang === 'ar' ? 'English' : 'عربي'}
          </button>
          <Link to="/" className="block w-full border border-white/20 py-2 text-center text-sm font-bold text-white hover:bg-white/5 transition">
            {text('عرض الموقع', 'View Site')}
          </Link>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-1 flex-col">

        {/* Top bar */}
        <header className="border-b border-white/10 bg-[#0d0d0d] px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-neutral-600">{text('لوحة الإدارة', 'Admin Dashboard')}</p>
            <h1 className="text-xl font-black text-white">{nav.find((n) => n.id === section)?.label}</h1>
          </div>
          <div className="flex gap-2">
            {saved && (
              <span className="flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                ✓ {text('تم الحفظ', 'Saved')}
              </span>
            )}
            <button
              onClick={commit}
              className="inline-flex items-center gap-2 bg-white px-5 py-2 font-bold text-black hover:bg-neutral-200 transition"
            >
              <Save size={16} /> {text('حفظ التعديلات', 'Save Changes')}
            </button>
          </div>
        </header>

        {/* Mobile nav */}
        <div className="flex gap-1 overflow-x-auto border-b border-white/10 bg-[#0d0d0d] px-4 pb-0 md:hidden">
          {nav.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`shrink-0 flex items-center gap-2 px-3 py-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                section === item.id ? 'border-white text-white' : 'border-transparent text-neutral-600'
              }`}
            >
              {item.icon}{item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <main className="flex-1 p-6">
          {section === 'overview' && (
            <OverviewSection
              draft={draft}
              totalItems={totalItems}
              text={text}
              onReset={() => { resetData(); setDraft(defaultRestaurantData); }}
            />
          )}
          {section === 'identity' && (
            <IdentitySection draft={draft} setDraft={setDraft} text={text} />
          )}
          {section === 'menu-public' && (
            <MenuPublicSection draft={draft} setDraft={setDraft} text={text} lang={lang} />
          )}
          {section === 'menu-add' && (
            <MenuAddSection draft={draft} setDraft={setDraft} text={text} lang={lang} />
          )}
          {section === 'seo' && (
            <SeoSection seo={seo} setSeo={setSeo} data={draft} text={text} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ─── Overview ─── */
function OverviewSection({
  draft, totalItems, text, onReset
}: {
  draft: RestaurantData;
  totalItems: number;
  text: (ar: string, en: string) => string;
  onReset: () => void;
}) {
  const seo: SeoConfig = loadSeo();
  const ga4Id = seo.gtmId || seo.ga4Id;

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label={text('التصنيفات', 'Categories')} value={String(draft.menu.length)} />
        <Metric label={text('الأصناف', 'Items')} value={String(totalItems)} />
        <Metric label={text('الفرع', 'Branch')} value={text('فرع واحد', 'Single')} />
      </div>

      {/* Traffic card */}
      <section className="border border-white/10 bg-[#141414] p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-white">{text('الزوار الحاليون', 'Live Traffic')}</h2>
          {ga4Id && (
            <a
              href="https://analytics.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/10 px-3 py-1.5 text-xs font-bold text-neutral-400 hover:text-white hover:border-white/30 transition"
            >
              <ExternalLink size={12} /> {text('فتح GA4', 'Open GA4')}
            </a>
          )}
        </div>

        {ga4Id ? (
          <div className="grid gap-4 md:grid-cols-2">
            {/* Placeholder real-time box */}
            <div className="border border-white/10 bg-[#0a0a0a] p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-600">{text('الزوار الآن', 'Active now')}</p>
              <div className="mt-3 flex items-end gap-3">
                <span className="text-5xl font-black text-white">—</span>
                <span className="mb-1 text-sm text-neutral-600">{text('يحتاج Google Analytics API', 'Requires GA API')}</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-neutral-600">
                {text(
                  'لعرض الأرقام الحقيقية تحتاج ربط Google Analytics Data API من الباك إند.',
                  'To show real numbers, connect the Google Analytics Data API from your backend.'
                )}
              </p>
            </div>

            {/* Quick link to GA4 real-time */}
            <div className="flex flex-col justify-between border border-emerald-900/50 bg-emerald-950/30 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">{text('الحل السريع الآن', 'Quick fix now')}</p>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  {text(
                    'افتح Google Analytics وروح على Reports → Realtime عشان تشوف الزوار مباشرة.',
                    'Open Google Analytics and go to Reports → Realtime to see live visitors.'
                  )}
                </p>
              </div>
              <a
                href="https://analytics.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 bg-white px-4 py-2 text-sm font-bold text-black hover:bg-neutral-200 transition w-fit"
              >
                <ExternalLink size={14} /> {text('فتح GA4 Realtime', 'Open GA4 Realtime')}
              </a>
            </div>
          </div>
        ) : (
          /* No GA configured yet */
          <div className="flex items-start gap-4 border border-white/5 bg-[#0a0a0a] p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center border border-white/10 text-neutral-600">
              <Search size={18} />
            </div>
            <div>
              <p className="font-bold text-white">{text('لم يتم ربط Google Analytics بعد', 'Google Analytics not connected yet')}</p>
              <p className="mt-1 text-sm leading-6 text-neutral-500">
                {text(
                  'روح على تاب SEO والتتبع، أضف Google Tag Manager ID أو GA4 ID، وبعدين احفظ واتبع التعليمات عشان تشوف الترافيك هون.',
                  'Go to the SEO & Tracking tab, add your Google Tag Manager ID or GA4 ID, then save and follow the instructions to see traffic here.'
                )}
              </p>
              <button
                className="mt-3 inline-flex items-center gap-1.5 border border-white/10 px-3 py-1.5 text-xs font-bold text-neutral-400 hover:text-white transition"
                onClick={() => document.dispatchEvent(new CustomEvent('admin-nav', { detail: 'seo' }))}
              >
                {text('الذهاب إلى SEO & Tracking ←', '← Go to SEO & Tracking')}
              </button>
            </div>
          </div>
        )}
      </section>

      <Card title={text('معلومات سريعة', 'Quick Info')}>
        <div className="grid gap-2 text-sm">
          <Row label={text('المطعم', 'Brand')} value={`${draft.brand.ar} / ${draft.brand.en}`} />
          <Row label={text('الهاتف', 'Phone')} value={draft.phone} />
          <Row label={text('البريد', 'Email')} value={draft.email} />
          <Row label={text('العنوان', 'Address')} value={draft.address.ar} />
        </div>
      </Card>

      <div>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 border border-white/20 px-5 py-3 font-bold text-white hover:bg-white/5 transition"
        >
          <RotateCcw size={16} /> {text('إرجاع البيانات الافتراضية', 'Reset to defaults')}
        </button>
      </div>
    </div>
  );
}

/* ─── Identity ─── */
function IdentitySection({
  draft, setDraft, text
}: {
  draft: RestaurantData;
  setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
}) {
  return (
    <div className="grid gap-6">
      <Card title={text('هوية الموقع', 'Brand Identity')}>
        <div className="grid gap-4 md:grid-cols-2">
          <LocalizedField label={text('اسم المطعم', 'Restaurant Name')} value={draft.brand} onChange={(brand) => setDraft({ ...draft, brand })} />
          <LocalizedField label={text('الشعار النصي', 'Tagline')} value={draft.tagline} onChange={(tagline) => setDraft({ ...draft, tagline })} />
          <LocalizedField label={text('عنوان الهيرو', 'Hero Title')} value={draft.heroTitle} onChange={(heroTitle) => setDraft({ ...draft, heroTitle })} />
          <LocalizedField label={text('وصف الهيرو', 'Hero Subtitle')} value={draft.heroSubtitle} onChange={(heroSubtitle) => setDraft({ ...draft, heroSubtitle })} textarea />
          <LocalizedField label={text('قصة المطعم', 'Story Title')} value={draft.storyTitle} onChange={(storyTitle) => setDraft({ ...draft, storyTitle })} />
          <LocalizedField label={text('نص القصة', 'Story')} value={draft.story} onChange={(story) => setDraft({ ...draft, story })} textarea />
          <Field label={text('صورة الهيرو (رابط)', 'Hero Image (URL)')} value={draft.heroImage} onChange={(heroImage) => setDraft({ ...draft, heroImage })} />
          <Field label={text('إنستغرام', 'Instagram')} value={draft.instagram} onChange={(instagram) => setDraft({ ...draft, instagram })} />
        </div>
      </Card>

      <Card title={text('معلومات التواصل', 'Contact Details')}>
        <div className="grid gap-4 md:grid-cols-2">
          <LocalizedField label={text('العنوان', 'Address')} value={draft.address} onChange={(address) => setDraft({ ...draft, address })} />
          <LocalizedField label={text('ساعات العمل', 'Opening Hours')} value={draft.hours} onChange={(hours) => setDraft({ ...draft, hours })} />
          <Field label={text('الهاتف', 'Phone')} value={draft.phone} onChange={(phone) => setDraft({ ...draft, phone })} />
          <Field label={text('واتساب (رقم دولي)', 'WhatsApp (international)')} value={draft.whatsapp} onChange={(whatsapp) => setDraft({ ...draft, whatsapp })} />
          <Field label={text('البريد الإلكتروني', 'Email')} value={draft.email} onChange={(email) => setDraft({ ...draft, email })} />
        </div>
      </Card>
    </div>
  );
}

/* ─── Menu Public View ─── */
function MenuPublicSection({
  draft, setDraft, text, lang
}: {
  draft: RestaurantData;
  setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
  lang: string;
}) {
  const [activeCategory, setActiveCategory] = useState(draft.menu[0]?.id ?? '');

  function removeItem(catIdx: number, itemIdx: number) {
    const menu = draft.menu.map((c, ci) =>
      ci === catIdx ? { ...c, items: c.items.filter((_, ii) => ii !== itemIdx) } : c
    );
    setDraft({ ...draft, menu });
  }

  function removeCategory(catIdx: number) {
    setDraft({ ...draft, menu: draft.menu.filter((_, ci) => ci !== catIdx) });
  }

  return (
    <div className="grid gap-6">
      {/* Category tabs */}
      <div className="flex gap-0 overflow-x-auto border-b border-white/10 bg-[#141414] -mx-6 px-6">
        {draft.menu.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 whitespace-nowrap px-5 py-3 text-sm font-bold border-b-2 transition ${
              activeCategory === cat.id ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-white'
            }`}
          >
            {text(cat.title.ar, cat.title.en)}
          </button>
        ))}
      </div>

      {draft.menu.map((cat, catIdx) => cat.id !== activeCategory ? null : (
        <div key={cat.id}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-black" style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}>
              {text(cat.title.ar, cat.title.en)}
            </h2>
            <button
              onClick={() => removeCategory(catIdx)}
              className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm font-bold text-white hover:bg-white/10 transition"
            >
              <Trash2 size={14} /> {text('حذف التصنيف', 'Delete category')}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cat.items.map((item, itemIdx) => (
              <PublicItemCard
                key={item.id}
                item={item}
                text={text}
                lang={lang}
                onDelete={() => removeItem(catIdx, itemIdx)}
              />
            ))}
            {cat.items.length === 0 && (
              <p className="col-span-3 py-8 text-center text-neutral-500 border border-dashed border-white/10">
                {text('لا يوجد أصناف في هذا التصنيف', 'No items in this category yet')}
              </p>
            )}
          </div>
        </div>
      ))}

      {draft.menu.length === 0 && (
        <p className="py-12 text-center text-neutral-400">
          {text('لا يوجد تصنيفات بعد. أضف تصنيفاً جديداً من قسم إضافة الصنف.', 'No categories yet. Add one from the Add Item section.')}
        </p>
      )}
    </div>
  );
}

function PublicItemCard({
  item, text, lang, onDelete
}: {
  item: MenuItem;
  text: (ar: string, en: string) => string;
  lang: string;
  onDelete: () => void;
}) {
  return (
    <div className="group relative border border-white/10 bg-[#141414] overflow-hidden">
      <div className="relative h-44 overflow-hidden bg-neutral-800">
        <img src={item.image} alt={text(item.name.ar, item.name.en)} className="h-full w-full object-cover" />
        <div className="absolute inset-0 flex items-start justify-between p-2">
          {item.featured && (
            <span className="inline-flex items-center gap-1 bg-black px-2 py-1 text-[10px] font-bold text-white">
              <Star size={10} /> {text('مميز', 'Featured')}
            </span>
          )}
          {item.vegetarian && (
            <span className="inline-flex items-center gap-1 bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white ms-auto">
              <Leaf size={10} /> {text('نباتي', 'Veg')}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-black text-white">{text(item.name.ar, item.name.en)}</h3>
          <span className="shrink-0 border border-white/10 px-2 py-0.5 text-xs font-black text-white">
            {item.price.toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
          </span>
        </div>
        <p className="mt-1 text-xs leading-5 text-neutral-500">{text(item.description.ar, item.description.en)}</p>
        <button
          onClick={onDelete}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-white transition"
        >
          <Trash2 size={13} /> {text('حذف', 'Delete')}
        </button>
      </div>
    </div>
  );
}

/* ─── Menu Add Item ─── */
function MenuAddSection({
  draft, setDraft, text, lang
}: {
  draft: RestaurantData;
  setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
  lang: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [imagePreview, setImagePreview] = useState('');
  const [newCategoryName, setNewCategoryName] = useState({ ar: '', en: '' });
  const [showNewCat, setShowNewCat] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const emptyForm = (): Omit<MenuItem, 'id'> & { categoryId: string } => ({
    categoryId: draft.menu[0]?.id ?? '',
    name: { ar: '', en: '' },
    description: { ar: '', en: '' },
    price: 0,
    image: '',
    featured: false,
    vegetarian: false,
  });

  const [form, setForm] = useState(emptyForm);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImagePreview(result);
      setForm((f) => ({ ...f, image: result }));
    };
    reader.readAsDataURL(file);
  }

  function handleAddCategory() {
    if (!newCategoryName.ar.trim()) return;
    const newCat: MenuCategory = {
      id: `cat-${Date.now()}`,
      title: newCategoryName,
      items: [],
    };
    const menu = [...draft.menu, newCat];
    setDraft({ ...draft, menu });
    setForm((f) => ({ ...f, categoryId: newCat.id }));
    setNewCategoryName({ ar: '', en: '' });
    setShowNewCat(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.ar.trim() || !form.categoryId) return;

    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      name: form.name,
      description: form.description,
      price: form.price,
      image: form.image || draft.heroImage,
      featured: form.featured,
      vegetarian: form.vegetarian,
    };

    const menu = draft.menu.map((cat) =>
      cat.id === form.categoryId ? { ...cat, items: [...cat.items, newItem] } : cat
    );
    setDraft({ ...draft, menu });
    setForm(emptyForm());
    setImagePreview('');
    setSuccessMsg(text('تمت إضافة الصنف بنجاح!', 'Item added successfully!'));
    window.setTimeout(() => setSuccessMsg(''), 2500);
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_340px]">

      {/* Form */}
      <form onSubmit={handleSubmit} className="grid gap-5">

        {successMsg && (
          <div className="border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-700">
            ✓ {successMsg}
          </div>
        )}

        {/* Category */}
        <Card title={text('التصنيف', 'Category')}>
          <div className="grid gap-3">
            {draft.menu.length > 0 ? (
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-11 w-full border border-white/10 bg-[#1c1c1c] text-white px-3 outline-none focus:border-white/30 transition"
              >
                <option value="">{text('— اختر تصنيفاً —', '— Select a category —')}</option>
                {draft.menu.map((cat) => (
                  <option key={cat.id} value={cat.id}>{text(cat.title.ar, cat.title.en)}</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-neutral-500">{text('لا يوجد تصنيفات بعد. أضف تصنيفاً جديداً.', 'No categories yet. Add one below.')}</p>
            )}

            {!showNewCat ? (
              <button type="button" onClick={() => setShowNewCat(true)} className="inline-flex items-center gap-2 text-sm font-bold text-white underline">
                <Plus size={14} /> {text('إضافة تصنيف جديد', 'Add new category')}
              </button>
            ) : (
              <div className="border border-white/10 bg-[#1c1c1c] p-4 grid gap-3">
                <p className="text-sm font-bold text-white">{text('اسم التصنيف الجديد', 'New category name')}</p>
                <input
                  value={newCategoryName.ar}
                  onChange={(e) => setNewCategoryName({ ...newCategoryName, ar: e.target.value })}
                  placeholder={text('الاسم بالعربي', 'Arabic name')}
                  className="h-10 w-full border border-white/10 bg-[#141414] text-white px-3 outline-none focus:border-white/30 transition"
                />
                <input
                  value={newCategoryName.en}
                  onChange={(e) => setNewCategoryName({ ...newCategoryName, en: e.target.value })}
                  placeholder="English name"
                  className="h-10 w-full border border-white/10 bg-[#141414] text-white px-3 outline-none focus:border-white/30 transition"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={handleAddCategory} className="bg-white px-4 py-2 text-sm font-bold text-black hover:bg-neutral-200 transition">
                    {text('إضافة', 'Add')}
                  </button>
                  <button type="button" onClick={() => setShowNewCat(false)} className="border border-white/10 text-white px-4 py-2 text-sm font-bold hover:bg-white/5 transition">
                    {text('إلغاء', 'Cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Item details */}
        <Card title={text('تفاصيل الصنف', 'Item Details')}>
          <div className="grid gap-4 md:grid-cols-2">
            <LocalizedField
              label={text('اسم الصنف', 'Item Name')}
              value={form.name}
              onChange={(name) => setForm({ ...form, name })}
            />
            <LocalizedField
              label={text('الوصف', 'Description')}
              value={form.description}
              onChange={(description) => setForm({ ...form, description })}
              textarea
            />
            <div>
              <label className="mb-2 block text-sm font-bold text-neutral-600">{text('السعر', 'Price')}</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="h-11 w-full border border-white/10 bg-[#1c1c1c] text-white px-3 outline-none focus:border-white/30 transition"
                />
                <span className="shrink-0 text-sm font-bold text-neutral-400">{text('د.أ', 'JOD')}</span>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-6">
              <label className="flex cursor-pointer items-center gap-2 font-bold">
                <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4" />
                <Star size={15} /> {text('مميز', 'Featured')}
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-bold text-emerald-700">
                <input type="checkbox" checked={Boolean(form.vegetarian)} onChange={(e) => setForm({ ...form, vegetarian: e.target.checked })} className="h-4 w-4" />
                <Leaf size={15} /> {text('نباتي', 'Vegetarian')}
              </label>
            </div>
          </div>
        </Card>

        {/* Image */}
        <Card title={text('صورة الصنف', 'Item Image')}>
          <div className="grid gap-4">
            {/* Mode toggle */}
            <div className="flex border border-white/10">
              <button
                type="button"
                onClick={() => { setImageMode('url'); setImagePreview(''); }}
                className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-bold transition ${imageMode === 'url' ? 'bg-white text-black' : 'bg-[#1c1c1c] text-neutral-500 hover:text-white'}`}
              >
                <Link2 size={15} /> {text('رابط URL', 'Image URL')}
              </button>
              <button
                type="button"
                onClick={() => { setImageMode('upload'); setForm((f) => ({ ...f, image: '' })); }}
                className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-bold transition ${imageMode === 'upload' ? 'bg-white text-black' : 'bg-[#1c1c1c] text-neutral-500 hover:text-white'}`}
              >
                <Upload size={15} /> {text('رفع صورة', 'Upload')}
              </button>
            </div>

            {imageMode === 'url' ? (
              <input
                type="url"
                value={form.image}
                onChange={(e) => { setForm({ ...form, image: e.target.value }); setImagePreview(e.target.value); }}
                placeholder="https://example.com/image.jpg"
                className="h-11 w-full border border-white/10 bg-[#1c1c1c] text-white px-3 outline-none focus:border-white/30 transition"
              />
            ) : (
              <div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center gap-3 border-2 border-dashed border-white/20 bg-[#1c1c1c] py-8 hover:border-white/40 transition"
                >
                  <Upload size={28} className="text-neutral-300" />
                  <span className="text-sm font-bold text-neutral-500">
                    {text('اضغط لاختيار صورة', 'Click to select image')}
                  </span>
                  <span className="text-xs text-neutral-400">
                    {text('سيتم ربطها بالباك إند لاحقاً', 'Will be connected to backend later')}
                  </span>
                </button>
              </div>
            )}

            {/* Preview */}
            {(imagePreview || form.image) && (
              <div className="relative">
                <img
                  src={imagePreview || form.image}
                  alt="preview"
                  className="h-48 w-full object-cover border border-white/10"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => { setImagePreview(''); setForm((f) => ({ ...f, image: '' })); }}
                  className="absolute top-2 end-2 bg-black p-1 text-white hover:bg-neutral-800"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </Card>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-white px-8 py-4 font-black text-black hover:bg-neutral-200 transition w-full md:w-auto"
        >
          <UtensilsCrossed size={18} /> {text('إضافة الصنف إلى المنيو', 'Add Item to Menu')}
        </button>
      </form>

      {/* Live preview card */}
      <div className="hidden md:block">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-400">{text('معاينة مباشرة', 'Live Preview')}</p>
        <div className="border border-white/10 bg-[#141414] overflow-hidden sticky top-6">
          <div className="relative h-44 bg-neutral-800 overflow-hidden">
            {(imagePreview || form.image) ? (
              <img
                src={imagePreview || form.image}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-neutral-300">
                <UtensilsCrossed size={40} />
              </div>
            )}
            {form.featured && (
              <span className="absolute top-2 start-2 bg-black px-2 py-1 text-[10px] font-bold text-white">
                ★ {text('مميز', 'Featured')}
              </span>
            )}
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-black text-white">
                {form.name.ar || text('اسم الصنف', 'Item name')}
              </h3>
              <span className="shrink-0 border border-white/10 px-2 py-0.5 text-xs font-black text-white">
                {form.price.toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US')} {text('د.أ', 'JOD')}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-neutral-500">
              {form.description.ar || text('الوصف يظهر هنا', 'Description appears here')}
            </p>
            {form.vegetarian && (
              <span className="mt-2 inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <Leaf size={10} /> {text('نباتي', 'Vegetarian')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── SEO & Tracking ─── */
function SeoSection({ seo, setSeo, data, text }: {
  seo: SeoConfig;
  setSeo: (s: SeoConfig) => void;
  data: RestaurantData;
  text: (ar: string, en: string) => string;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  function copy(key: string, value: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  function CopyBtn({ id, value }: { id: string; value: string }) {
    const done = copied === id;
    return (
      <button
        onClick={() => copy(id, value)}
        disabled={!value.trim()}
        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold transition disabled:opacity-30 ${done ? 'border-emerald-500 text-emerald-400' : 'border-white/20 text-neutral-400 hover:text-white hover:border-white/40'}`}
      >
        {done ? <><Check size={12} /> {text('تم النسخ', 'Copied')}</> : <><Copy size={12} /> {text('نسخ', 'Copy')}</>}
      </button>
    );
  }

  /* ── Script generators ── */
  const startHead = (() => {
    const parts: string[] = [];
    if (seo.gtmId.trim()) parts.push(
`<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${seo.gtmId.trim()}');</script>
<!-- End Google Tag Manager -->`);
    if (seo.ga4Id.trim()) parts.push(
`<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${seo.ga4Id.trim()}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${seo.ga4Id.trim()}');
</script>
<!-- End Google Analytics 4 -->`);
    return parts.join('\n\n');
  })();

  const endHead = (() => {
    const parts: string[] = [];
    if (seo.metaPixelId.trim()) parts.push(
`<!-- Meta Pixel -->
<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${seo.metaPixelId.trim()}');
fbq('track','PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=${seo.metaPixelId.trim()}&ev=PageView&noscript=1"/></noscript>
<!-- End Meta Pixel -->`);
    if (seo.snapPixelId.trim()) parts.push(
`<!-- Snapchat Pixel -->
<script type='text/javascript'>
(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?
a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
a.queue=[];var s='script';r=t.createElement(s);r.async=!0;
r.src=n;var u=t.getElementsByTagName(s)[0];
u.parentNode.insertBefore(r,u);})(window,document,
'https://sc-static.net/scevent.min.js');
snaptr('init','${seo.snapPixelId.trim()}',{'user_email':'__INSERT_USER_EMAIL__'});
snaptr('track','PAGE_VIEW');
</script>
<!-- End Snapchat Pixel -->`);
    if (seo.tiktokPixelId.trim()) parts.push(
`<!-- TikTok Pixel -->
<script>
!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],
ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
ttq.load('${seo.tiktokPixelId.trim()}');ttq.page();}(window,document,'ttq');
</script>
<!-- End TikTok Pixel -->`);

    /* JSON-LD structured data */
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      "name": data.brand.en,
      "alternateName": data.brand.ar,
      "description": seo.seoDescription || data.heroSubtitle.en,
      "url": typeof window !== 'undefined' ? window.location.origin : '',
      "telephone": data.phone,
      "email": data.email,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": data.address.en,
        "addressCountry": "JO"
      },
      "openingHours": data.hours.en,
      "servesCuisine": ["Lebanese", "Middle Eastern", "Levantine"],
      "priceRange": "$$",
      "sameAs": [data.instagram],
    };
    parts.push(
`<!-- Structured Data (JSON-LD) -->
<script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
</script>`);
    return parts.join('\n\n');
  })();

  const startBody = seo.gtmId.trim()
    ? `<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${seo.gtmId.trim()}"\nheight="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->`
    : '';

  const fields = [
    { id: 'head-start', label: 'Start of <head>', sublabel: text('GTM + GA4', 'GTM + GA4'), value: startHead },
    { id: 'head-end',   label: 'End of <head>',   sublabel: text('Meta Pixel + Snap + TikTok + JSON-LD', 'Meta Pixel + Snap + TikTok + JSON-LD'), value: endHead },
    { id: 'body-start', label: 'Start of <body>', sublabel: text('GTM noscript', 'GTM noscript'), value: startBody },
    { id: 'body-end',   label: 'End of <body>',   sublabel: text('(فارغ حالياً)', '(empty for now)'), value: '' },
  ];

  const checklist = [
    { done: Boolean(seo.seoTitle), label: text('عنوان الصفحة (SEO Title)', 'Page title (SEO Title)') },
    { done: Boolean(seo.seoDescription), label: text('وصف الصفحة (Meta Description)', 'Meta description') },
    { done: Boolean(seo.gtmId || seo.ga4Id), label: text('Google Analytics / GTM', 'Google Analytics / GTM') },
    { done: Boolean(seo.metaPixelId), label: text('Meta Pixel', 'Meta Pixel') },
    { done: true, label: text('البيانات المنظمة JSON-LD (تلقائي)', 'Structured data JSON-LD (auto)') },
    { done: Boolean(data.address.en), label: text('عنوان المطعم محدد', 'Restaurant address set') },
    { done: Boolean(data.phone), label: text('رقم الهاتف محدد', 'Phone number set') },
    { done: Boolean(data.instagram), label: text('Instagram محدد', 'Instagram set') },
  ];

  return (
    <div className="grid gap-6">

      {/* Instructions banner */}
      <div className="flex gap-3 border border-white/10 bg-[#141414] p-4">
        <Info size={18} className="shrink-0 text-neutral-500 mt-0.5" />
        <div className="text-sm text-neutral-400 leading-6">
          {text(
            'بعد إدخال الـ IDs، انسخ كل كود وحطه في Figma Make ← Settings ← General ← Custom Code في الحقل المناسب.',
            'After entering your IDs, copy each snippet and paste it into Figma Make → Settings → General → Custom Code in the matching field.'
          )}
          <a
            href="https://help.figma.com"
            target="_blank"
            rel="noopener noreferrer"
            className="ms-2 inline-flex items-center gap-1 text-white underline hover:no-underline"
          >
            {text('كيف؟', 'How?')} <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* SEO Checklist */}
      <Card title={text('قائمة التحقق — SEO', 'SEO Checklist')}>
        <div className="grid gap-2">
          {checklist.map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center border text-[10px] font-black ${item.done ? 'border-emerald-500 bg-emerald-950 text-emerald-400' : 'border-white/10 text-neutral-600'}`}>
                {item.done ? '✓' : '○'}
              </span>
              <span className={item.done ? 'text-neutral-300' : 'text-neutral-600'}>{item.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* SEO Basics */}
      <Card title={text('معلومات SEO الأساسية', 'Basic SEO Info')}>
        <div className="grid gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-neutral-400">
              {text('عنوان الصفحة (SEO Title)', 'SEO Title')}
              <span className="ms-2 font-normal text-neutral-600">({seo.seoTitle.length}/60)</span>
            </label>
            <input
              value={seo.seoTitle}
              onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })}
              maxLength={60}
              placeholder="Shesha Rooftop - شيشة روف توب | إربد"
              className="h-11 w-full border border-white/10 bg-[#1c1c1c] px-3 text-white outline-none focus:border-white/30 transition"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-neutral-400">
              {text('وصف الصفحة (Meta Description)', 'Meta Description')}
              <span className="ms-2 font-normal text-neutral-600">({seo.seoDescription.length}/155)</span>
            </label>
            <textarea
              value={seo.seoDescription}
              onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })}
              maxLength={155}
              rows={3}
              placeholder={text('مطعم شيشة روف توب في إربد — شيشة، مشاوي، مازة وأجواء روف توب مميزة على شارع فوزي الملقي.', 'Shesha Rooftop in Irbid — shisha, grills, mezze and unique rooftop vibes on Fawzi Al-Mulki St.')}
              className="w-full border border-white/10 bg-[#1c1c1c] px-3 py-2 text-white outline-none focus:border-white/30 transition"
            />
            <p className="mt-1 text-xs text-neutral-600">{text('هاد بتحطه في Figma Make ← Settings ← General ← Meta description', 'Add this to Figma Make → Settings → General → Meta description')}</p>
          </div>
        </div>
      </Card>

      {/* Tracking IDs */}
      <Card title={text('معرّفات التتبع', 'Tracking IDs')}>
        <div className="grid gap-4 md:grid-cols-2">
          <TrackingField
            label="Google Tag Manager"
            hint="GTM-XXXXXXX"
            value={seo.gtmId}
            onChange={(v) => setSeo({ ...seo, gtmId: v })}
            badge="Recommended"
          />
          <TrackingField
            label="Google Analytics 4"
            hint="G-XXXXXXXXXX"
            value={seo.ga4Id}
            onChange={(v) => setSeo({ ...seo, ga4Id: v })}
            badge={seo.gtmId ? text('اختياري مع GTM', 'Optional with GTM') : ''}
          />
          <TrackingField
            label="Meta Pixel"
            hint="XXXXXXXXXXXXXXX"
            value={seo.metaPixelId}
            onChange={(v) => setSeo({ ...seo, metaPixelId: v })}
          />
          <TrackingField
            label="Snapchat Pixel"
            hint="xxxxxxxx-xxxx-xxxx-xxxx"
            value={seo.snapPixelId}
            onChange={(v) => setSeo({ ...seo, snapPixelId: v })}
          />
          <TrackingField
            label="TikTok Pixel"
            hint="CXXXXXXXXXXXXXXXXX"
            value={seo.tiktokPixelId}
            onChange={(v) => setSeo({ ...seo, tiktokPixelId: v })}
          />
        </div>
      </Card>

      {/* Generated scripts */}
      <Card title={text('الأكواد الجاهزة — انسخها في Figma Make', 'Ready Scripts — Paste into Figma Make')}>
        <div className="grid gap-5">
          {fields.map((f) => (
            <div key={f.id}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-sm font-bold text-white">{f.label}</span>
                  <span className="ms-2 text-xs text-neutral-600">{f.sublabel}</span>
                </div>
                <CopyBtn id={f.id} value={f.value} />
              </div>
              <pre className={`min-h-12 overflow-x-auto whitespace-pre-wrap break-all border border-white/10 bg-[#0a0a0a] p-3 font-mono text-[11px] leading-5 ${f.value ? 'text-neutral-300' : 'text-neutral-700 italic'}`}>
                {f.value || text('(فارغ — لا يوجد كود لهذا الحقل)', '(empty — no code for this field)')}
              </pre>
            </div>
          ))}

          <div className="flex gap-3 border border-white/10 bg-[#0d0d0d] p-4 text-sm text-neutral-500">
            <span className="text-lg leading-none">↗</span>
            <span>
              {text(
                'افتح Figma Make ← Settings ← General ← Custom Code، وانسخ كل كود في حقله الصح.',
                'Open Figma Make → Settings → General → Custom Code, then paste each snippet into the matching field.'
              )}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function TrackingField({ label, hint, value, onChange, badge }: {
  label: string; hint: string; value: string; onChange: (v: string) => void; badge?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <span className="text-sm font-bold text-neutral-400">{label}</span>
        {badge && <span className="border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-neutral-600">{badge}</span>}
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        className="h-10 w-full border border-white/10 bg-[#1c1c1c] px-3 font-mono text-sm text-white outline-none placeholder:text-neutral-700 focus:border-white/30 transition"
      />
    </div>
  );
}

/* ─── Shared UI ─── */
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-white/10 bg-[#141414] p-5">
      <h2 className="mb-5 text-lg font-black text-white">{title}</h2>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-white/10 bg-[#141414] p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-neutral-600">{label}</p>
      <p className="mt-2 text-4xl font-black text-white">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 border-b border-white/5 pb-2">
      <span className="w-28 shrink-0 font-bold text-neutral-500">{label}</span>
      <span className="text-white">{value}</span>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-neutral-400">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-full border border-white/10 bg-[#1c1c1c] px-3 text-white outline-none focus:border-white/30 transition" />
    </label>
  );
}

function LocalizedField({ label, value, onChange, textarea = false }: { label: string; value: { ar: string; en: string }; onChange: (v: { ar: string; en: string }) => void; textarea?: boolean }) {
  const cls = "w-full border border-white/10 bg-[#1c1c1c] px-3 py-2 text-white outline-none focus:border-white/30 transition";
  return (
    <div>
      <span className="mb-2 block text-sm font-bold text-neutral-400">{label}</span>
      <div className="grid gap-2">
        {textarea
          ? <>
              <textarea value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} placeholder="عربي" rows={3} className={cls} />
              <textarea value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} placeholder="English" rows={3} className={cls} />
            </>
          : <>
              <input value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} placeholder="عربي" className={`h-10 ${cls}`} />
              <input value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} placeholder="English" className={`h-10 ${cls}`} />
            </>
        }
      </div>
    </div>
  );
}
