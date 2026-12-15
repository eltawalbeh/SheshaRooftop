import { Flame, HeartHandshake, Utensils } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export function About() {
  const { data, text } = useRestaurant();

  return (
    <div>
      <section className="bg-[#0d0d0d] px-4 py-16 text-white md:px-8 border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">{text(data.tagline.ar, data.tagline.en)}</p>
          <h1
            className="mt-3 max-w-4xl text-3xl text-white md:text-5xl"
            style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
          >
            {text(data.storyTitle.ar, data.storyTitle.en)}
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:px-8">
        <div>
          <h2 className="text-2xl font-black text-white md:text-4xl">{text('نكهات مألوفة بتقديم حديث', 'Familiar flavors, modern service')}</h2>
          <p className="mt-5 text-lg leading-9 text-neutral-400">{text(data.story.ar, data.story.en)}</p>
          <div className="mt-8 grid gap-4">
            <Value icon={<Utensils />} title={text('منيو واضح', 'Clear Menu')} body={text('تصنيفات مرتبة، بحث سريع، وأسعار ظاهرة.', 'Organized categories, fast search, and visible prices.')} />
            <Value icon={<Flame />} title={text('مطبخ حي', 'Live Kitchen')} body={text('مناقيش، مشاوي، ومازة جاهزة للجلسات الطويلة.', 'Manakish, grills, and mezze ready for long gatherings.')} />
            <Value icon={<HeartHandshake />} title={text('فرع واحد', 'Single Branch')} body={text('تجربة مطعم مباشرة بدون تعقيد.', 'A direct restaurant experience without complexity.')} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {data.gallery.map((image, index) => (
            <img key={image} src={image} alt="" className={`h-44 w-full object-cover md:h-64 ${index % 2 ? 'mt-6 md:mt-10' : ''}`} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Value({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex gap-4 border border-white/10 bg-[#141414] p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center bg-white text-black">{icon}</span>
      <div>
        <h3 className="font-bold text-white">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-neutral-400">{body}</p>
      </div>
    </div>
  );
}
