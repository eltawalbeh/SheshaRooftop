export type Lang = 'ar' | 'en';

export type Localized = {
  ar: string;
  en: string;
};

export type MenuItem = {
  id: string;
  name: Localized;
  description: Localized;
  price: number;
  image: string;
  featured?: boolean;
  vegetarian?: boolean;
};

export type MenuCategory = {
  id: string;
  title: Localized;
  note?: Localized;
  items: MenuItem[];
};

export type RestaurantData = {
  brand: Localized;
  tagline: Localized;
  heroTitle: Localized;
  heroSubtitle: Localized;
  storyTitle: Localized;
  story: Localized;
  address: Localized;
  phone: string;
  whatsapp: string;
  email: string;
  hours: Localized;
  instagram: string;
  menuSubtitle: Localized;
  showReservation: boolean;
  heroImage: string;
  heroImageMobile?: string;
  heroVideoBg?: string;
  gallery: string[];
  menu: MenuCategory[];
};

const foodImages = {
  breakfast: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80',
  hummus: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=1200&q=80',
  mezze: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=1200&q=80',
  grill: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=80',
  salad: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80',
  dessert: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=80',
  drink: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80',
  shisha: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=1200&q=80',
};

export const defaultRestaurantData: RestaurantData = {
  brand: { ar: 'شيشة روف توب', en: 'Shesha Rooftop' },
  tagline: { ar: 'روف توب، جلسة، وشيشة', en: 'Rooftop. Vibes. Shisha.' },
  heroTitle: { ar: 'جلسة شرقية، نَفَس هادئ، ومائدة مليانة', en: 'Levantine dining, calm shisha, full tables' },
  heroSubtitle: {
    ar: 'من الفطور والمناقيش إلى المشاوي والمازة والشيشة، كل شيء لمطعم واحد وفرع واحد بتجربة واضحة وسهلة.',
    en: 'Breakfast, manakish, grills, mezze, desserts, drinks, and shisha in one polished restaurant experience.',
  },
  storyTitle: { ar: 'قصتنا', en: 'Our Story' },
  story: {
    ar: 'صممنا المطعم كمساحة دافئة للعائلة والأصحاب: نكهات لبنانية وشامية، خدمة سريعة، منيو واضح، وحجوزات مباشرة بدون اختيار فروع أو تعقيد.',
    en: 'We built the restaurant as a warm place for families and friends: Lebanese and Levantine flavors, quick service, a clear menu, and direct booking without branch complexity.',
  },
  address: { ar: 'شارع فوزي الملقي، إربد', en: 'Fawzi Al-Mulki St, Irbid' },
  phone: '+962 7 8606 0006',
  whatsapp: '962786060006',
  email: 'hello@shesha-rooftop.com',
  hours: { ar: 'يومياً من 9 صباحاً حتى 1 بعد منتصف الليل', en: 'Daily from 9 AM to 1 AM' },
  instagram: 'https://instagram.com',
  menuSubtitle: {
    ar: 'الأسعار تشمل خدمة المطعم ولا تشمل أي رسوم توصيل خارجية.',
    en: 'Prices include restaurant service and exclude external delivery fees.',
  },
  showReservation: true,
  heroImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1800&q=85',
  gallery: [
    foodImages.mezze,
    foodImages.grill,
    foodImages.salad,
    foodImages.shisha,
  ],
  menu: [
    {
      id: 'breakfast',
      title: { ar: 'ترويقة', en: 'Breakfast' },
      note: { ar: 'يقدم حتى الساعة الواحدة ظهراً', en: 'Served until 1 PM' },
      items: [
        { id: 'arabic-breakfast', name: { ar: 'فطور عربي', en: 'Arabic Breakfast' }, description: { ar: 'بيض، لبنة، حمص، فول، حلوم، خضار ومربى', en: 'Eggs, labneh, hummus, foul, halloumi, vegetables and jam' }, price: 18, image: foodImages.breakfast, featured: true },
        { id: 'labneh', name: { ar: 'لبنة بالجوز', en: 'Labneh with Walnuts' }, description: { ar: 'لبنة كريمية بزيت الزيتون والجوز', en: 'Creamy labneh with olive oil and walnuts' }, price: 5, image: foodImages.hummus, vegetarian: true },
        { id: 'manakish', name: { ar: 'مناقيش زعتر وجبنة', en: 'Zaatar & Cheese Manakish' }, description: { ar: 'عجينة فرن طازجة مع زعتر بري وجبنة عكاوي', en: 'Fresh oven dough with wild zaatar and akkawi cheese' }, price: 6, image: foodImages.breakfast, vegetarian: true },
      ],
    },
    {
      id: 'cold-mezze',
      title: { ar: 'مازة باردة', en: 'Cold Mezze' },
      items: [
        { id: 'hummus', name: { ar: 'حمص', en: 'Hummus' }, description: { ar: 'حمص بالطحينة وزيت الزيتون', en: 'Chickpeas, tahini and olive oil' }, price: 5, image: foodImages.hummus, vegetarian: true },
        { id: 'moutabal', name: { ar: 'متبل', en: 'Moutabal' }, description: { ar: 'باذنجان مشوي، طحينة، ليمون ورمان', en: 'Smoked eggplant, tahini, lemon and pomegranate' }, price: 6, image: foodImages.mezze, vegetarian: true },
        { id: 'fattoush', name: { ar: 'فتوش', en: 'Fattoush' }, description: { ar: 'خضار مقرمشة وسماق وخبز محمص', en: 'Crunchy vegetables, sumac and toasted bread' }, price: 6, image: foodImages.salad, vegetarian: true },
      ],
    },
    {
      id: 'hot-mezze',
      title: { ar: 'مازة ساخنة', en: 'Hot Mezze' },
      items: [
        { id: 'kibbeh', name: { ar: 'كبة مقلية', en: 'Fried Kibbeh' }, description: { ar: 'كبة برغل ولحمة مع صنوبر', en: 'Bulgur and beef kibbeh with pine nuts' }, price: 8, image: foodImages.mezze },
        { id: 'batata-harra', name: { ar: 'بطاطا حارة', en: 'Batata Harra' }, description: { ar: 'بطاطا، كزبرة، ثوم وفلفل', en: 'Potatoes, coriander, garlic and chili' }, price: 5, image: foodImages.mezze, vegetarian: true },
        { id: 'sujuk', name: { ar: 'سجق بدبس الرمان', en: 'Sujuk with Pomegranate' }, description: { ar: 'سجق شرقي حار مع دبس الرمان', en: 'Spiced sujuk with pomegranate molasses' }, price: 9, image: foodImages.grill },
      ],
    },
    {
      id: 'grills',
      title: { ar: 'مشاوي', en: 'Grills' },
      items: [
        { id: 'mixed-grill', name: { ar: 'مشاوي مشكلة', en: 'Mixed Grill' }, description: { ar: 'كباب، شيش طاووق، لحم مشوي وخضار', en: 'Kebab, shish tawook, grilled meat and vegetables' }, price: 24, image: foodImages.grill, featured: true },
        { id: 'kebab', name: { ar: 'كباب حلبي', en: 'Aleppo Kebab' }, description: { ar: 'كباب متبل مع بقدونس وبصل مشوي', en: 'Seasoned kebab with parsley and grilled onion' }, price: 16, image: foodImages.grill },
        { id: 'tawook', name: { ar: 'شيش طاووق', en: 'Shish Tawook' }, description: { ar: 'دجاج متبل بالثوم والليمون', en: 'Chicken marinated with garlic and lemon' }, price: 14, image: foodImages.grill },
      ],
    },
    {
      id: 'desserts',
      title: { ar: 'حلويات ومشروبات', en: 'Desserts & Drinks' },
      items: [
        { id: 'knefeh', name: { ar: 'كنافة', en: 'Knafeh' }, description: { ar: 'كنافة ساخنة بالجبنة والقطر', en: 'Warm cheese knafeh with syrup' }, price: 7, image: foodImages.dessert, vegetarian: true },
        { id: 'lemon-mint', name: { ar: 'ليمون ونعناع', en: 'Lemon Mint' }, description: { ar: 'عصير طازج بارد', en: 'Fresh chilled juice' }, price: 4, image: foodImages.drink, vegetarian: true },
        { id: 'shisha', name: { ar: 'شيشة معسل', en: 'Classic Shisha' }, description: { ar: 'نكهات متعددة مع خدمة تبديل الفحم', en: 'Multiple flavors with coal service' }, price: 12, image: foodImages.shisha },
      ],
    },
  ],
};
