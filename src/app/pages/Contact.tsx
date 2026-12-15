import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { SeoHead } from '../components/SeoHead';

export function Contact() {
  const { data, text, lang } = useRestaurant();
  const [sent, setSent] = useState(false);

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: text('تواصل مع شيشة روف توب', 'Contact Shesha Rooftop'),
    description: text(
      'احجز طاولتك أو تواصل مع فريق مطعم شيشة روف توب في إربد',
      'Book a table or contact Shesha Rooftop team in Irbid'
    ),
    mainEntity: {
      '@type': 'Restaurant',
      name: data.brand.en,
      alternateName: data.brand.ar,
      telephone: data.phone,
      email: data.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: data.address.en,
        addressLocality: 'Irbid',
        addressRegion: 'Irbid Governorate',
        addressCountry: 'JO',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '09:00',
          closes: '01:00',
        },
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: data.phone,
          contactType: 'reservations',
          availableLanguage: ['Arabic', 'English'],
          hoursAvailable: {
            '@type': 'OpeningHoursSpecification',
            opens: '09:00',
            closes: '01:00',
          },
        },
        {
          '@type': 'ContactPoint',
          email: data.email,
          contactType: 'customer support',
        },
      ],
    },
  };

  return (
    <>
      <SeoHead
        title={`${text('تواصل معنا', 'Contact Us')} | ${text(data.brand.ar, data.brand.en)}`}
        description={text(
          `احجز طاولتك في ${data.brand.ar} — ${data.address.ar}. اتصل بنا على ${data.phone}`,
          `Book a table at ${data.brand.en} — ${data.address.en}. Call us at ${data.phone}`
        )}
        canonical="/contact"
        lang={lang}
        jsonLd={contactSchema}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.2fr] md:px-8">
        <section aria-labelledby="contact-heading">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            {text('تواصل معنا', 'Contact Us')}
          </p>
          <h1 id="contact-heading" className="mt-2 text-3xl font-black text-foreground md:text-5xl">
            {text('احجز طاولتك أو اسألنا عن المنيو', 'Book a table or ask about the menu')}
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            {text(
              'المطعم فرع واحد، لذلك أي رسالة تصل مباشرة لفريق الحجز.',
              'The restaurant has one branch, so every message goes directly to the reservations team.',
            )}
          </p>

          {/* Semantic address block — key for Local SEO & GEO */}
          <address className="not-italic mt-8 grid gap-4">
            <Info icon={<MapPin />} label={text('العنوان', 'Address')} value={text(data.address.ar, data.address.en)} href="https://maps.app.goo.gl/knjxoWNUVXXEBzLx5" />
            <Info
              icon={<Phone />}
              label={text('الهاتف', 'Phone')}
              value={data.phone}
              href={`tel:${data.phone.replace(/\s/g, '')}`}
            />
            <Info
              icon={<Mail />}
              label={text('البريد', 'Email')}
              value={data.email}
              href={`mailto:${data.email}`}
            />
          </address>

          <a
            href={`https://wa.me/${data.whatsapp}`}
            className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 font-bold text-white hover:opacity-90 transition"
            rel="noopener noreferrer"
            aria-label={text('راسلنا على واتساب', 'Message us on WhatsApp')}
          >
            <MessageCircle size={18} /> {text('راسلنا واتساب', 'Message on WhatsApp')}
          </a>
        </section>

        {(data.showReservation ?? true) && <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="border border-border bg-card p-5"
          aria-label={text('نموذج الحجز', 'Reservation form')}
        >
          <h2 className="mb-4 font-black text-foreground">
            {text('احجز طاولة', 'Reserve a Table')}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={text('الاسم', 'Name')} name="name" />
            <Field label={text('رقم الهاتف', 'Phone')} name="phone" type="tel" />
            <Field label={text('التاريخ', 'Date')} name="date" type="date" />
            <Field label={text('عدد الأشخاص', 'Guests')} name="guests" type="number" />
          </div>
          <label className="mt-4 block">
            <span className="mb-2 block font-bold text-foreground">{text('ملاحظات', 'Notes')}</span>
            <textarea
              name="notes"
              className="min-h-36 w-full border border-border bg-muted p-3 text-foreground outline-none focus:border-ring transition"
              aria-label={text('ملاحظات إضافية', 'Additional notes')}
            />
          </label>
          <button
            type="submit"
            className="mt-5 w-full bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 transition"
          >
            {text('إرسال الطلب', 'Send Request')}
          </button>
          {sent && (
            <p role="alert" className="mt-4 border border-emerald-800 bg-emerald-950 p-3 text-center font-bold text-emerald-400">
              {text('تم تسجيل الطلب بنجاح.', 'Request saved successfully.')}
            </p>
          )}
        </form>}
      </div>
    </>
  );
}

function Field({ label, type = 'text', name }: { label: string; type?: string; name: string }) {
  return (
    <label className="block">
      <span className="mb-2 block font-bold text-foreground">{label}</span>
      <input
        type={type}
        name={name}
        className="h-12 w-full border border-border bg-muted px-3 text-foreground outline-none focus:border-ring transition"
      />
    </label>
  );
}

function Info({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const inner = (
    <div className="flex gap-3 border border-border bg-card p-4">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <span>
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="font-bold text-foreground">{value}</span>
      </span>
    </div>
  );

  return href ? (
    <a href={href} className="hover:opacity-80 transition" rel="noopener noreferrer">
      {inner}
    </a>
  ) : inner;
}
