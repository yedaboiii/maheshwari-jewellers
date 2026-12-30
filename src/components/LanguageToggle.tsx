import { useLanguage, LANG_LABELS, type Lang } from '../context/LanguageContext';

const LANGS: Lang[] = ['en', 'hi', 'mr'];

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-full border border-current/25 px-1 py-0.5 text-[11px] font-medium"
      role="group"
      aria-label="Language selector"
    >
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`px-2 py-0.5 rounded-full transition-colors ${
            lang === code
              ? 'bg-[#c9a25e] text-[#2b090e] font-semibold'
              : 'opacity-80 hover:opacity-100'
          }`}
        >
          {LANG_LABELS[code]}
        </button>
      ))}
    </div>
  );
}
