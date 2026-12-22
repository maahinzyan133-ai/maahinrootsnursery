import { useEffect, useState, type ReactNode } from 'react';
import { LanguageContext, type Language } from '@/lib/language';

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home', shop: 'Shop', categories: 'Categories', blog: 'Blog', contact: 'Contact', wishlist: 'Wishlist',
    whatsapp: 'WhatsApp', checkout: 'Checkout', deliveryAddress: 'Delivery Address',
    contactName: 'Full Name', mobile: 'Mobile Number', pincode: 'PIN Code',
    address: 'Delivery Address', city: 'City', state: 'State', placeOrder: 'Place Order',
    bringNature: 'Bring Nature Into Your Home', orderPlaced: 'Order Placed!',
    browsePlants: 'Browse Plants', searchPlants: 'Search plants by name or SKU...',
  },
  hi: {
    home: 'होम', shop: 'पौधे खरीदें', categories: 'श्रेणियाँ', blog: 'ब्लॉग', contact: 'संपर्क', wishlist: 'पसंदीदा',
    whatsapp: 'व्हाट्सऐप', checkout: 'ऑर्डर करें', deliveryAddress: 'डिलीवरी पता',
    contactName: 'पूरा नाम', mobile: 'मोबाइल नंबर', pincode: 'पिन कोड',
    address: 'डिलीवरी पता', city: 'शहर', state: 'राज्य', placeOrder: 'ऑर्डर दें',
    bringNature: 'प्रकृति को अपने घर लाएं', orderPlaced: 'ऑर्डर दर्ज हुआ!',
    browsePlants: 'पौधे देखें', searchPlants: 'नाम या SKU से पौधे खोजें...',
  },
  bn: {
    home: 'হোম', shop: 'গাছ কিনুন', categories: 'বিভাগ', blog: 'ব্লগ', contact: 'যোগাযোগ', wishlist: 'পছন্দের তালিকা',
    whatsapp: 'হোয়াটসঅ্যাপ', checkout: 'অর্ডার করুন', deliveryAddress: 'ডেলিভারির ঠিকানা',
    contactName: 'পুরো নাম', mobile: 'মোবাইল নম্বর', pincode: 'পিন কোড',
    address: 'ডেলিভারির ঠিকানা', city: 'শহর', state: 'রাজ্য', placeOrder: 'অর্ডার দিন',
    bringNature: 'প্রকৃতিকে ঘরে আনুন', orderPlaced: 'অর্ডার সম্পন্ন!',
    browsePlants: 'গাছ দেখুন', searchPlants: 'নাম বা SKU দিয়ে গাছ খুঁজুন...',
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = window.localStorage.getItem('maahin-language');
    return saved === 'hi' || saved === 'bn' ? saved : 'en';
  });

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    window.localStorage.setItem('maahin-language', next);
  };

  useEffect(() => {
    document.documentElement.lang = language === 'bn' ? 'bn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
  }, [language]);

  const value = {
    language,
    setLanguage,
    t: (key: string) => translations[language][key] ?? translations.en[key] ?? key,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
