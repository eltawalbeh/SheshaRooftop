import { Link } from 'react-router';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RestaurantProvider, useRestaurant } from '../../context/RestaurantContext';
import { defaultRestaurantData, type RestaurantData } from '../../data/restaurantData';

export function Admin() {
  return (
    <RestaurantProvider>
      <AdminContent />
    </RestaurantProvider>
  );
}

function AdminContent() {
  const { data, saveData, resetData, text, lang, setLang } = useRestaurant();
  const [draft, setDraft] = useState<RestaurantData>(data);
  const [saved, setSaved] = useState(false);

  const totalItems = useMemo(() => draft.menu.reduce((sum, category) => sum + category.items.length, 0), [draft.menu]);

  function commit() {
    saveData(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="min-h-screen bg-[#F7F0E6]">
      <header className="border-b border-[#E1D1BF] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-8">
          <div>
            <p className="text-sm font-bold text-[#C93C2E]">{text('لوحة الإدارة', 'Admin Dashboard')}</p>
            <h1 className="text-3xl font-black">{text('إدارة الموقع والمنيو', 'Manage Website & Menu')}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className="rounded-full border border-[#7B1F19] px-4 py-2 font-bold text-[#7B1F19]">{text('عرض الموقع', 'View Site')}</Link>
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="rounded-full bg-[#241B14] px-4 py-2 font-bold text-white">{lang === 'ar' ? 'English' : 'عربي'}</button>
            <button onClick={commit} className="inline-flex items-center gap-2 rounded-full bg-[#7B1F19] px-4 py-2 font-bold text-white"><Save size={17} /> {text('حفظ', 'Save')}</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:px-8">
        {saved && <div className="rounded-lg bg-[#DDEBCB] p-4 text-center font-bold text-[#36551E]">{text('تم حفظ التعديلات.', 'Changes saved.')}</div>}

        <section className="grid gap-4 md:grid-cols-3">
          <Metric label={text('تصنيفات المنيو', 'Menu Categories')} value={draft.menu.length.toString()} />
          <Metric label={text('أصناف الطعام', 'Menu Items')} value={totalItems.toString()} />
          <Metric label={text('الفرع', 'Branch')} value={text('فرع واحد', 'Single')} />
        </section>

        <EditorSection title={text('هوية الموقع', 'Website Identity')}>
          <div className="grid gap-4 md:grid-cols-2">
            <LocalizedField label={text('اسم المطعم', 'Restaurant Name')} value={draft.brand} onChange={(brand) => setDraft({ ...draft, brand })} />
            <LocalizedField label={text('الشعار النصي', 'Tagline')} value={draft.tagline} onChange={(tagline) => setDraft({ ...draft, tagline })} />
            <LocalizedField label={text('عنوان الهيرو', 'Hero Title')} value={draft.heroTitle} onChange={(heroTitle) => setDraft({ ...draft, heroTitle })} />
            <LocalizedField label={text('وصف الهيرو', 'Hero Subtitle')} value={draft.heroSubtitle} onChange={(heroSubtitle) => setDraft({ ...draft, heroSubtitle })} textarea />
            <Field label={text('صورة الهيرو', 'Hero Image')} value={draft.heroImage} onChange={(heroImage) => setDraft({ ...draft, heroImage })} />
            <Field label={text('إنستغرام', 'Instagram')} value={draft.instagram} onChange={(instagram) => setDraft({ ...draft, instagram })} />
          </div>
        </EditorSection>

        <EditorSection title={text('معلومات التواصل', 'Contact Details')}>
          <div className="grid gap-4 md:grid-cols-2">
            <LocalizedField label={text('العنوان', 'Address')} value={draft.address} onChange={(address) => setDraft({ ...draft, address })} />
            <LocalizedField label={text('ساعات العمل', 'Opening Hours')} value={draft.hours} onChange={(hours) => setDraft({ ...draft, hours })} />
            <Field label={text('الهاتف', 'Phone')} value={draft.phone} onChange={(phone) => setDraft({ ...draft, phone })} />
            <Field label={text('واتساب', 'WhatsApp')} value={draft.whatsapp} onChange={(whatsapp) => setDraft({ ...draft, whatsapp })} />
            <Field label={text('البريد الإلكتروني', 'Email')} value={draft.email} onChange={(email) => setDraft({ ...draft, email })} />
          </div>
        </EditorSection>

        <EditorSection title={text('المنيو', 'Menu')}>
          <div className="grid gap-6">
            {draft.menu.map((category, categoryIndex) => (
              <div key={category.id} className="rounded-lg border border-[#E1D1BF] bg-[#FAF6EF] p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <LocalizedField label={text('اسم التصنيف', 'Category Name')} value={category.title} onChange={(title) => {
                    const menu = [...draft.menu];
                    menu[categoryIndex] = { ...category, title };
                    setDraft({ ...draft, menu });
                  }} />
                  <button onClick={() => setDraft({ ...draft, menu: draft.menu.filter((_, index) => index !== categoryIndex) })} className="inline-flex items-center gap-2 rounded-full bg-[#EBD8D4] px-3 py-2 text-sm font-bold text-[#7B1F19]">
                    <Trash2 size={15} /> {text('حذف التصنيف', 'Delete')}
                  </button>
                </div>
                <div className="grid gap-4">
                  {category.items.map((item, itemIndex) => (
                    <div key={item.id} className="grid gap-3 rounded-lg bg-white p-4 md:grid-cols-2">
                      <LocalizedField label={text('اسم الصنف', 'Item Name')} value={item.name} onChange={(name) => updateItem(categoryIndex, itemIndex, { name })} />
                      <Field label={text('السعر', 'Price')} type="number" value={String(item.price)} onChange={(price) => updateItem(categoryIndex, itemIndex, { price: Number(price) })} />
                      <LocalizedField label={text('الوصف', 'Description')} value={item.description} onChange={(description) => updateItem(categoryIndex, itemIndex, { description })} textarea />
                      <Field label={text('رابط الصورة', 'Image URL')} value={item.image} onChange={(image) => updateItem(categoryIndex, itemIndex, { image })} />
                      <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={Boolean(item.featured)} onChange={(event) => updateItem(categoryIndex, itemIndex, { featured: event.target.checked })} /> {text('مميز', 'Featured')}</label>
                      <button onClick={() => removeItem(categoryIndex, itemIndex)} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EBD8D4] px-3 py-2 text-sm font-bold text-[#7B1F19]">
                        <Trash2 size={15} /> {text('حذف الصنف', 'Delete item')}
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => addItem(categoryIndex)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#241B14] px-4 py-2 font-bold text-white">
                  <Plus size={16} /> {text('إضافة صنف', 'Add item')}
                </button>
              </div>
            ))}
            <button onClick={addCategory} className="inline-flex w-fit items-center gap-2 rounded-full bg-[#7B1F19] px-5 py-3 font-bold text-white">
              <Plus size={17} /> {text('إضافة تصنيف', 'Add category')}
            </button>
          </div>
        </EditorSection>

        <button
          onClick={() => {
            resetData();
            setDraft(defaultRestaurantData);
          }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-[#7B1F19] px-5 py-3 font-bold text-[#7B1F19]"
        >
          <RotateCcw size={17} /> {text('إرجاع البيانات الافتراضية', 'Reset default data')}
        </button>
      </main>
    </div>
  );

  function updateItem(categoryIndex: number, itemIndex: number, patch: Record<string, unknown>) {
    const menu = [...draft.menu];
    const items = [...menu[categoryIndex].items];
    items[itemIndex] = { ...items[itemIndex], ...patch };
    menu[categoryIndex] = { ...menu[categoryIndex], items };
    setDraft({ ...draft, menu });
  }

  function removeItem(categoryIndex: number, itemIndex: number) {
    const menu = [...draft.menu];
    menu[categoryIndex] = { ...menu[categoryIndex], items: menu[categoryIndex].items.filter((_, index) => index !== itemIndex) };
    setDraft({ ...draft, menu });
  }

  function addItem(categoryIndex: number) {
    const menu = [...draft.menu];
    menu[categoryIndex] = {
      ...menu[categoryIndex],
      items: [...menu[categoryIndex].items, {
        id: `item-${Date.now()}`,
        name: { ar: 'صنف جديد', en: 'New Item' },
        description: { ar: 'وصف الصنف', en: 'Item description' },
        price: 0,
        image: draft.heroImage,
      }],
    };
    setDraft({ ...draft, menu });
  }

  function addCategory() {
    setDraft({
      ...draft,
      menu: [...draft.menu, { id: `category-${Date.now()}`, title: { ar: 'تصنيف جديد', en: 'New Category' }, items: [] }],
    });
  }
}

function EditorSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-[#E1D1BF] bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-2xl font-black">{title}</h2>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#E1D1BF] bg-white p-5">
      <p className="text-sm font-bold text-[#8B6B53]">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-[#5F4938]">{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-lg border border-[#E1D1BF] px-3 outline-none focus:border-[#7B1F19]" />
    </label>
  );
}

function LocalizedField({ label, value, onChange, textarea = false }: { label: string; value: { ar: string; en: string }; onChange: (value: { ar: string; en: string }) => void; textarea?: boolean }) {
  const Control = textarea ? 'textarea' : 'input';
  return (
    <div className="grid gap-3">
      <span className="text-sm font-bold text-[#5F4938]">{label}</span>
      <Control value={value.ar} onChange={(event) => onChange({ ...value, ar: event.target.value })} placeholder="Arabic" className="min-h-11 rounded-lg border border-[#E1D1BF] px-3 py-2 outline-none focus:border-[#7B1F19]" />
      <Control value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} placeholder="English" className="min-h-11 rounded-lg border border-[#E1D1BF] px-3 py-2 outline-none focus:border-[#7B1F19]" />
    </div>
  );
}
