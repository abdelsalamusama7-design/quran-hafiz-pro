import { useLanguage } from '@/contexts/LanguageContext';

export default function AcademyBranding({ compact = false }: { compact?: boolean }) {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  return (
    <footer dir={ar ? 'rtl' : 'ltr'} aria-label={ar ? 'هوية الأكاديمية وحقوق تطوير المنصة' : 'Academy and development credits'}
      className="rounded-2xl border border-emerald-700/25 bg-white text-[#164632] px-4 py-4 text-center shadow-sm">
      <img
        src="/madina-academy.jpg"
        alt={ar ? 'شعار أكاديمية المدينة المنورة لتحفيظ القرآن الكريم للأطفال والنساء' : 'Al-Madina Al-Munawwara Quran Academy logo'}
        width={629} height={625}
        className={compact ? 'mx-auto h-24 w-24 object-contain' : 'mx-auto h-36 w-36 object-contain'}
      />
      <p className="font-semibold text-sm leading-relaxed">
        {ar ? 'أكاديمية المدينة المنورة لتحفيظ القرآن الكريم' : 'Al-Madina Al-Munawwara Quran Academy'}
      </p>
      <p className="mt-2 text-xs font-medium leading-relaxed">
        {ar ? 'جميع حقوق تصميم وتطوير المنصة محفوظة لشركة' : 'All platform design and development rights reserved by'}
        {' '}<bdi className="font-semibold" dir="ltr">InstaTech Labs</bdi> © {new Date().getFullYear()}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-emerald-800">
        {ar ? 'حقوق المواد والمصادر العلمية تبقى لأصحابها وفق تراخيصها.' : 'Third-party educational materials remain subject to their original licenses.'}
      </p>
    </footer>
  );
}
