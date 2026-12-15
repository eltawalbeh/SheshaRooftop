import { Link } from 'react-router';
import { ThemeLogo } from '../../components/ThemeLogo';
import { useState, useRef, useEffect } from 'react';
import { loadTheme, applyTheme, type SiteTheme } from '../../utils/theme';
import {
  RotateCcw, Save, Trash2, PlusCircle, LayoutDashboard,
  Upload, Link2, X, Leaf, Star, Search, Copy, Check, Info,
  ExternalLink, LogOut, Lock, User, Eye, EyeOff, AlertCircle,
  Edit2, Building2, UtensilsCrossed, ChevronDown, ChevronUp, Shield,
  Phone, Plus, Menu as MenuIcon, CheckCircle, ImageOff,
  Globe, AlertTriangle, Wifi, WifiOff, Loader2,
  CheckCircle2, ServerCrash, RefreshCw,
} from 'lucide-react';
import { RestaurantProvider, useRestaurant } from '../../context/RestaurantContext';
import {
  defaultRestaurantData,
  type MenuCategory, type MenuItem, type RestaurantData,
} from '../../data/restaurantData';
import {
  saveRestaurantData, saveSeoConfig, fetchSeoConfig,
  saveThemeToApi, uploadMediaFile,
  getAdminToken,
  testServerConnection, type ConnectionStatus,
  type SeoConfig,
} from '../../utils/api';

/* ═══════════════════════════════════════════
   TYPES
═══════════════════════════════════════════ */

type Role = 'superadmin' | 'admin';
type AuthUser = { username: string; role: Role; displayName: string };
type Section =
  | 'overview'
  | 'brand' | 'story' | 'contact'
  | 'menu-table' | 'menu-add' | 'menu-bulk'
  | 'seo'
  | 'system';
type SaveState = 'idle' | 'saving' | 'saved';

/* ═══════════════════════════════════════════
   CONSTANTS & AUTH
═══════════════════════════════════════════ */

// ⚠ Change these credentials before deploying to production
const USERS: { username: string; password: string; role: Role; displayName: string }[] = [
  { username: 'superadmin', password: 'shesha@2026', role: 'superadmin', displayName: 'Super Admin' },
  { username: 'admin',      password: 'menu@2026',   role: 'admin',      displayName: 'Admin' },
];

const AUTH_KEY = 'shesha_admin_session_v1';
const SEO_KEY  = 'shesha_seo_config_v1'; // local cache key
const defaultSeo: SeoConfig = {
  gtmId: '', ga4Id: '', metaPixelId: '',
  snapPixelId: '', tiktokPixelId: '',
  seoTitle: '', seoDescription: '',
};

function loadSession(): AuthUser | null {
  try { const r = sessionStorage.getItem(AUTH_KEY); return r ? JSON.parse(r) : null; }
  catch { return null; }
}
function saveSession(u: AuthUser) { sessionStorage.setItem(AUTH_KEY, JSON.stringify(u)); }
function clearSession() { sessionStorage.removeItem(AUTH_KEY); }
function loadSeo(): SeoConfig {
  try { const r = localStorage.getItem(SEO_KEY); return r ? { ...defaultSeo, ...JSON.parse(r) } : defaultSeo; }
  catch { return defaultSeo; }
}

function at(lang: string, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}

/* ═══════════════════════════════════════════
   ENTRY
═══════════════════════════════════════════ */

export function Admin() {
  return <RestaurantProvider><AdminShell /></RestaurantProvider>;
}

function AdminShell() {
  const [user, setUser] = useState<AuthUser | null>(loadSession);
  if (!user) return <LoginScreen onLogin={(u) => { saveSession(u); setUser(u); }} />;
  return <Dashboard user={user} onLogout={() => { clearSession(); setUser(null); }} />;
}

/* ═══════════════════════════════════════════
   LOGIN
═══════════════════════════════════════════ */

