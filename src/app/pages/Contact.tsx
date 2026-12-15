import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';

export function Contact() {
  const { data, text } = useRestaurant();
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.2fr] md:px-8">
      <section>
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
          {text('تواصل معنا', 'Contact Us')}
        </p>
        <h1 className="mt-2 text-3xl font-black text-foreground md:text-5xl">
          {text('احجز طاولتك أو اسألنا عن المنيو', 'Book a table or ask about the menu')}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          {text(
            'المطعم فرع واحد، لذلك أي رسالة تصل مباشرة لفريق الحجز.',
            'The restaurant has one branch, so every message goes directly to the reservations team.',
          )}
        </p>
        <div className="mt-8 grid gap-4">
          <Info icon={<MapPin />} label={text('العنوان', 'Address')} value={text(data.address.ar, data.address.en)} />
          <Info icon={<Phone />}  label={text('الهاتف', 'Phone')}   value={data.phone} />
          <Info icon={<Mail />}   label={text('البريد', 'Email')}    value={data.email} />
        </div>
        <a
          href={`https://wa.me/${data.whatsapp}`}
          className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 font-bold text-white hover:opacity-90 transition"
        >
          <MessageCircle size={18} /> {text('راسلنا واتساب', 'Message on WhatsApp')}
        </a>
      </section>

      <form
        onSubmit={(e) => { e.preventDefault(); setSent(true); }}
        className="border border-border bg-card p-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={text('الاسم', 'Name')} />
          <Field label={text('رقم الهاتف', 'Phone')} />
          <Field label={text('التاريخ', 'Date')} type="date" />
          <Field label={text('عدد الأشخاص', 'Guests')} type="number" />
        </div>
        <label className="mt-4 block">
          <span className="mb-2 block font-bold text-foreground">{text('ملاحظات', 'Notes')}</span>
          <textarea className="min-h-36 w-full border border-border bg-muted p-3 text-foreground outline-none focus:border-ring transition" />
        </label>
        <button className="mt-5 w-full bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 transition">
          {text('إرسال الطلب', 'Send Request')}
        </button>
        {sent && (
          <p className="mt-4 border border-emerald-800 bg-emerald-950 p-3 text-center font-bold text-emerald-400">
            {text('تم تسجيل الطلب بنجاح.', 'Request saved successfully.')}
          </p>
        )}
      </form>
    </div>
  );
}

function Field({ label, type = 'text' }: { label: string; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block font-bold text-foreground">{label}</span>
      <input
        type={type}
        className="h-12 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition"
      />
    </label>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 border border-border bg-card p-4">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <span>
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="font-bold text-foreground">{value}</span>
      </span>
    </div>
  );
}
