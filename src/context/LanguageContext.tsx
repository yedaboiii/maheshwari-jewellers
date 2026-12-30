import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type Lang = 'en' | 'hi' | 'mr';

export const LANG_LABELS: Record<Lang, string> = {
  en: 'EN',
  hi: 'हिन्दी',
  mr: 'मराठी',
};

const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  en: {
    'nav.collections': 'COLLECTIONS',
    'nav.bridal': 'BRIDAL',
    'nav.lookbook': 'LOOKBOOK',
    'nav.admin': 'ADMIN',
    'topbar.hallmark': 'BIS 916 HUID Showroom',
    'topbar.videoVisit': 'Book Video Visit',
    'topbar.liveRates': 'LIVE RATES',
    'btn.save': 'SAVE',
    'btn.ask': 'ASK',
    'btn.askLook': 'ASK ABOUT LOOK',
    'btn.saveLook': 'SAVE COMPLETE LOOK TO WISHLIST',
    'btn.whatsapp': 'WHATSAPP',
    'footer.tagline': 'BIS 916 Hallmarked Fine Indian Heritage Jewellery',
    'status.inShowroom': 'In Showroom',
    'status.madeToOrder': 'Made to Order',
  },
  hi: {
    'nav.collections': 'कलेक्शन',
    'nav.bridal': 'ब्राइडल',
    'nav.lookbook': 'लुकबुक',
    'nav.admin': 'एडमिन',
    'topbar.hallmark': 'BIS 916 HUID शोरूम',
    'topbar.videoVisit': 'वीडियो विज़िट बुक करें',
    'topbar.liveRates': 'लाइव भाव',
    'btn.save': 'सेव करें',
    'btn.ask': 'पूछें',
    'btn.askLook': 'इस लुक के बारे में पूछें',
    'btn.saveLook': 'पूरा लुक विशलिस्ट में सेव करें',
    'btn.whatsapp': 'व्हाट्सएप',
    'footer.tagline': 'BIS 916 हॉलमार्क भारतीय हेरिटेज ज्वैलरी',
    'status.inShowroom': 'शोरूम में उपलब्ध',
    'status.madeToOrder': 'ऑर्डर पर उपलब्ध',
  },
  mr: {
    'nav.collections': 'कलेक्शन',
    'nav.bridal': 'ब्रायडल',
    'nav.lookbook': 'लुकबुक',
    'nav.admin': 'अॅडमिन',
    'topbar.hallmark': 'BIS 916 HUID शोरूम',
    'topbar.videoVisit': 'व्हिडिओ व्हिजिट बुक करा',
    'topbar.liveRates': 'आजचे दर',
    'btn.save': 'सेव्ह करा',
    'btn.ask': 'विचारा',
    'btn.askLook': 'या लूकबद्दल विचारा',
    'btn.saveLook': 'संपूर्ण लूक विशलिस्टमध्ये सेव्ह करा',
    'btn.whatsapp': 'व्हॉट्सअॅप',
    'footer.tagline': 'BIS 916 हॉलमार्क भारतीय हेरिटेज दागिने',
    'status.inShowroom': 'शोरूममध्ये उपलब्ध',
    'status.madeToOrder': 'ऑर्डरनुसार उपलब्ध',
  },
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);
const STORAGE_KEY = 'maheshwari_lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
    return saved && (saved === 'en' || saved === 'hi' || saved === 'mr') ? saved : 'en';
  });

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = (key: string, fallback?: string) =>
    TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || fallback || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
