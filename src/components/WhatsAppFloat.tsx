import { Phone } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const CONTACT_PHONE = '+201032320096';

const WhatsAppFloat = () => {
  const { lang } = useLanguage();

  const href = `tel:${CONTACT_PHONE}`;

  return (
    <a
      href={href}
      aria-label={lang === 'ar' ? 'اتصل بالأكاديمية' : 'Call the academy'}
      className="fixed bottom-24 end-4 z-40 group"
    >
      <span className="absolute inset-0 rounded-full bg-[hsl(142_70%_45%)] opacity-60 group-hover:opacity-80 animate-ping" />
      <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[hsl(142_70%_45%)] to-[hsl(142_75%_35%)] text-white shadow-lg shadow-[hsl(142_70%_45%/0.4)] hover:scale-110 active:scale-95 transition-transform duration-200 border-2 border-white/20">
        <Phone className="w-7 h-7" />
      </span>
    </a>
  );
};

export default WhatsAppFloat;