function LoginScreen({ onLogin }: { onLogin: (u: AuthUser) => void }) {
  const { lang } = useRestaurant();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const match = USERS.find(u => u.username === username.trim() && u.password === password);
    if (!match) { setError(at(lang, 'اسم المستخدم أو كلمة المرور غير صحيحة', 'Incorrect username or password')); return; }
    onLogin({ username: match.username, role: match.role, displayName: match.displayName });
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="flex justify-center"><ThemeLogo height={48} /></div>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
            {at(lang, 'لوحة الإدارة', 'Admin Panel')}
          </p>
        </div>
        <div className="border border-border bg-card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 border border-red-900/60 bg-red-950/30 px-3 py-2.5 text-sm text-red-400">
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {at(lang, 'اسم المستخدم', 'Username')}
              </label>
              <div className="relative">
                <User size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={username} onChange={e => setUsername(e.target.value)}
                  placeholder={at(lang, 'اسم المستخدم', 'username')}
                  className="h-11 w-full border border-border bg-background ps-9 pe-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50"
                  autoComplete="username" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {at(lang, 'كلمة المرور', 'Password')}
              </label>
              <div className="relative">
                <Lock size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full border border-border bg-background ps-9 pe-10 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50"
                  autoComplete="current-password" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <button type="submit"
              className="mt-1 h-11 w-full bg-primary font-black text-primary-foreground hover:bg-primary/90 transition text-sm">
              {at(lang, 'تسجيل الدخول', 'Sign In')}
            </button>
          </form>
        </div>
        <p className="mt-5 text-center text-xs text-muted-foreground/60">
          {at(lang, 'شيشة روف توب · لوحة الإدارة', 'Shesha Rooftop · Admin Panel')}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SIDEBAR NAV STRUCTURE
═══════════════════════════════════════════ */

type NavItem = { id: Section; label: string; icon: React.ReactNode };
type NavGroup = { label: string; superAdminOnly?: boolean; items: NavItem[] };

function getNavGroups(lang: string): NavGroup[] {
  const l = (ar: string, en: string) => lang === 'ar' ? ar : en;
  return [
    {
      label: l('عام', 'General'),
      items: [
        { id: 'overview', label: l('نظرة عامة', 'Overview'), icon: <LayoutDashboard size={15} /> },
      ],
    },
    {
      label: l('محتوى الموقع', 'Website Content'),
      superAdminOnly: true,
      items: [
        { id: 'brand',   label: l('الهوية والصفحة الرئيسية', 'Brand & Homepage'), icon: <Building2 size={15} /> },
        { id: 'story',   label: l('قصتنا', 'Our Story'),                          icon: <Info size={15} /> },
        { id: 'contact', label: l('التواصل والحجز', 'Contact & Reservations'),    icon: <Phone size={15} /> },
      ],
    },
    {
      label: l('القائمة', 'Menu'),
      items: [
        { id: 'menu-table', label: l('جميع الأصناف', 'All Items'),   icon: <UtensilsCrossed size={15} /> },
        { id: 'menu-add',   label: l('إضافة صنف', 'Add Item'),       icon: <PlusCircle size={15} /> },
        { id: 'menu-bulk',  label: l('استيراد جماعي', 'Bulk Import'), icon: <Plus size={15} /> },
      ],
    },
    {
      label: l('التسويق', 'Marketing'),
      superAdminOnly: true,
      items: [
        { id: 'seo', label: l('السيو والتتبع', 'SEO & Tracking'), icon: <Search size={15} /> },
      ],
    },
    {
      label: l('النظام', 'System'),
      superAdminOnly: true,
      items: [
        { id: 'system', label: l('الإعدادات والإعادة', 'Settings & Reset'), icon: <Shield size={15} /> },
      ],
    },
  ];
}

/* ═══════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════ */

function Dashboard({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const { data, saveData, resetData, text, lang, setLang } = useRestaurant();
  const [draft, setDraft] = useState<RestaurantData>(data);
  const [seo, setSeo] = useState<SeoConfig>(loadSeo);
  const [section, setSection] = useState<Section>('overview');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [savedDataSnap, setSavedDataSnap] = useState(() => JSON.stringify(data));
  const [savedSeoSnap,  setSavedSeoSnap]  = useState(() => JSON.stringify(loadSeo()));
  const isDirty = JSON.stringify(draft) !== savedDataSnap || JSON.stringify(seo) !== savedSeoSnap;

  const isSuperAdmin = user.role === 'superadmin';
  const navGroups = getNavGroups(lang);
  const visibleGroups = navGroups.filter(g => !g.superAdminOnly || isSuperAdmin);
  const allowedSections: Section[] = isSuperAdmin
    ? ['overview', 'brand', 'story', 'contact', 'menu-table', 'menu-add', 'menu-bulk', 'seo', 'system']
    : ['overview', 'menu-table', 'menu-add', 'menu-bulk'];

  const currentLabel = navGroups.flatMap(g => g.items).find(i => i.id === section)?.label ?? at(lang, 'نظرة عامة', 'Overview');
  const totalItems = draft.menu.reduce((s, c) => s + c.items.length, 0);

  // Hydrate SEO from API on first load
  useEffect(() => {
    fetchSeoConfig().then((remote) => {
      if (remote) {
        setSeo({ ...defaultSeo, ...remote });
        setSavedSeoSnap(JSON.stringify({ ...defaultSeo, ...remote }));
        localStorage.setItem(SEO_KEY, JSON.stringify(remote));
      }
    }).catch(() => {});
  }, []);

  // When context data updates (API hydration), sync draft if user hasn't edited yet
  useEffect(() => {
    if (JSON.stringify(draft) === savedDataSnap) {
      setDraft(data);
      setSavedDataSnap(JSON.stringify(data));
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  function navigate(s: Section) {
    if (!allowedSections.includes(s)) return;
    setSection(s);
    setMobileOpen(false);
  }

  async function commit() {
    setSaveState('saving');
    setSaveError('');
    const token = getAdminToken();

    // Save to API (source of truth)
    const [dataResult, seoResult] = await Promise.all([
      saveRestaurantData(draft, token),
      saveSeoConfig(seo, token),
    ]);

    if (!dataResult.ok || !seoResult.ok) {
      const err = dataResult.error || seoResult.error || 'Save failed';
      setSaveError(err);
      setSaveState('idle');
      return;
    }

    // Update local context cache on success
    saveData(draft);
    localStorage.setItem(SEO_KEY, JSON.stringify(seo));
    setSavedDataSnap(JSON.stringify(draft));
    setSavedSeoSnap(JSON.stringify(seo));
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2200);
  }

  const SidebarInner = () => (
    <>
      <div className="flex items-center justify-between border-b border-border px-5 py-4 shrink-0">
        <ThemeLogo height={36} />
        <button onClick={() => setMobileOpen(false)} className="text-muted-foreground hover:text-foreground lg:hidden">
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {visibleGroups.map(group => (
          <SidebarGroup key={group.label} group={group} section={section} navigate={navigate} />
        ))}
      </nav>
      <div className="border-t border-border p-3 shrink-0">
        <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-primary text-primary-foreground text-[11px] font-black">
            {user.displayName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{user.displayName}</p>
            <p className="text-[10px] text-muted-foreground">{user.role === 'superadmin' ? at(lang, 'مدير عام', 'Super Admin') : at(lang, 'مدير', 'Admin')}</p>
          </div>
        </div>
        <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition">
          <Globe size={14} /> {lang === 'ar' ? 'English' : 'عربي'}
        </button>
        <Link to="/" target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition">
          <ExternalLink size={14} /> {at(lang, 'عرض الموقع', 'View Site')}
        </Link>
        <button onClick={onLogout}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-sm font-bold text-muted-foreground hover:text-red-400 hover:bg-foreground/5 transition">
          <LogOut size={14} /> {at(lang, 'تسجيل الخروج', 'Sign Out')}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background" dir={lang === 'ar' ? 'rtl' : 'ltr'}>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`
        fixed top-0 start-0 h-full w-56 flex flex-col bg-sidebar border-e border-border z-50
        transition-transform duration-300
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:static lg:translate-x-0 lg:z-auto
      `}>
        <SidebarInner />
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        {/* Sticky top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-sidebar/95 backdrop-blur-sm px-4 md:px-6 py-3 flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="text-muted-foreground hover:text-foreground lg:hidden shrink-0">
            <MenuIcon size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{at(lang, 'لوحة الإدارة', 'Admin Dashboard')}</p>
            <h1 className="text-base font-black text-foreground truncate">{currentLabel}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {saveError && saveState === 'idle' && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-red-400 max-w-xs" title={saveError}>
                <WifiOff size={13} className="shrink-0" /> <span className="line-clamp-2">{saveError}</span>
              </span>
            )}
            {isDirty && saveState === 'idle' && !saveError && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                {at(lang, 'تغييرات غير محفوظة', 'Unsaved changes')}
              </span>
            )}
            {saveState === 'saving' && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-400 animate-pulse" />
                {at(lang, 'جارٍ الحفظ…', 'Saving to Supabase…')}
              </span>
            )}
            {saveState === 'saved' && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <Wifi size={13} /> {at(lang, 'تم الحفظ', 'Saved to cloud')}
              </span>
            )}
            <button onClick={commit} disabled={saveState === 'saving'}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-black transition disabled:opacity-50 ${
                isDirty
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'bg-foreground/10 text-muted-foreground hover:bg-foreground/15 hover:text-foreground'
              }`}>
              <Save size={14} /> {saveState === 'saving' ? at(lang, 'جارٍ الحفظ…', 'Saving…') : at(lang, 'حفظ', 'Save')}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {section === 'overview'   && <OverviewSection draft={draft} totalItems={totalItems} seo={seo} navigate={navigate} text={text} lang={lang} />}
          {section === 'brand'      && <BrandSection draft={draft} setDraft={setDraft} text={text} />}
          {section === 'story'      && <StorySection draft={draft} setDraft={setDraft} text={text} />}
          {section === 'contact'    && <ContactSection draft={draft} setDraft={setDraft} text={text} />}
          {section === 'menu-table' && <MenuTableSection draft={draft} setDraft={setDraft} text={text} lang={lang} />}
          {section === 'menu-add'   && <MenuAddSection draft={draft} setDraft={setDraft} text={text} lang={lang} navigate={navigate} />}
          {section === 'menu-bulk'  && <MenuBulkSection draft={draft} setDraft={setDraft} text={text} lang={lang} navigate={navigate} />}
          {section === 'seo'        && <SeoSection seo={seo} setSeo={setSeo} data={draft} text={text} />}
          {section === 'system'     && (
            <SystemSection lang={lang} onReset={async () => {
              resetData();
              setDraft(defaultRestaurantData);
              setSavedDataSnap(JSON.stringify(defaultRestaurantData));
              // Push reset to Supabase
              await saveRestaurantData(defaultRestaurantData, getAdminToken());
            }} />
          )}
        </main>
      </div>
    </div>
  );
}

function SidebarGroup({ group, section, navigate }: {
  group: NavGroup; section: Section; navigate: (s: Section) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-0.5">
      <button onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-muted-foreground transition">
        {group.label}
        <ChevronDown size={11} className={`transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && (
        <div className="grid gap-0.5 px-2 pb-1">
          {group.items.map(item => (
            <button key={item.id} onClick={() => navigate(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold transition text-start rounded-sm ${
                section === item.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
              }`}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   OVERVIEW
═══════════════════════════════════════════ */

function OverviewSection({ draft, totalItems, seo, navigate, text, lang }: {
  draft: RestaurantData; totalItems: number;
  seo: SeoConfig; navigate: (s: Section) => void;
  text: (ar: string, en: string) => string; lang: string;
}) {
  const allItems = draft.menu.flatMap(c => c.items);
  const missingImages  = allItems.filter(i => !i.image).length;
  const featuredCount  = allItems.filter(i => i.featured).length;
  const seoConnected   = Boolean(seo.gtmId || seo.ga4Id);
  const waConnected    = Boolean(draft.whatsapp);
  const heroSet        = Boolean(draft.heroImage);

  type HealthStatus = 'ok' | 'warn' | 'info';
  const health: { label: string; value: string; status: HealthStatus; action?: () => void }[] = [
    { label: text('القائمة', 'Menu'), value: text(`${totalItems} صنف · ${draft.menu.length} فئات`, `${totalItems} items · ${draft.menu.length} categories`), status: totalItems > 0 ? 'ok' : 'warn', action: totalItems === 0 ? () => navigate('menu-add') : undefined },
    { label: text('الصور الناقصة', 'Missing Images'), value: missingImages > 0 ? text(`${missingImages} صنف بدون صورة`, `${missingImages} item${missingImages > 1 ? 's' : ''} without image`) : text('جميع الأصناف لها صور', 'All items have images'), status: missingImages > 0 ? 'warn' : 'ok', action: missingImages > 0 ? () => navigate('menu-table') : undefined },
    { label: text('الأصناف المميزة', 'Featured Items'), value: text(`${featuredCount} مميز`, `${featuredCount} featured`), status: 'info' },
    { label: text('السيو والتتبع', 'SEO & Tracking'), value: seoConnected ? text('متصل', 'Connected') : text('غير متصل', 'Not connected'), status: seoConnected ? 'ok' : 'warn', action: () => navigate('seo') },
    { label: 'WhatsApp', value: waConnected ? draft.whatsapp : text('غير محدد', 'Not set'), status: waConnected ? 'ok' : 'warn', action: waConnected ? undefined : () => navigate('contact') },
    { label: text('صورة الغلاف', 'Hero Image'), value: heroSet ? text('محددة', 'Set') : text('غير محددة', 'Not set'), status: heroSet ? 'ok' : 'warn', action: heroSet ? undefined : () => navigate('brand') },
  ];

  const quick = [
    { label: text('إضافة صنف', 'Add Menu Item'),   icon: <PlusCircle size={15} />,      action: () => navigate('menu-add') },
    { label: text('استيراد جماعي', 'Bulk Import'), icon: <Plus size={15} />,            action: () => navigate('menu-bulk') },
    { label: text('تعديل القائمة', 'Edit Menu'),   icon: <UtensilsCrossed size={15} />, action: () => navigate('menu-table') },
    { label: text('الهوية والغلاف', 'Brand & Hero'), icon: <Building2 size={15} />,     action: () => navigate('brand') },
    { label: text('السيو والتتبع', 'SEO & Tracking'), icon: <Search size={15} />,       action: () => navigate('seo') },
    { label: text('عرض الموقع', 'View Website'),   icon: <ExternalLink size={15} />,    action: () => window.open('/', '_blank') },
  ];

  return (
    <div className="grid gap-6 max-w-4xl">
      <div className="grid grid-cols-3 gap-3">
        <Metric label={text('الفئات', 'Categories')} value={String(draft.menu.length)} />
        <Metric label={text('الأصناف', 'Items')}     value={String(totalItems)} />
        <Metric label={text('المميزة', 'Featured')}  value={String(featuredCount)} />
      </div>

      <section>
        <SectionHeader title={text('صحة الموقع', 'Site Health')} subtitle={text('هل موقعك جاهز؟', 'Is your website ready?')} />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {health.map((h, i) => {
            const colors = { ok: 'border-emerald-900/40 bg-emerald-950/20', warn: 'border-amber-900/40 bg-amber-950/20', info: 'border-border bg-card' };
            const dots   = { ok: 'bg-emerald-500', warn: 'bg-amber-400', info: 'bg-neutral-600' };
            return (
              <div key={i} className={`border p-3.5 ${colors[h.status]}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dots[h.status]}`} />
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{h.label}</span>
                </div>
                <p className="text-sm font-bold text-foreground ps-3.5">{h.value}</p>
                {h.action && h.status === 'warn' && (
                  <button onClick={h.action} className="mt-2 ms-3.5 text-xs font-bold text-amber-400 hover:text-amber-300 transition underline">
                    {text('إصلاح', 'Fix')} →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <SectionHeader title={text('إجراءات سريعة', 'Quick Actions')} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {quick.map((a, i) => (
            <button key={i} onClick={a.action}
              className="flex items-center gap-2.5 border border-border bg-card px-4 py-3 text-sm font-bold text-foreground/70 hover:text-foreground hover:border-border/60 hover:bg-foreground/5 transition text-start">
              <span className="text-muted-foreground">{a.icon}</span> {a.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title={text('معلومات سريعة', 'Quick Info')} />
        <div className="border border-border bg-card divide-y divide-border/50">
          <Row label={text('الاسم', 'Brand')}   value={`${draft.brand.ar} / ${draft.brand.en}`} />
          <Row label={text('الهاتف', 'Phone')}  value={draft.phone || '—'} />
          <Row label={text('البريد', 'Email')}  value={draft.email || '—'} />
          <Row label={text('العنوان', 'Address')} value={draft.address.en || '—'} />
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════
   BRAND
═══════════════════════════════════════════ */

function BrandSection({ draft, setDraft, text }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
}) {
  const [videoUploading, setVideoUploading] = useState(false);
  const [mobileImgUploading, setMobileImgUploading] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState('');
  const [mobileImgUploadError, setMobileImgUploadError] = useState('');
  const videoFileRef = useRef<HTMLInputElement>(null);
  const mobileImgFileRef = useRef<HTMLInputElement>(null);

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoUploading(true);
    setVideoUploadError('');
    const result = await uploadMediaFile(file);
    setVideoUploading(false);
    if ('error' in result) { setVideoUploadError(result.error); }
    else { setDraft({ ...draft, heroVideoBg: result.url }); }
    e.target.value = '';
  }

  async function handleMobileImgUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMobileImgUploading(true);
    setMobileImgUploadError('');
    const result = await uploadMediaFile(file);
    setMobileImgUploading(false);
    if ('error' in result) { setMobileImgUploadError(result.error); }
    else { setDraft({ ...draft, heroImageMobile: result.url }); }
    e.target.value = '';
  }

  return (
    <div className="grid gap-6 max-w-3xl">
      <Card title={text('هوية العلامة التجارية', 'Brand Identity')} subtitle={text('اسم المطعم والشعارات تظهر في كل الموقع', 'Restaurant name and taglines shown throughout the site')}>
        <div className="grid gap-4 md:grid-cols-2">
          <LocalizedField label="Restaurant Name" value={draft.brand}        onChange={v => setDraft({ ...draft, brand: v })} />
          <LocalizedField label="Tagline"          value={draft.tagline}     onChange={v => setDraft({ ...draft, tagline: v })} />
          <LocalizedField label="Hero Title"       value={draft.heroTitle}   onChange={v => setDraft({ ...draft, heroTitle: v })} />
          <LocalizedField label="Hero Subtitle"    value={draft.heroSubtitle} onChange={v => setDraft({ ...draft, heroSubtitle: v })} textarea />
          <LocalizedField label={text('ملاحظة أسفل عنوان القائمة', 'Menu Page Subtitle')} value={draft.menuSubtitle ?? { ar: '', en: '' }} onChange={v => setDraft({ ...draft, menuSubtitle: v })} textarea />
        </div>
      </Card>
      <Card title={text('الصور والتواصل الاجتماعي', 'Images & Social')} subtitle={text('صورة الغلاف وروابط التواصل', 'Hero background and social links')}>
        <div className="grid gap-4">
          <ImageUrlField label="Hero Image URL (Desktop)" hint="Recommended: 1800 × 900px — always shown on desktop" value={draft.heroImage} onChange={v => setDraft({ ...draft, heroImage: v })} />
          <Field label="Instagram URL" value={draft.instagram} onChange={v => setDraft({ ...draft, instagram: v })} />
        </div>
      </Card>
      <Card title={text('خلفية الجوال', 'Mobile Hero Background')} subtitle={text('فيديو أو صورة تظهر فقط على شاشات الجوال', 'Video or image shown only on mobile — falls back to the main hero image')}>
        <div className="grid gap-6">
          {/* Mobile video */}
          <div>
            <FieldLabel>{text('فيديو الخلفية (جوال)', 'Mobile Background Video')}</FieldLabel>
            <p className="mb-2 text-xs text-muted-foreground/70">
              {text('MP4 موصى به، حجم أقصى ~10 ميغابايت. يظهر بدلاً من الصورة على الجوال.', 'MP4 recommended, max ~10 MB. Replaces the image on mobile.')}
            </p>
            <div className="grid gap-2">
              <input
                type="url"
                value={draft.heroVideoBg ?? ''}
                placeholder="https://…"
                onChange={e => setDraft({ ...draft, heroVideoBg: e.target.value })}
                className="h-10 w-full border border-border bg-muted px-3 text-sm text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50"
              />
              <div className="flex flex-wrap gap-2">
                <input ref={videoFileRef} type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                <button
                  type="button"
                  onClick={() => videoFileRef.current?.click()}
                  disabled={videoUploading}
                  className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition disabled:opacity-50"
                >
                  {videoUploading
                    ? <><Loader2 size={12} className="animate-spin" /> {text('جارٍ الرفع…', 'Uploading…')}</>
                    : <><Upload size={12} /> {text('رفع فيديو', 'Upload video')}</>
                  }
                </button>
                {draft.heroVideoBg && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, heroVideoBg: '' })}
                    className="flex items-center gap-1.5 border border-red-900/50 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-950/30 transition"
                  >
                    <X size={12} /> {text('إزالة', 'Remove')}
                  </button>
                )}
              </div>
              {videoUploadError && <Warn>{videoUploadError}</Warn>}
              {draft.heroVideoBg && (
                <video
                  key={draft.heroVideoBg}
                  src={draft.heroVideoBg}
                  controls muted
                  className="h-40 w-full object-cover border border-border"
                />
              )}
            </div>
          </div>

          {/* Mobile image */}
          <div>
            <FieldLabel>{text('صورة الخلفية للجوال (اختياري)', 'Mobile Background Image (optional)')}</FieldLabel>
            <p className="mb-2 text-xs text-muted-foreground/70">
              {text('تظهر على الجوال عند عدم وجود فيديو. تعود إلى الصورة الرئيسية إذا لم تُحدد.', 'Used on mobile when no video is set. Falls back to the main hero image.')}
            </p>
            <div className="grid gap-2">
              <input
                type="url"
                value={draft.heroImageMobile ?? ''}
                placeholder="https://…"
                onChange={e => setDraft({ ...draft, heroImageMobile: e.target.value })}
                className="h-10 w-full border border-border bg-muted px-3 text-sm text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50"
              />
              <div className="flex flex-wrap gap-2">
                <input ref={mobileImgFileRef} type="file" accept="image/*" className="hidden" onChange={handleMobileImgUpload} />
                <button
                  type="button"
                  onClick={() => mobileImgFileRef.current?.click()}
                  disabled={mobileImgUploading}
                  className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition disabled:opacity-50"
                >
                  {mobileImgUploading
                    ? <><Loader2 size={12} className="animate-spin" /> {text('جارٍ الرفع…', 'Uploading…')}</>
                    : <><Upload size={12} /> {text('رفع صورة', 'Upload image')}</>
                  }
                </button>
                {draft.heroImageMobile && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, heroImageMobile: '' })}
                    className="flex items-center gap-1.5 border border-red-900/50 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-950/30 transition"
                  >
                    <X size={12} /> {text('إزالة', 'Remove')}
                  </button>
                )}
              </div>
              {mobileImgUploadError && <Warn>{mobileImgUploadError}</Warn>}
              {draft.heroImageMobile && (
                <img
                  src={draft.heroImageMobile}
                  alt="mobile background preview"
                  className="h-28 w-full object-cover border border-border"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   OUR STORY
═══════════════════════════════════════════ */

function StorySection({ draft, setDraft, text }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
}) {
  return (
    <div className="grid gap-6 max-w-3xl">
      <Card title={text('قصتنا', 'Our Story')} subtitle={text('تظهر في الصفحة الرئيسية وصفحة قصتنا', 'Displayed on the homepage and About page')}>
        <div className="grid gap-4 md:grid-cols-2">
          <LocalizedField label="Story Title" value={draft.storyTitle} onChange={v => setDraft({ ...draft, storyTitle: v })} />
          <LocalizedField label="Story Text"  value={draft.story}      onChange={v => setDraft({ ...draft, story: v })} textarea />
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   CONTACT
═══════════════════════════════════════════ */

function ContactSection({ draft, setDraft, text }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string;
}) {
  const waValid = /^\d{10,15}$/.test(draft.whatsapp);
  return (
    <div className="grid gap-6 max-w-3xl">
      <Card title={text('تفاصيل التواصل', 'Contact Details')} subtitle={text('تظهر في الترويسة السفلية وصفحة التواصل', 'Shown in the footer and contact page')}>
        <div className="grid gap-4 md:grid-cols-2">
          <LocalizedField label="Address"       value={draft.address} onChange={v => setDraft({ ...draft, address: v })} />
          <LocalizedField label="Opening Hours" value={draft.hours}   onChange={v => setDraft({ ...draft, hours: v })} />
          <Field label="Phone" value={draft.phone} onChange={v => setDraft({ ...draft, phone: v })} hint="+962 7 XXXX XXXX" />
          <div>
            <Field label="WhatsApp (international)" value={draft.whatsapp} onChange={v => setDraft({ ...draft, whatsapp: v })} hint="e.g. 962786060006" />
            {draft.whatsapp && !waValid && <Warn>Digits only, e.g. 962786060006</Warn>}
            {draft.whatsapp && waValid  && <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400"><CheckCircle size={11} /> Valid</p>}
          </div>
          <Field label="Email" value={draft.email} onChange={v => setDraft({ ...draft, email: v })} />
        </div>
      </Card>
      <Card title={text('نموذج الحجز', 'Reservation Form')} subtitle={text('تحكم في ظهور نموذج "احجز طاولة" في صفحة التواصل', 'Control whether the "Reserve a Table" form appears on the contact page')}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-foreground">
              {text('احجز طاولة', 'Reserve a Table')}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {(draft.showReservation ?? true)
                ? text('النموذج ظاهر للزوار', 'Form is visible to visitors')
                : text('النموذج مخفي عن الزوار', 'Form is hidden from visitors')}
            </p>
          </div>
          {/* Toggle switch — always LTR so the knob slides correctly */}
          <button
            type="button"
            role="switch"
            aria-checked={draft.showReservation ?? true}
            onClick={() => setDraft({ ...draft, showReservation: !(draft.showReservation ?? true) })}
            className="shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none"
            style={{ direction: 'ltr', backgroundColor: (draft.showReservation ?? true) ? '#10b981' : 'hsl(var(--muted-foreground) / 0.3)' }}
          >
            <span
              className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
              style={{ transform: (draft.showReservation ?? true) ? 'translateX(24px)' : 'translateX(4px)' }}
            />
          </button>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MENU TABLE
═══════════════════════════════════════════ */

type FlatItem = { item: MenuItem; catIdx: number; itemIdx: number; catTitle: string };

function MenuTableSection({ draft, setDraft, text, lang }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string; lang: string;
}) {
  const [filter, setFilter] = useState('');
  const [editTarget, setEditTarget] = useState<FlatItem | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editCatIdx, setEditCatIdx] = useState<number | null>(null);
  const dragOver = useRef<number | null>(null);

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleSelectCategory(catIdx: number) {
    const ids = draft.menu[catIdx].items.map(i => i.id);
    const allChosen = ids.every(id => selected.has(id));
    setSelected(prev => {
      const next = new Set(prev);
      if (allChosen) ids.forEach(id => next.delete(id));
      else ids.forEach(id => next.add(id));
      return next;
    });
  }

  function selectAll() {
    const ids = draft.menu.flatMap(c => c.items.map(i => i.id));
    setSelected(new Set(ids));
  }

  function clearSelection() { setSelected(new Set()); }

  function deleteSelected() {
    const menu = draft.menu.map(cat => ({
      ...cat,
      items: cat.items.filter(item => !selected.has(item.id)),
    }));
    setDraft({ ...draft, menu });
    setSelected(new Set());
  }

  function toggleFeatured(catIdx: number, itemIdx: number) {
    const menu = draft.menu.map((c, ci) =>
      ci !== catIdx ? c : { ...c, items: c.items.map((it, ii) => ii !== itemIdx ? it : { ...it, featured: !it.featured }) }
    );
    setDraft({ ...draft, menu });
  }

  function toggleVeg(catIdx: number, itemIdx: number) {
    const menu = draft.menu.map((c, ci) =>
      ci !== catIdx ? c : { ...c, items: c.items.map((it, ii) => ii !== itemIdx ? it : { ...it, vegetarian: !it.vegetarian }) }
    );
    setDraft({ ...draft, menu });
  }

  function deleteItem(catIdx: number, itemIdx: number) {
    const menu = draft.menu.map((c, ci) =>
      ci !== catIdx ? c : { ...c, items: c.items.filter((_, ii) => ii !== itemIdx) }
    );
    setDraft({ ...draft, menu });
  }

  function removeCategory(catIdx: number) {
    setDraft({ ...draft, menu: draft.menu.filter((_, ci) => ci !== catIdx) });
  }

  function onDragStart(e: React.DragEvent, idx: number) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  }

  function onDragEnter(idx: number) { dragOver.current = idx; }

  function onDrop(e: React.DragEvent, dropIdx: number) {
    e.preventDefault();
    const dragIdx = Number(e.dataTransfer.getData('text/plain'));
    if (dragIdx === dropIdx) return;
    const menu = [...draft.menu];
    const [moved] = menu.splice(dragIdx, 1);
    menu.splice(dropIdx, 0, moved);
    setDraft({ ...draft, menu });
    dragOver.current = null;
  }

  function moveCategory(catIdx: number, dir: -1 | 1) {
    const to = catIdx + dir;
    if (to < 0 || to >= draft.menu.length) return;
    const menu = [...draft.menu];
    [menu[catIdx], menu[to]] = [menu[to], menu[catIdx]];
    setDraft({ ...draft, menu });
  }

  function saveCategory(catIdx: number, updated: MenuCategory) {
    const menu = draft.menu.map((c, ci) => ci !== catIdx ? c : updated);
    setDraft({ ...draft, menu });
    setEditCatIdx(null);
  }

  function saveEdit(updated: MenuItem, catIdx: number, itemIdx: number) {
    const menu = draft.menu.map((c, ci) =>
      ci !== catIdx ? c : { ...c, items: c.items.map((it, ii) => ii !== itemIdx ? it : updated) }
    );
    setDraft({ ...draft, menu });
    setEditTarget(null);
  }

  const allItems: FlatItem[] = draft.menu.flatMap((cat, catIdx) =>
    cat.items.map((item, itemIdx) => ({ item, catIdx, itemIdx, catTitle: text(cat.title.ar, cat.title.en) }))
  );

  const filtered = filter
    ? allItems.filter(({ item, catTitle }) =>
        item.name.ar.includes(filter) ||
        item.name.en.toLowerCase().includes(filter.toLowerCase()) ||
        catTitle.toLowerCase().includes(filter.toLowerCase())
      )
    : [];

  const TableRow = ({ item, catIdx, itemIdx, catTitle }: FlatItem) => (
    <tr className={`border-b border-border/50 last:border-0 transition group ${selected.has(item.id) ? 'bg-primary/5' : 'hover:bg-foreground/[0.02]'}`}>
      <td className="ps-4 py-3 w-8">
        <input
          type="checkbox"
          checked={selected.has(item.id)}
          onChange={() => toggleSelect(item.id)}
          className="h-3.5 w-3.5 cursor-pointer accent-primary"
          aria-label={text('تحديد', 'Select')}
        />
      </td>
      <td className="px-4 py-3 w-12">
        {item.image
          ? <img src={item.image} alt="" className="h-10 w-10 object-cover border border-border"
              onError={e => { (e.target as HTMLImageElement).style.opacity = '0.2'; }} />
          : <div className="h-10 w-10 border border-border flex items-center justify-center text-muted-foreground/60"><ImageOff size={13} /></div>
        }
      </td>
      <td className="px-4 py-3">
        <p className="font-bold text-foreground text-sm">{item.name.ar}</p>
        <p className="text-xs text-muted-foreground">{item.name.en}</p>
      </td>
      <td className="px-4 py-3 hidden md:table-cell">
        <span className="border border-border px-2 py-0.5 text-xs text-muted-foreground">{catTitle}</span>
      </td>
      <td className="px-4 py-3 text-end tabular-nums">
        <span className="text-sm font-black text-foreground">{item.price}</span>
        <span className="text-xs text-muted-foreground ms-1">{lang === 'ar' ? 'د.أ' : 'JOD'}</span>
      </td>
      <td className="px-4 py-3 text-center">
        <button onClick={() => toggleFeatured(catIdx, itemIdx)}
          className={`transition ${item.featured ? 'text-amber-400' : 'text-muted-foreground/60 hover:text-amber-400'}`}>
          <Star size={15} fill={item.featured ? 'currentColor' : 'none'} />
        </button>
      </td>
      <td className="px-4 py-3 text-center">
        <button onClick={() => toggleVeg(catIdx, itemIdx)}
          className={`transition ${item.vegetarian ? 'text-emerald-400' : 'text-muted-foreground/60 hover:text-emerald-400'}`}>
          <Leaf size={15} fill={item.vegetarian ? 'currentColor' : 'none'} />
        </button>
      </td>
      <td className="px-4 py-3 text-end">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
          <button onClick={() => setEditTarget({ item, catIdx, itemIdx, catTitle })}
            className="border border-border px-2.5 py-1.5 text-foreground hover:bg-white/10 transition">
            <Edit2 size={12} />
          </button>
          <button onClick={() => deleteItem(catIdx, itemIdx)}
            className="border border-red-900/50 px-2.5 py-1.5 text-red-500 hover:bg-red-950/40 transition">
            <Trash2 size={12} />
          </button>
        </div>
      </td>
    </tr>
  );

  const TableHead = ({ catIdx }: { catIdx?: number }) => {
    const catItems = catIdx !== undefined ? draft.menu[catIdx]?.items ?? [] : [];
    const catIds = catItems.map(i => i.id);
    const allCatSelected = catIds.length > 0 && catIds.every(id => selected.has(id));
    const someCatSelected = catIds.some(id => selected.has(id));
    return (
      <thead>
        <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
          <th className="ps-4 py-2.5 w-8 text-start">
            {catIdx !== undefined ? (
              <input
                type="checkbox"
                checked={allCatSelected}
                onChange={() => toggleSelectCategory(catIdx)}
                className="h-3.5 w-3.5 cursor-pointer accent-primary"
                aria-label={text('تحديد الفئة', 'Select category')}
              />
            ) : null}
          </th>
          <th className="px-4 py-2.5 text-start w-12">{text('صورة', 'Img')}</th>
          <th className="px-4 py-2.5 text-start">{text('الصنف', 'Item')}</th>
          <th className="px-4 py-2.5 text-start hidden md:table-cell">{text('الفئة', 'Category')}</th>
          <th className="px-4 py-2.5 text-end">{text('السعر', 'Price')}</th>
          <th className="px-4 py-2.5 text-center"><Star size={11} className="mx-auto" /></th>
          <th className="px-4 py-2.5 text-center"><Leaf size={11} className="mx-auto" /></th>
          <th className="px-4 py-2.5 text-end">{text('إجراءات', 'Actions')}</th>
        </tr>
      </thead>
    );
  };

  return (
    <div className="grid gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 max-w-sm flex-1">
          <Search size={13} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder={text('بحث في الأصناف…', 'Search items…')}
            className="h-9 w-full border border-border bg-card ps-8 pe-8 text-sm text-foreground outline-none focus:border-white/25 transition placeholder:text-muted-foreground/50" />
          {filter && (
            <button onClick={() => setFilter('')} className="absolute end-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X size={13} />
            </button>
          )}
        </div>
        <span className="text-xs text-muted-foreground shrink-0">
          {filter ? text(`${filtered.length} نتيجة`, `${filtered.length} result${filtered.length !== 1 ? 's' : ''}`) : text(`${allItems.length} صنف`, `${allItems.length} item${allItems.length !== 1 ? 's' : ''}`)}
        </span>
        {/* Select all / clear */}
        {!filter && allItems.length > 0 && selected.size === 0 && (
          <button onClick={selectAll} className="text-xs font-bold text-muted-foreground hover:text-foreground transition underline shrink-0">
            {text('تحديد الكل', 'Select all')}
          </button>
        )}
        {selected.size > 0 && (
          <>
            <span className="text-xs font-bold text-foreground shrink-0">
              {text(`${selected.size} محدد`, `${selected.size} selected`)}
            </span>
            <button onClick={clearSelection} className="text-xs font-bold text-muted-foreground hover:text-foreground transition underline shrink-0">
              {text('إلغاء التحديد', 'Clear')}
            </button>
            <button onClick={deleteSelected}
              className="inline-flex items-center gap-1.5 border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-xs font-black text-red-400 hover:bg-red-950/60 transition shrink-0">
              <Trash2 size={12} /> {text(`حذف ${selected.size} صنف`, `Delete ${selected.size} item${selected.size !== 1 ? 's' : ''}`)}
            </button>
          </>
        )}
      </div>

      {/* Search results */}
      {filter ? (
        <div className="border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <TableHead />
            <tbody>
              {filtered.length > 0
                ? filtered.map(f => <TableRow key={f.item.id} {...f} />)
                : <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-muted-foreground">{text(`لا نتائج لـ "${filter}"`, `No results for "${filter}"`)}</td></tr>
              }
            </tbody>
          </table>
        </div>
      ) : draft.menu.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-border">
          <UtensilsCrossed size={32} className="mx-auto mb-3 text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground">{text('لا توجد فئات بعد. أضف أول صنف.', 'No categories yet. Add your first item.')}</p>
        </div>
      ) : (
        draft.menu.map((cat, catIdx) => (
          <div key={cat.id} className="border border-border bg-card overflow-x-auto">
            <div className="flex items-center justify-between border-b border-border px-2 py-1.5 bg-foreground/[0.03]">
              <div className="flex items-center gap-2 min-w-0">
                {/* Up / Down reorder buttons */}
                <div className="flex flex-col shrink-0">
                  <button
                    onClick={() => moveCategory(catIdx, -1)}
                    disabled={catIdx === 0}
                    className="flex items-center justify-center h-5 w-6 text-muted-foreground/50 hover:text-foreground transition disabled:opacity-20 disabled:cursor-not-allowed"
                    aria-label={text('تحريك للأعلى', 'Move up')}
                  >
                    <ChevronUp size={13} />
                  </button>
                  <button
                    onClick={() => moveCategory(catIdx, 1)}
                    disabled={catIdx === draft.menu.length - 1}
                    className="flex items-center justify-center h-5 w-6 text-muted-foreground/50 hover:text-foreground transition disabled:opacity-20 disabled:cursor-not-allowed"
                    aria-label={text('تحريك للأسفل', 'Move down')}
                  >
                    <ChevronDown size={13} />
                  </button>
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-muted-foreground truncate">
                  {text(cat.title.ar, cat.title.en)}
                  <span className="ms-2 font-normal text-muted-foreground/60">{cat.items.length}</span>
                </span>
                <span className="text-[10px] text-muted-foreground/40 font-mono shrink-0">#{cat.id}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setEditCatIdx(catIdx)}
                  className="flex items-center gap-1 text-xs text-muted-foreground/60 hover:text-foreground transition">
                  <Edit2 size={11} /> {text('تعديل', 'Edit')}
                </button>
                <button onClick={() => removeCategory(catIdx)}
                  className="flex items-center gap-1 text-xs text-muted-foreground/60 hover:text-red-400 transition">
                  <Trash2 size={11} /> {text('حذف', 'Delete')}
                </button>
              </div>
            </div>
            {cat.items.length === 0 ? (
              <p className="px-4 py-5 text-center text-xs text-muted-foreground/60">{text('لا توجد أصناف في هذه الفئة', 'No items in this category')}</p>
            ) : (
              <table className="w-full text-sm">
                <TableHead catIdx={catIdx} />
                <tbody>
                  {cat.items.map((item, itemIdx) => (
                    <TableRow key={item.id} item={item} catIdx={catIdx} itemIdx={itemIdx} catTitle={text(cat.title.ar, cat.title.en)} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))
      )}

      {editCatIdx !== null && draft.menu[editCatIdx] && (
        <EditCategoryModal
          category={draft.menu[editCatIdx]}
          text={text}
          onSave={updated => saveCategory(editCatIdx, updated)}
          onClose={() => setEditCatIdx(null)}
        />
      )}

      {editTarget && (
        <EditItemModal
          item={editTarget.item} catIdx={editTarget.catIdx} itemIdx={editTarget.itemIdx}
          categories={draft.menu} text={text} lang={lang}
          onSave={saveEdit} onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}

function EditCategoryModal({ category, text, onSave, onClose }: {
  category: MenuCategory;
  text: (ar: string, en: string) => string;
  onSave: (updated: MenuCategory) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<MenuCategory>({ ...category, title: { ...category.title }, note: category.note ? { ...category.note } : undefined });
  const [slugError, setSlugError] = useState('');

  function handleSlug(val: string) {
    const clean = val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    setForm(f => ({ ...f, id: clean }));
    setSlugError(clean.length < 2 ? (text('الـ slug يجب أن يكون حرفين على الأقل', 'Slug must be at least 2 characters')) : '');
  }

  const isValid = form.title.ar.trim() && form.title.en.trim() && form.id.length >= 2 && !slugError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-md bg-card border border-border flex flex-col max-h-[90vh]" dir="ltr">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 shrink-0">
          <h2 className="font-black text-foreground">{text('تعديل الفئة', 'Edit Category')}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 grid gap-4">
          <LocalizedField label="Category Name" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} />
          {!form.title.ar.trim() && <Warn>Arabic name required</Warn>}
          {!form.title.en.trim() && <Warn>English name required</Warn>}

          <div>
            <FieldLabel>Slug (URL anchor)</FieldLabel>
            <p className="mb-1.5 text-[11px] text-muted-foreground/60">
              {text('يُستخدم في رابط الصفحة مثل /menu#grills — أحرف إنجليزية وأرقام وشرطات فقط', 'Used in the page URL like /menu#grills — lowercase letters, numbers and hyphens only')}
            </p>
            <input
              value={form.id}
              onChange={e => handleSlug(e.target.value)}
              placeholder="e.g. grills"
              className="h-10 w-full border border-border bg-background px-3 font-mono text-sm text-foreground outline-none focus:border-ring transition"
            />
            {slugError && <Warn>{slugError}</Warn>}
          </div>

          <LocalizedField label="Category Note (optional)" value={form.note ?? { ar: '', en: '' }}
            onChange={v => setForm(f => ({ ...f, note: v.ar || v.en ? v : undefined }))} textarea />
        </div>
        <div className="flex justify-end gap-3 border-t border-border px-5 py-4 shrink-0">
          <button onClick={onClose} className="border border-border px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground transition">
            {text('إلغاء', 'Cancel')}
          </button>
          <button
            disabled={!isValid}
            onClick={() => isValid && onSave(form)}
            className="bg-primary px-4 py-2 text-sm font-black text-primary-foreground transition disabled:opacity-40">
            {text('حفظ الفئة', 'Save Category')}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditItemModal({ item, catIdx, itemIdx, categories, text, lang, onSave, onClose }: {
  item: MenuItem; catIdx: number; itemIdx: number; categories: MenuCategory[];
  text: (ar: string, en: string) => string; lang: string;
  onSave: (updated: MenuItem, catIdx: number, itemIdx: number) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<MenuItem>({ ...item });
  const [preview, setPreview] = useState(item.image || '');
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { const r = ev.target?.result as string; setPreview(r); setForm(f => ({ ...f, image: r })); };
    reader.readAsDataURL(file);
  }

  const isValid = form.name.ar.trim() && form.name.en.trim() && form.price >= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-lg bg-card border border-border flex flex-col max-h-[90vh]" dir="ltr">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 shrink-0">
          <h2 className="font-black text-foreground">{text('تعديل الصنف', 'Edit Item')}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 grid gap-4">
          <LocalizedField label="Item Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          {!form.name.ar.trim() && <Warn>Arabic name required</Warn>}
          {!form.name.en.trim() && <Warn>English name required</Warn>}
          <LocalizedField label="Description" value={form.description} onChange={v => setForm({ ...form, description: v })} textarea />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Price (JOD)</FieldLabel>
              <input type="number" min={0} step={0.5} value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                className="h-10 w-full border border-border bg-background px-3 text-foreground outline-none focus:border-ring transition" />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <select value={catIdx} disabled className="h-10 w-full border border-border bg-background px-3 text-muted-foreground outline-none cursor-not-allowed">
                {categories.map((c, ci) => <option key={c.id} value={ci}>{text(c.title.ar, c.title.en)}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-5">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-foreground select-none">
              <input type="checkbox" checked={Boolean(form.featured)} onChange={e => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-white" />
              <Star size={13} className="text-amber-400" /> Featured
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-emerald-400 select-none">
              <input type="checkbox" checked={Boolean(form.vegetarian)} onChange={e => setForm({ ...form, vegetarian: e.target.checked })} className="h-4 w-4 accent-emerald-500" />
              <Leaf size={13} /> Vegetarian
            </label>
          </div>
          <div>
            <FieldLabel>Item Image</FieldLabel>
            <div className="grid gap-2">
              <input type="url" value={form.image} placeholder="https://…"
                onChange={e => { setForm({ ...form, image: e.target.value }); setPreview(e.target.value); }}
                className="h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
              <div className="flex gap-2">
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-border/60 transition">
                  <Upload size={12} /> Upload
                </button>
                {preview && (
                  <button type="button" onClick={() => { setPreview(''); setForm(f => ({ ...f, image: '' })); }}
                    className="flex items-center gap-1.5 border border-red-900/50 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-950/30 transition">
                    <X size={12} /> Remove
                  </button>
                )}
              </div>
              {preview
                ? <img src={preview} alt="" className="h-36 w-full object-cover border border-border"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                : <p className="text-xs text-muted-foreground/60">Recommended: 800 × 600px · JPG or PNG</p>
              }
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-4 shrink-0">
          <button onClick={onClose} className="border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-foreground/5 transition">{text('إلغاء', 'Cancel')}</button>
          <button onClick={() => isValid && onSave(form, catIdx, itemIdx)} disabled={!isValid}
            className="bg-primary px-5 py-2 text-sm font-black text-primary-foreground hover:bg-primary/90 transition disabled:opacity-40 disabled:cursor-not-allowed">
            {text('حفظ التغييرات', 'Save Changes')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MENU ADD
═══════════════════════════════════════════ */

function MenuAddSection({ draft, setDraft, text, lang, navigate }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string; lang: string;
  navigate: (s: Section) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [imagePreview, setImagePreview] = useState('');
  const [newCatName, setNewCatName] = useState({ ar: '', en: '' });
  const [showNewCat, setShowNewCat] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const emptyForm = (): Omit<MenuItem, 'id'> & { categoryId: string } => ({
    categoryId: draft.menu[0]?.id ?? '',
    name: { ar: '', en: '' }, description: { ar: '', en: '' },
    price: 0, image: '', featured: false, vegetarian: false,
  });
  const [form, setForm] = useState(emptyForm);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { const r = ev.target?.result as string; setImagePreview(r); setForm(f => ({ ...f, image: r })); };
    reader.readAsDataURL(file);
  }

  function addCategory() {
    if (!newCatName.ar.trim()) return;
    const cat: MenuCategory = { id: `cat-${Date.now()}`, title: newCatName, items: [] };
    setDraft({ ...draft, menu: [...draft.menu, cat] });
    setForm(f => ({ ...f, categoryId: cat.id }));
    setNewCatName({ ar: '', en: '' });
    setShowNewCat(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.ar.trim() || !form.categoryId) return;
    const newItem: MenuItem = {
      id: `item-${Date.now()}`, name: form.name, description: form.description,
      price: form.price, image: form.image || '', featured: form.featured, vegetarian: form.vegetarian,
    };
    const menu = draft.menu.map(c => c.id === form.categoryId ? { ...c, items: [...c.items, newItem] } : c);
    setDraft({ ...draft, menu });
    setForm(emptyForm());
    setImagePreview('');
    setSuccessMsg(text('تمت الإضافة!', 'Item added!'));
    setTimeout(() => setSuccessMsg(''), 2500);
  }

  const isValid = form.name.ar.trim() && form.name.en.trim() && form.categoryId;

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_280px]">
      <form onSubmit={handleSubmit} className="grid gap-5">
        {successMsg && (
          <div className="flex items-center gap-2 border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm font-bold text-emerald-400">
            <CheckCircle size={15} /> {successMsg}
          </div>
        )}

        <Card title={text('الفئة', 'Category')}>
          <div className="grid gap-3">
            {draft.menu.length > 0 && (
              <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition">
                <option value="">{text('— اختر الفئة —', '— Select category —')}</option>
                {draft.menu.map(c => <option key={c.id} value={c.id}>{text(c.title.ar, c.title.en)}</option>)}
              </select>
            )}
            {!showNewCat ? (
              <button type="button" onClick={() => setShowNewCat(true)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground transition w-fit">
                <Plus size={14} /> {text('إضافة فئة جديدة', 'Add new category')}
              </button>
            ) : (
              <div className="border border-border bg-muted p-4 grid gap-3">
                <FieldLabel>{text('اسم الفئة الجديدة', 'New Category Name')}</FieldLabel>
                <input value={newCatName.ar} onChange={e => setNewCatName({ ...newCatName, ar: e.target.value })}
                  placeholder="الاسم بالعربي" dir="rtl"
                  className="h-10 w-full border border-border bg-card px-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
                <input value={newCatName.en} onChange={e => setNewCatName({ ...newCatName, en: e.target.value })}
                  placeholder="English name"
                  className="h-10 w-full border border-border bg-card px-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
                <div className="flex gap-2">
                  <button type="button" onClick={addCategory} className="bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition">{text('إضافة', 'Add')}</button>
                  <button type="button" onClick={() => setShowNewCat(false)} className="border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-foreground/5 transition">{text('إلغاء', 'Cancel')}</button>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card title={text('تفاصيل الصنف', 'Item Details')}>
          <div className="grid gap-4">
            <LocalizedField label="Item Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
            {form.name.ar && !form.name.en && <Warn>English name required</Warn>}
            <LocalizedField label="Description" value={form.description} onChange={v => setForm({ ...form, description: v })} textarea />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Price (JOD)</FieldLabel>
                <input type="number" min={0} step={0.5} value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                  className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition" />
              </div>
              <div className="flex items-end gap-4 pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-foreground select-none">
                  <input type="checkbox" checked={Boolean(form.featured)} onChange={e => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-white" />
                  <Star size={13} className="text-amber-400" /> Featured
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-emerald-400 select-none">
                  <input type="checkbox" checked={Boolean(form.vegetarian)} onChange={e => setForm({ ...form, vegetarian: e.target.checked })} className="h-4 w-4 accent-emerald-500" />
                  <Leaf size={13} /> Veg
                </label>
              </div>
            </div>
          </div>
        </Card>

        {/* SEO Preview — shows how this item appears in Google / AI search results */}
        {(form.name.en || form.name.ar) && (
          <Card title={text('معاينة نتيجة البحث', 'SEO Preview')} subtitle={text('كيف يظهر الصنف في Google ومحركات بحث الذكاء الاصطناعي', 'How this item looks in Google & AI search results')}>
            <div className="border border-border bg-background p-4 rounded-sm font-sans text-sm max-w-lg">
              <p className="text-xs text-muted-foreground mb-1">google.com › shesha-rooftop › menu</p>
              <p className="text-[15px] font-bold text-blue-400 truncate">
                {form.name.en || form.name.ar} — {text('شيشة روف توب', 'Shesha Rooftop')}
              </p>
              <p className="mt-0.5 text-foreground/70 line-clamp-2 text-xs leading-5">
                {form.description.en || form.description.ar || text('لا يوجد وصف بعد — أضف وصفاً بالإنجليزي', 'No description yet — add an English description')}
                {form.price > 0 && ` · ${form.price} JOD`}
                {form.vegetarian && ' · Vegetarian'}
              </p>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground/60">
              This item will be included in the /menu page's structured data (JSON-LD) that AI search engines parse.
            </p>
          </Card>
        )}

        <Card title={text('صورة الصنف', 'Item Image')}>
          <div className="grid gap-3">
            <div className="flex border border-border">
              {(['url', 'upload'] as const).map(mode => (
                <button key={mode} type="button"
                  onClick={() => { setImageMode(mode); setImagePreview(''); setForm(f => ({ ...f, image: '' })); }}
                  className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wider transition ${imageMode === mode ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
                  {mode === 'url' ? <><Link2 size={13} /> URL</> : <><Upload size={13} /> Upload</>}
                </button>
              ))}
            </div>
            {imageMode === 'url' ? (
              <input type="url" value={form.image} placeholder="https://…"
                onChange={e => { setForm({ ...form, image: e.target.value }); setImagePreview(e.target.value); }}
                className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
            ) : (
              <>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center gap-3 border-2 border-dashed border-border bg-muted py-7 hover:border-border/60 transition">
                  <Upload size={24} className="text-muted-foreground" />
                  <span className="text-sm font-bold text-muted-foreground">Click to select image</span>
                  <span className="text-xs text-muted-foreground/60">800 × 600px recommended</span>
                </button>
              </>
            )}
            {(imagePreview || form.image) && (
              <div className="relative">
                <img src={imagePreview || form.image} alt="preview" className="h-40 w-full object-cover border border-border"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <button type="button" onClick={() => { setImagePreview(''); setForm(f => ({ ...f, image: '' })); }}
                  className="absolute top-2 end-2 bg-black/80 p-1.5 text-white hover:bg-black transition">
                  <X size={13} />
                </button>
              </div>
            )}
          </div>
        </Card>

        <button type="submit" disabled={!isValid}
          className="inline-flex items-center justify-center gap-2 bg-primary px-8 py-3.5 font-black text-primary-foreground hover:bg-primary/90 transition w-full md:w-auto disabled:opacity-40 disabled:cursor-not-allowed">
          <UtensilsCrossed size={16} /> {text('إضافة إلى القائمة', 'Add to Menu')}
        </button>
      </form>

      {/* Live preview */}
      <div className="hidden md:block">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{text('معاينة مباشرة', 'Live Preview')}</p>
        <div className="border border-border bg-card overflow-hidden sticky top-24">
          <div className="relative h-40 bg-muted overflow-hidden">
            {(imagePreview || form.image)
              ? <img src={imagePreview || form.image} alt="" className="h-full w-full object-cover"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              : <div className="flex h-full items-center justify-center text-muted-foreground/40"><UtensilsCrossed size={32} /></div>
            }
            {form.featured && (
              <span className="absolute top-2 start-2 bg-black/80 px-2 py-0.5 text-[10px] font-bold text-foreground">★ Featured</span>
            )}
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-black text-foreground text-sm">{form.name.ar || 'اسم الصنف'}</h3>
              <span className="shrink-0 border border-border px-2 py-0.5 text-xs font-black text-foreground">
                {form.price || 0} {lang === 'ar' ? 'د.أ' : 'JOD'}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground line-clamp-2">{form.description.ar || 'الوصف يظهر هنا'}</p>
            {form.vegetarian && (
              <span className="mt-2 inline-flex items-center gap-1 border border-emerald-800 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                <Leaf size={9} /> Vegetarian
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MENU BULK IMPORT
═══════════════════════════════════════════ */

type BulkRow = {
  catEn: string; catAr: string; catSlug: string;
  nameEn: string; nameAr: string;
  descEn: string; descAr: string;
  price: number; featured: boolean; vegetarian: boolean;
  valid: boolean; error: string;
};

type BulkStep = 'upload' | 'preview' | 'done';

const CSV_HEADERS = [
  'Category EN', 'Category AR', 'Category Slug',
  'Name EN', 'Name AR',
  'Description EN', 'Description AR',
  'Price (JOD)', 'Featured (yes/no)', 'Vegetarian (yes/no)',
];

function toSlug(en: string) {
  return en.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

const CSV_SAMPLE: string[][] = [
  ['Breakfast', 'ترويقة', 'breakfast', 'Arabic Breakfast', 'فطور عربي', 'Eggs, labneh and hummus', 'بيض ولبنة وحمص', '18', 'yes', 'no'],
  ['Breakfast', 'ترويقة', 'breakfast', 'Labneh with Walnuts', 'لبنة بالجوز', 'Creamy labneh with olive oil and walnuts', 'لبنة بزيت الزيتون والجوز', '5', 'no', 'yes'],
  ['Cold Mezze', 'مازة باردة', 'cold-mezze', 'Hummus', 'حمص', 'Chickpeas with tahini and olive oil', 'حمص بالطحينة وزيت الزيتون', '5', 'no', 'yes'],
  ['Grills', 'مشاوي', 'grills', 'Mixed Grill', 'مشاوي مشكلة', 'Kebab, shish tawook and grilled vegetables', 'كباب وشيش طاووق وخضار مشوية', '24', 'yes', 'no'],
];

function csvEscape(val: string) {
  return `"${val.replace(/"/g, '""')}"`;
}

function downloadCsvTemplate() {
  const rows = [CSV_HEADERS, ...CSV_SAMPLE];
  const content = rows.map(r => r.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'shesha-menu-import.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function parseCsvText(text: string): string[][] {
  // Remove BOM
  const src = text.startsWith('﻿') ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQ = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const nx = src[i + 1];
    if (inQ) {
      if (ch === '"' && nx === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQ = false; }
      else { cell += ch; }
    } else {
      if (ch === '"') { inQ = true; }
      else if (ch === ',') { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n' || (ch === '\r' && nx === '\n')) {
        if (ch === '\r') i++;
        row.push(cell.trim()); cell = '';
        if (row.some(c => c)) rows.push(row);
        row = [];
      } else { cell += ch; }
    }
  }
  row.push(cell.trim());
  if (row.some(c => c)) rows.push(row);
  return rows;
}

function rowsToBulk(csvRows: string[][]): BulkRow[] {
  // Skip header row (first row where col 0 contains "category" case-insensitive)
  const dataRows = csvRows[0]?.[0]?.toLowerCase().includes('category') ? csvRows.slice(1) : csvRows;
  return dataRows
    .filter(r => r.some(c => c.trim()))
    .map((cols) => {
      const [catEn = '', catAr = '', catSlugRaw = '', nameEn = '', nameAr = '', descEn = '', descAr = '', priceStr = '0', featStr = '', vegStr = ''] = cols;
      const catSlug = catSlugRaw.trim() || toSlug(catEn);
      if (!catEn.trim()) return { catEn, catAr, catSlug, nameEn, nameAr, descEn, descAr, price: 0, featured: false, vegetarian: false, valid: false, error: 'Category EN (column A) is required' };
      if (!nameEn.trim()) return { catEn, catAr, catSlug, nameEn, nameAr, descEn, descAr, price: 0, featured: false, vegetarian: false, valid: false, error: 'Name EN (column D) is required' };
      if (!nameAr.trim()) return { catEn, catAr, catSlug, nameEn, nameAr, descEn, descAr, price: 0, featured: false, vegetarian: false, valid: false, error: 'Name AR (column E) is required' };
      const price = parseFloat(priceStr.replace(',', '.'));
      return {
        catEn: catEn.trim(), catAr: catAr.trim(), catSlug,
        nameEn: nameEn.trim(), nameAr: nameAr.trim(),
        descEn: descEn.trim(), descAr: descAr.trim(),
        price: isNaN(price) ? 0 : price,
        featured: ['yes', '1', 'true'].includes(featStr.trim().toLowerCase()),
        vegetarian: ['yes', '1', 'true'].includes(vegStr.trim().toLowerCase()),
        valid: true, error: '',
      };
    });
}

function MenuBulkSection({ draft, setDraft, text, lang, navigate }: {
  draft: RestaurantData; setDraft: (d: RestaurantData) => void;
  text: (ar: string, en: string) => string; lang: string;
  navigate: (s: Section) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<BulkStep>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<BulkRow[]>([]);
  const [importedCount, setImportedCount] = useState(0);
  const [fileError, setFileError] = useState('');

  const validRows  = rows.filter(r => r.valid);
  const errorRows  = rows.filter(r => !r.valid);

  function processFile(file: File) {
    setFileError('');
    if (!file.name.toLowerCase().endsWith('.csv') && !file.type.includes('csv') && !file.type.includes('text')) {
      setFileError('Please upload a .csv file. Download the template above to get started.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const csvRows = parseCsvText(text);
      const parsed  = rowsToBulk(csvRows);
      if (parsed.length === 0) { setFileError('The file appears empty. Make sure you filled in the template rows.'); return; }
      setRows(parsed);
      setFileName(file.name);
      setStep('preview');
    };
    reader.onerror = () => setFileError('Could not read the file. Please try again.');
    reader.readAsText(file, 'utf-8');
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  function handleImport() {
    if (validRows.length === 0) return;
    const newMenu = draft.menu.map(c => ({ ...c, items: [...c.items] }));

    for (const row of validRows) {
      let catIdx = newMenu.findIndex(c => c.title.en.toLowerCase() === row.catEn.toLowerCase());
      if (catIdx === -1) {
        const slugBase = row.catSlug || toSlug(row.catEn);
        // ensure uniqueness if slug already taken
        let slug = slugBase;
        let suffix = 2;
        while (newMenu.some(c => c.id === slug)) { slug = `${slugBase}-${suffix++}`; }
        newMenu.push({
          id: slug,
          title: { en: row.catEn, ar: row.catAr || row.catEn },
          items: [],
        });
        catIdx = newMenu.length - 1;
      }
      newMenu[catIdx].items.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: { en: row.nameEn, ar: row.nameAr },
        description: { en: row.descEn, ar: row.descAr },
        price: row.price,
        image: '',
        featured: row.featured,
        vegetarian: row.vegetarian,
      });
    }

    setDraft({ ...draft, menu: newMenu });
    setImportedCount(validRows.length);
    setStep('done');
  }

  function reset() {
    setStep('upload');
    setRows([]);
    setFileName('');
    setFileError('');
    setImportedCount(0);
  }

  /* ─── STEP 1: Upload ─────────────────────────────── */
  if (step === 'upload') return (
    <div className="grid gap-5 max-w-2xl">
      {/* Step indicator */}
      <StepBar current={1} lang={lang} />

      <Card title={text('الخطوة 1 — تنزيل النموذج', 'Step 1 — Download the template')} subtitle={text('عبّئه في Excel أو Google Sheets ثم ارفعه أدناه', 'Fill it in Excel or Google Sheets, then upload it below')}>
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={downloadCsvTemplate}
            className="inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-sm font-black text-primary-foreground hover:bg-primary/90 transition"
          >
            <Upload size={14} className="rotate-180" /> {text('تنزيل نموذج CSV', 'Download CSV Template')}
          </button>
          <div className="text-sm text-muted-foreground">
            <p className="font-bold text-foreground">{text('10 أعمدة:', '10 columns:')}</p>
            <p className="mt-0.5 font-mono text-xs leading-5 text-muted-foreground/80">
              Category EN · Category AR · Category Slug · Name EN · Name AR · Desc EN · Desc AR · Price · Featured · Vegetarian
            </p>
          </div>
        </div>
        <div className="mt-4 border border-border bg-background overflow-x-auto">
          <table className="text-[11px] font-mono w-full">
            <thead>
              <tr className="border-b border-border">
                {CSV_HEADERS.map(h => (
                  <th key={h} className="px-3 py-2 text-start text-[10px] font-bold text-muted-foreground whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CSV_SAMPLE.map((row, i) => (
                <tr key={i} className="border-b border-border/40 last:border-0 text-foreground/60">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-1.5 whitespace-nowrap" dir={j === 1 || j === 3 || j === 5 ? 'rtl' : 'ltr'}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={text('الخطوة 2 — رفع الملف المعبأ', 'Step 2 — Upload your filled CSV')}>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />

        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-4 border-2 border-dashed py-14 transition select-none ${
            dragOver ? 'border-primary bg-primary/5' : 'border-border bg-muted hover:border-border/60 hover:bg-foreground/[0.02]'
          }`}
        >
          <div className={`flex h-14 w-14 items-center justify-center border-2 transition ${dragOver ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
            <Upload size={24} />
          </div>
          <div className="text-center">
            <p className="font-black text-foreground">
              {dragOver ? text('أفلت الملف هنا', 'Drop the file here') : text('اسحب وأفلت ملف CSV هنا', 'Drag & drop your CSV here')}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{text('أو انقر لاختيار ملف', 'or click to browse files')}</p>
          </div>
          <p className="text-xs text-muted-foreground/60">.csv files only · UTF-8 encoding</p>
        </div>

        {fileError && (
          <div className="mt-3 flex items-start gap-2 border border-red-900/50 bg-red-950/20 px-4 py-3 text-sm text-red-400">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {fileError}
          </div>
        )}
      </Card>
    </div>
  );

  /* ─── STEP 2: Preview ────────────────────────────── */
  if (step === 'preview') return (
    <div className="grid gap-5 max-w-4xl">
      <StepBar current={2} lang={lang} />

      {/* Summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card px-5 py-4">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{text('الملف', 'File')}</p>
            <p className="mt-0.5 font-bold text-foreground text-sm">{fileName}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{text('إجمالي الصفوف', 'Total rows')}</p>
            <p className="mt-0.5 font-bold text-foreground text-sm">{rows.length}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">{text('صالح', 'Valid')}</p>
            <p className="mt-0.5 font-bold text-emerald-400 text-sm">{validRows.length}</p>
          </div>
          {errorRows.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-red-500">{text('أخطاء', 'Errors')}</p>
              <p className="mt-0.5 font-bold text-red-400 text-sm">{errorRows.length}</p>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button onClick={reset} className="border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-foreground/5 transition">
            ← {text('رفع ملف آخر', 'Upload different file')}
          </button>
          <button
            onClick={handleImport}
            disabled={validRows.length === 0}
            className="bg-emerald-700 px-6 py-2 text-sm font-black text-white hover:bg-emerald-600 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {text(`استيراد ${validRows.length} صنف`, `Import ${validRows.length} item${validRows.length !== 1 ? 's' : ''}`)} →
          </button>
        </div>
      </div>

      {/* Preview table */}
      <div className="border border-border bg-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-foreground/[0.03] text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2.5 text-start w-8">#</th>
              <th className="px-3 py-2.5 text-start">Category</th>
              <th className="px-3 py-2.5 text-start">Slug</th>
              <th className="px-3 py-2.5 text-start">Name EN</th>
              <th className="px-3 py-2.5 text-start">Name AR</th>
              <th className="px-3 py-2.5 text-start">Description EN</th>
              <th className="px-3 py-2.5 text-end">Price</th>
              <th className="px-3 py-2.5 text-center w-8" title="Featured"><Star size={10} className="mx-auto" /></th>
              <th className="px-3 py-2.5 text-center w-8" title="Vegetarian"><Leaf size={10} className="mx-auto" /></th>
              <th className="px-3 py-2.5 text-start">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={`border-b border-border/40 last:border-0 transition ${!row.valid ? 'bg-red-950/20' : 'hover:bg-foreground/[0.015]'}`}>
                <td className="px-3 py-2.5 text-muted-foreground/60 tabular-nums">{i + 1}</td>
                <td className="px-3 py-2.5">
                  <span className="text-foreground/70">{row.catEn || '—'}</span>
                  {row.catAr && <span className="ms-1.5 text-muted-foreground/50" dir="rtl">· {row.catAr}</span>}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">#{row.catSlug || '—'}</td>
                <td className="px-3 py-2.5 font-bold text-foreground max-w-[140px] truncate">{row.nameEn || '—'}</td>
                <td className="px-3 py-2.5 text-foreground/80 max-w-[120px] truncate" dir="rtl">{row.nameAr || '—'}</td>
                <td className="px-3 py-2.5 text-muted-foreground max-w-[200px] truncate">{row.descEn || <span className="italic text-muted-foreground/40">empty</span>}</td>
                <td className="px-3 py-2.5 text-end tabular-nums font-bold text-foreground">{row.price > 0 ? `${row.price} JOD` : '—'}</td>
                <td className="px-3 py-2.5 text-center">{row.featured ? <Star size={11} className="mx-auto text-amber-400" fill="currentColor" /> : <span className="text-muted-foreground/30">—</span>}</td>
                <td className="px-3 py-2.5 text-center">{row.vegetarian ? <Leaf size={11} className="mx-auto text-emerald-400" fill="currentColor" /> : <span className="text-muted-foreground/30">—</span>}</td>
                <td className="px-3 py-2.5">
                  {row.valid
                    ? <span className="inline-flex items-center gap-1 text-emerald-400 font-bold"><CheckCircle size={11} /> {text('جاهز', 'Ready')}</span>
                    : <span className="text-red-400">{row.error}</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {errorRows.length > 0 && (
        <div className="flex items-start gap-3 border border-amber-900/40 bg-amber-950/20 px-4 py-3 text-sm text-amber-300">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <p>
            <strong>{errorRows.length} row{errorRows.length !== 1 ? 's' : ''} with errors</strong> will be skipped.
            Fix them in your CSV file and re-upload, or proceed to import the {validRows.length} valid items now.
          </p>
        </div>
      )}
    </div>
  );

  /* ─── STEP 3: Done ───────────────────────────────── */
  return (
    <div className="grid gap-5 max-w-2xl">
      <StepBar current={3} lang={lang} />
      <div className="border border-emerald-800/40 bg-emerald-950/20 px-6 py-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-2 border-emerald-700 text-emerald-400">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="text-xl font-black text-emerald-300">
          {text(`تم استيراد ${importedCount} صنف بنجاح`, `${importedCount} item${importedCount !== 1 ? 's' : ''} imported successfully`)}
        </h2>
        <p className="mt-2 text-sm text-emerald-400/70">
          {text('تمت إضافة الأصناف إلى مسودة القائمة. انقر على حفظ في الشريط العلوي للنشر.', 'Items have been added to your menu draft. Click Save in the top bar to publish.')}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('menu-table')} className="bg-emerald-700 px-6 py-2.5 text-sm font-black text-white hover:bg-emerald-600 transition">
            {text('عرض جميع الأصناف', 'View All Items')}
          </button>
          <button onClick={reset} className="border border-border px-6 py-2.5 text-sm font-bold text-foreground hover:bg-foreground/5 transition">
            {text('استيراد ملف آخر', 'Import Another File')}
          </button>
        </div>
      </div>
    </div>
  );
}

function StepBar({ current, lang }: { current: 1 | 2 | 3; lang: string }) {
  const steps = lang === 'ar'
    ? ['تنزيل وتعبئة النموذج', 'معاينة', 'تم']
    : ['Download & Fill Template', 'Preview', 'Done'];
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const num = i + 1;
        const done = num < current;
        const active = num === current;
        return (
          <div key={i} className="flex items-center">
            <div className={`flex items-center gap-2 px-3 py-2 text-xs font-bold transition ${active ? 'text-foreground' : done ? 'text-emerald-400' : 'text-muted-foreground/50'}`}>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center border text-[10px] font-black ${active ? 'border-foreground bg-foreground text-background' : done ? 'border-emerald-700 bg-emerald-950/50 text-emerald-400' : 'border-border'}`}>
                {done ? '✓' : num}
              </span>
              {label}
            </div>
            {i < steps.length - 1 && <span className="text-border/60 text-xs">›</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SEO
═══════════════════════════════════════════ */

function SeoSection({ seo, setSeo, data, text }: {
  seo: SeoConfig; setSeo: (s: SeoConfig) => void;
  data: RestaurantData; text: (ar: string, en: string) => string;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  // Live-inject title + description into <head> so the admin can see the effect immediately
  useEffect(() => {
    if (seo.seoTitle) document.title = seo.seoTitle;
    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (seo.seoDescription) {
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = seo.seoDescription;
    }
  }, [seo.seoTitle, seo.seoDescription]);

  function copy(key: string, value: string) {
    const el = document.createElement('textarea');
    el.value = value;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  function CopyBtn({ id, value }: { id: string; value: string }) {
    const done = copied === id;
    return (
      <button onClick={() => copy(id, value)} disabled={!value.trim()}
        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold transition disabled:opacity-30 ${done ? 'border-emerald-700 text-emerald-400' : 'border-border text-muted-foreground hover:text-foreground hover:border-border/60'}`}>
        {done ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
      </button>
    );
  }

  const startHead = [
    seo.gtmId.trim() && `<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\nnew Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\nj=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n})(window,document,'script','dataLayer','${seo.gtmId.trim()}');</script>\n<!-- End Google Tag Manager -->`,
    seo.ga4Id.trim() && `<!-- GA4 -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${seo.ga4Id.trim()}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}\ngtag('js',new Date());gtag('config','${seo.ga4Id.trim()}');</script>`,
  ].filter(Boolean).join('\n\n');

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Restaurant",
    "name": data.brand.en, "alternateName": data.brand.ar,
    "description": seo.seoDescription || data.heroSubtitle.en,
    "url": typeof window !== 'undefined' ? window.location.origin : '',
    "telephone": data.phone, "email": data.email,
    "address": { "@type": "PostalAddress", "streetAddress": data.address.en, "addressCountry": "JO" },
    "openingHours": data.hours.en, "servesCuisine": ["Lebanese", "Middle Eastern"],
    "priceRange": "$$", "sameAs": [data.instagram],
  };

  const endHead = [
    seo.metaPixelId.trim() && `<!-- Meta Pixel -->\n<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?\nn.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;\nn.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;\nt.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}\n(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');\nfbq('init','${seo.metaPixelId.trim()}');fbq('track','PageView');</script>`,
    `<!-- Structured Data -->\n<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>`,
  ].filter(Boolean).join('\n\n');

  const startBody = seo.gtmId.trim()
    ? `<!-- GTM noscript -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${seo.gtmId.trim()}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
    : '';

  const snippets = [
    { id: 'head-start', label: 'Start of <head>', sub: 'GTM + GA4',            value: startHead },
    { id: 'head-end',   label: 'End of <head>',   sub: 'Meta Pixel + JSON-LD', value: endHead },
    { id: 'body-start', label: 'Start of <body>', sub: 'GTM noscript',         value: startBody },
  ];

  const allItems = data.menu.flatMap(c => c.items);
  const itemsWithImages = allItems.filter(i => i.image).length;
  const hasEnglishDesc  = allItems.filter(i => i.description.en.trim()).length;
  const hasArabicDesc   = allItems.filter(i => i.description.ar.trim()).length;

  const checklist = [
    { done: Boolean(seo.seoTitle),                                label: 'SEO Title set (60 chars max)' },
    { done: Boolean(seo.seoDescription),                          label: 'Meta Description set (155 chars max)' },
    { done: Boolean(seo.gtmId || seo.ga4Id),                     label: 'Google Analytics / GTM connected' },
    { done: Boolean(seo.metaPixelId),                            label: 'Meta Pixel connected' },
    { done: true,                                                 label: 'JSON-LD Restaurant schema (auto-generated)' },
    { done: true,                                                 label: 'JSON-LD Menu + ItemList schema (auto)' },
    { done: true,                                                 label: 'hreflang AR + EN alternate links (auto)' },
    { done: true,                                                 label: 'Open Graph & Twitter Card tags (auto)' },
    { done: Boolean(data.address.en),                            label: 'Address set (Local SEO)' },
    { done: Boolean(data.phone),                                  label: 'Phone number set' },
    { done: Boolean(data.email),                                  label: 'Email address set' },
    { done: Boolean(data.instagram),                              label: 'Instagram / social link set' },
    { done: allItems.length > 0,                                  label: `Menu items: ${allItems.length} item${allItems.length !== 1 ? 's' : ''} across ${data.menu.length} categories` },
    { done: itemsWithImages === allItems.length && allItems.length > 0, label: `Item images: ${itemsWithImages}/${allItems.length} have images` },
    { done: hasEnglishDesc === allItems.length && allItems.length > 0,  label: `English descriptions: ${hasEnglishDesc}/${allItems.length} items (GEO — AI reads EN)` },
    { done: hasArabicDesc  === allItems.length && allItems.length > 0,  label: `Arabic descriptions: ${hasArabicDesc}/${allItems.length} items (local audience)` },
  ];

  return (
    <div className="grid gap-6 max-w-3xl">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex gap-3 border border-border bg-card p-4">
          <Info size={15} className="shrink-0 text-muted-foreground mt-0.5" />
          <p className="text-sm text-muted-foreground leading-6">
            After entering IDs, copy each snippet into{' '}
            <strong className="text-foreground">Figma Make → Settings → Custom Code</strong>.
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">GEO — AI Search Optimization</p>
          <p className="text-sm text-muted-foreground leading-6">
            For ChatGPT, Perplexity &amp; Gemini: your menu items, address, hours and descriptions are automatically embedded as structured data that AI models read.{' '}
            <strong className="text-foreground">Fill all English descriptions to maximize GEO coverage.</strong>
          </p>
        </div>
      </div>

      <Card title={text('قائمة تدقيق السيو', 'SEO Checklist')}>
        <div className="grid gap-2.5">
          {checklist.map((c, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center border text-[10px] font-black ${c.done ? 'border-emerald-700 bg-emerald-950/50 text-emerald-400' : 'border-border text-muted-foreground/60'}`}>
                {c.done ? '✓' : '○'}
              </span>
              <span className={c.done ? 'text-foreground/70' : 'text-muted-foreground'}>{c.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title={text('معلومات السيو الأساسية', 'Basic SEO Info')}>
        <div className="grid gap-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>SEO Title</FieldLabel>
              <span className="text-xs text-muted-foreground/60">{seo.seoTitle.length}/60</span>
            </div>
            <input value={seo.seoTitle} onChange={e => setSeo({ ...seo, seoTitle: e.target.value })} maxLength={60}
              placeholder="Shesha Rooftop — شيشة روف توب | إربد"
              className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Description</FieldLabel>
              <span className="text-xs text-muted-foreground/60">{seo.seoDescription.length}/155</span>
            </div>
            <textarea value={seo.seoDescription} onChange={e => setSeo({ ...seo, seoDescription: e.target.value })} maxLength={155} rows={3}
              placeholder="Shesha Rooftop in Irbid — shisha, grills, mezze and rooftop vibes."
              className="w-full border border-border bg-muted px-3 py-2 text-foreground outline-none focus:border-ring transition resize-none placeholder:text-muted-foreground/50" />
          </div>
        </div>
      </Card>

      <Card title={text('معرفات التتبع', 'Tracking IDs')}>
        <div className="grid gap-4 md:grid-cols-2">
          {([
            { key: 'gtmId',         label: 'Google Tag Manager', hint: 'GTM-XXXXXXX',       badge: 'Recommended' },
            { key: 'ga4Id',         label: 'Google Analytics 4', hint: 'G-XXXXXXXXXX',       badge: seo.gtmId ? 'Optional with GTM' : '' },
            { key: 'metaPixelId',   label: 'Meta Pixel',         hint: 'XXXXXXXXXXXXXXX',    badge: '' },
            { key: 'snapPixelId',   label: 'Snapchat Pixel',     hint: 'xxxxxxxx-xxxx-xxxx', badge: '' },
            { key: 'tiktokPixelId', label: 'TikTok Pixel',       hint: 'CXXXXXXXXXXXXXXXXX', badge: '' },
          ] as const).map(f => (
            <div key={f.key}>
              <div className="mb-1.5 flex items-center gap-2">
                <FieldLabel>{f.label}</FieldLabel>
                {f.badge && <span className="border border-border px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground">{f.badge}</span>}
              </div>
              <input value={seo[f.key]} onChange={e => setSeo({ ...seo, [f.key]: e.target.value })} placeholder={f.hint}
                className="h-10 w-full border border-border bg-muted px-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-ring transition" />
            </div>
          ))}
        </div>
      </Card>

      <Card title={text('الأكواد الجاهزة — الصقها في Figma Make', 'Ready Scripts — Paste into Figma Make')}>
        <div className="grid gap-5">
          {snippets.map(s => (
            <div key={s.id}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-sm font-bold text-foreground">{s.label}</span>
                  <span className="ms-2 text-xs text-muted-foreground">{s.sub}</span>
                </div>
                <CopyBtn id={s.id} value={s.value} />
              </div>
              <pre className={`min-h-10 overflow-x-auto whitespace-pre-wrap break-all border border-border bg-background p-3 font-mono text-[11px] leading-5 ${s.value ? 'text-foreground/70' : 'text-muted-foreground/60 italic'}`}>
                {s.value || '(empty — configure IDs above)'}
              </pre>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SYSTEM
═══════════════════════════════════════════ */

const THEME_OPTIONS: { value: SiteTheme; labelAr: string; label: string; swatches: string[]; bg: string; fg: string; border: string }[] = [
  {
    value: 'dark',
    label: 'Dark', labelAr: 'داكن',
    swatches: ['#0a0a0a', '#141414', '#1c1c1c', '#ffffff'],
    bg: '#0a0a0a', fg: '#ffffff', border: 'rgba(255,255,255,0.15)',
  },
  {
    value: 'light',
    label: 'Light', labelAr: 'فاتح',
    swatches: ['#ffffff', '#f5f5f5', '#e5e5e5', '#0a0a0a'],
    bg: '#ffffff', fg: '#0a0a0a', border: 'rgba(0,0,0,0.12)',
  },
  {
    value: 'brand',
    label: 'Brand', labelAr: 'العلامة',
    swatches: ['#F5F2EB', '#6B6F5B', '#C8B89A', '#2B2B26'],
    bg: '#F5F2EB', fg: '#2B2B26', border: 'rgba(43,43,38,0.18)',
  },
];

const CREATE_TABLE_SQL = `-- Run this once in Supabase SQL Editor, then click Test Connection
CREATE TABLE IF NOT EXISTS public.kv_store_cf64f9a2 (
  key  TEXT NOT NULL PRIMARY KEY,
  value JSONB NOT NULL
);
ALTER TABLE public.kv_store_cf64f9a2 DISABLE ROW LEVEL SECURITY;
GRANT ALL ON public.kv_store_cf64f9a2 TO anon, authenticated;`;

const SQL_EDITOR_URL = 'https://supabase.com/dashboard/project/dasakxixhajbuaiunsrp/sql/new';

function ConnectionResult({ status, onRetest }: { status: ConnectionStatus; onRetest: () => void }) {
  const [copied, setCopied] = useState(false);

  function copySql() {
    const el = document.createElement('textarea');
    el.value = CREATE_TABLE_SQL;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  if (status.state === 'ok') {
    return (
      <div className="mt-4 flex items-center gap-3 border border-emerald-800/40 bg-emerald-950/20 text-emerald-300 p-4">
        <CheckCircle2 size={18} className="shrink-0" />
        <p className="text-sm font-bold">Connected — saves go directly to Supabase</p>
      </div>
    );
  }

  if (status.state === 'no-table') {
    return (
      <div className="mt-4 border border-amber-800/40 bg-amber-950/20 text-amber-200 p-4 space-y-4">
        <div className="flex items-start gap-3">
          <ServerCrash size={18} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <p className="text-sm font-bold text-amber-300">Database table missing — 3 steps to fix</p>
            <p className="text-xs mt-1 opacity-80">The table <code className="font-mono bg-black/20 px-1">kv_store_cf64f9a2</code> doesn't exist in your Supabase project yet.</p>
          </div>
        </div>

        {/* Step 1 */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Step 1 — Open Supabase SQL Editor</p>
          <a
            href={SQL_EDITOR_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm px-4 py-2.5 transition"
          >
            <ExternalLink size={14} /> Open SQL Editor ↗
          </a>
        </div>

        {/* Step 2 */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Step 2 — Paste & Run this SQL</p>
          <div className="relative">
            <pre className="bg-black/40 border border-amber-800/30 text-amber-100 text-xs font-mono p-3 overflow-x-auto whitespace-pre leading-relaxed">{CREATE_TABLE_SQL}</pre>
            <button
              onClick={copySql}
              className="absolute top-2 end-2 inline-flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/30 text-amber-300 text-xs font-bold px-2.5 py-1.5 transition"
            >
              {copied ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
            </button>
          </div>
          <p className="text-xs opacity-70">Click the green <strong>Run</strong> button in Supabase after pasting.</p>
        </div>

        {/* Step 3 */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Step 3 — Come back and test</p>
          <button
            onClick={onRetest}
            className="inline-flex items-center gap-2 border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 font-bold text-sm px-4 py-2 transition"
          >
            <RefreshCw size={13} /> Test Connection Again
          </button>
        </div>
      </div>
    );
  }

  // rls or generic error
  return (
    <div className="mt-4 border border-red-800/40 bg-red-950/20 text-red-300 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <ServerCrash size={18} className="shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold">{status.state === 'rls' ? 'Access blocked by RLS' : 'Error'}</p>
          <p className="text-xs mt-1 opacity-80 font-mono">{status.message}</p>
        </div>
      </div>
      {status.state === 'rls' && (
        <div className="space-y-2">
          <p className="text-xs opacity-80">Run this in the Supabase SQL Editor to fix permissions:</p>
          <div className="relative">
            <pre className="bg-black/40 border border-red-800/30 text-red-100 text-xs font-mono p-3 overflow-x-auto">{`ALTER TABLE public.kv_store_cf64f9a2 DISABLE ROW LEVEL SECURITY;\nGRANT ALL ON public.kv_store_cf64f9a2 TO anon, authenticated;`}</pre>
          </div>
          <a href={SQL_EDITOR_URL} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-red-300 underline">
            <ExternalLink size={11} /> Open SQL Editor
          </a>
        </div>
      )}
    </div>
  );
}

function SystemSection({ onReset, lang }: { onReset: () => void; lang: string }) {
  const [confirm, setConfirm] = useState(false);
  const [theme, setTheme] = useState<SiteTheme>(loadTheme);
  const [connStatus, setConnStatus] = useState<ConnectionStatus | null>(null);
  const [connTesting, setConnTesting] = useState(false);

  function switchTheme(t: SiteTheme) {
    setTheme(t);
    applyTheme(t);
    // Persist theme to Supabase (fire-and-forget)
    import('../../utils/api').then(({ saveThemeToApi, getAdminToken: tok }) => {
      saveThemeToApi(t, tok()).catch(() => {});
    });
  }

  async function runConnectionTest() {
    setConnTesting(true);
    setConnStatus(null);
    const result = await testServerConnection();
    setConnStatus(result);
    setConnTesting(false);
  }

  return (
    <div className="grid gap-6 max-w-2xl">

      {/* Theme Toggle */}
      <section className="border border-border bg-card p-5">
        <div className="mb-4">
          <h2 className="font-black text-foreground">{at(lang, 'مظهر الموقع', 'Website Theme')}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{at(lang, 'يتحكم في لوحة الألوان للموقع العام', 'Controls the color palette of the public-facing website')}</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {THEME_OPTIONS.map(opt => {
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => switchTheme(opt.value)}
                className={`relative flex flex-col items-center gap-3 border p-4 transition ${
                  active
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-border/60 hover:bg-foreground/[0.02]'
                }`}
              >
                {/* Mini preview card */}
                <div
                  className="w-full rounded-none overflow-hidden border"
                  style={{ background: opt.bg, borderColor: opt.border }}
                >
                  {/* Simulated top bar */}
                  <div className="px-2 py-1.5 flex items-center gap-1" style={{ background: opt.swatches[1] }}>
                    {[0,1,2].map(i => (
                      <span key={i} className="h-1 w-1 rounded-full" style={{ background: opt.swatches[3], opacity: 0.4 - i * 0.1 }} />
                    ))}
                  </div>
                  {/* Simulated body */}
                  <div className="px-2 py-2 grid gap-1">
                    <span className="h-1.5 rounded-full w-3/4" style={{ background: opt.fg, opacity: 0.7 }} />
                    <span className="h-1 rounded-full w-1/2" style={{ background: opt.fg, opacity: 0.3 }} />
                    <span className="mt-1 h-4 rounded-none w-full" style={{ background: opt.swatches[2], opacity: 0.5 }} />
                  </div>
                </div>
                {/* Color swatches */}
                <div className="flex items-center gap-1">
                  {opt.swatches.map((color, i) => (
                    <span key={i} className="h-3.5 w-3.5 border border-border" style={{ background: color }} />
                  ))}
                </div>
                <span className={`text-xs font-black uppercase tracking-wider ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {at(lang, opt.labelAr, opt.label)}
                </span>
                {active && (
                  <span className="absolute top-2 end-2 flex h-4 w-4 items-center justify-center bg-primary">
                    <Check size={10} className="text-primary-foreground" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {theme === 'brand' && (
          <div className="mt-4 border border-border bg-background p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{at(lang, 'لوحة الألوان', 'Brand Palette')}</p>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Olive', hex: '#6B6F5B' },
                { name: 'Warm Beige', hex: '#C8B89A' },
                { name: 'Ivory', hex: '#F5F2EB' },
                { name: 'Espresso', hex: '#2B2B26' },
                { name: 'Sage', hex: '#A9AE98' },
              ].map(c => (
                <div key={c.hex} className="flex items-center gap-1.5">
                  <span className="h-4 w-4 border border-border" style={{ background: c.hex }} />
                  <span className="text-[10px] text-muted-foreground">{c.name}</span>
                  <span className="font-mono text-[10px] text-muted-foreground/60">{c.hex}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Connection Test */}
      <section className="border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <RefreshCw size={16} className="text-muted-foreground" />
          <div>
            <h2 className="font-black text-foreground">{at(lang, 'اتصال Supabase', 'Supabase Connection')}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{at(lang, 'تحقق من حفظ البيانات إلى السحابة', 'Test that data saves to the cloud correctly')}</p>
          </div>
        </div>

        <button
          onClick={runConnectionTest}
          disabled={connTesting}
          className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-bold text-foreground hover:bg-foreground/5 transition disabled:opacity-50"
        >
          {connTesting ? <><Loader2 size={14} className="animate-spin" /> {at(lang, 'جارٍ الاختبار…', 'Testing…')}</> : <><RefreshCw size={14} /> {at(lang, 'اختبار الاتصال', 'Test Connection')}</>}
        </button>

        {connStatus && <ConnectionResult status={connStatus} onRetest={runConnectionTest} />}
      </section>

      <Card title={at(lang, 'مستخدمو الإدارة', 'Admin Users')} subtitle={at(lang, 'معرّف في Admin.tsx — غيّر كلمات المرور قبل النشر', 'Defined in Admin.tsx — change passwords before deploying')}>
        <div className="grid gap-2">
          {USERS.map(u => (
            <div key={u.username} className="flex items-center justify-between border border-border bg-background px-4 py-3">
              <div>
                <p className="font-bold text-foreground text-sm">{u.displayName}</p>
                <p className="text-xs text-muted-foreground font-mono">{u.username}</p>
              </div>
              <span className="border border-border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {u.role === 'superadmin' ? at(lang, 'وصول كامل', 'Full Access') : at(lang, 'القائمة فقط', 'Menu Only')}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-500">
          <AlertTriangle size={12} /> Passwords are in source code. Connect a backend for production auth.
        </p>
      </Card>

      <Card title={at(lang, 'إعادة إلى الإعدادات الافتراضية', 'Reset to Defaults')} subtitle={at(lang, 'يستعيد جميع المحتوى إلى البيانات التجريبية الأصلية', 'Restores all content to the original demo data')}>
        {!confirm ? (
          <button onClick={() => setConfirm(true)}
            className="inline-flex items-center gap-2 border border-red-900/50 px-5 py-2.5 text-sm font-bold text-red-400 hover:bg-red-950/30 transition">
            <RotateCcw size={15} /> {at(lang, 'إعادة إلى البيانات الافتراضية', 'Reset to Default Data')}
          </button>
        ) : (
          <div className="border border-red-900/50 bg-red-950/20 p-4">
            <p className="mb-3 text-sm font-bold text-red-300">{at(lang, 'سيتم مسح جميع التعديلات واستعادة المحتوى التجريبي. هل أنت متأكد؟', 'This will erase all edits and restore demo content. Are you sure?')}</p>
            <div className="flex gap-2">
              <button onClick={() => { onReset(); setConfirm(false); }}
                className="bg-red-600 px-4 py-2 text-sm font-black text-white hover:bg-red-700 transition">{at(lang, 'نعم، إعادة التعيين', 'Yes, Reset')}</button>
              <button onClick={() => setConfirm(false)}
                className="border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-foreground/5 transition">{at(lang, 'إلغاء', 'Cancel')}</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SHARED UI
═══════════════════════════════════════════ */

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-3">
      <h2 className="font-black text-foreground">{title}</h2>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="border border-border bg-card p-5">
      <div className="mb-4">
        <h2 className="font-black text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-3xl font-black text-foreground tabular-nums">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 px-4 py-3">
      <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground/70 min-w-0 break-words">{value}</span>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">{children}</p>;
}

function Field({ label, value, onChange, hint }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input value={value} onChange={e => onChange(e.target.value)}
        className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition" />
      {hint && <p className="mt-1 text-xs text-muted-foreground/60">{hint}</p>}
    </div>
  );
}

function ImageUrlField({ label, value, onChange, hint }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input type="url" value={value} onChange={e => onChange(e.target.value)} placeholder="https://…"
        className="h-11 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50" />
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      {value && <img src={value} alt="preview" className="mt-2 h-28 w-full object-cover border border-border"
        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
    </div>
  );
}

function LocalizedField({ label, value, onChange, textarea = false }: {
  label: string; value: { ar: string; en: string };
  onChange: (v: { ar: string; en: string }) => void; textarea?: boolean;
}) {
  const cls = "w-full border border-border bg-muted px-3 py-2 text-foreground outline-none focus:border-ring transition placeholder:text-muted-foreground/50";
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="grid gap-1.5">
        {textarea ? (
          <>
            <textarea value={value.ar} onChange={e => onChange({ ...value, ar: e.target.value })}
              placeholder="عربي" dir="rtl" rows={3} className={cls} />
            <textarea value={value.en} onChange={e => onChange({ ...value, en: e.target.value })}
              placeholder="English" rows={3} className={cls} />
          </>
        ) : (
          <>
            <input value={value.ar} onChange={e => onChange({ ...value, ar: e.target.value })}
              placeholder="عربي" dir="rtl" className={`h-10 ${cls}`} />
            <input value={value.en} onChange={e => onChange({ ...value, en: e.target.value })}
              placeholder="English" className={`h-10 ${cls}`} />
          </>
        )}
      </div>
    </div>
  );
}

function Warn({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-amber-400 -mt-2">
      <AlertTriangle size={11} /> {children}
    </p>
  );
}
