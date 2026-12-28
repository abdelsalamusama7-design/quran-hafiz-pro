import { useLanguage } from '@/contexts/LanguageContext';
import { useMemorization } from '@/hooks/useMemorization';
import SurahCard from '@/components/SurahCard';
import AcademyBranding from '@/components/AcademyBranding';
import { surahs } from '@/data/surahs';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Mic, GraduationCap, HelpCircle, Trophy, BookCheck, Bot, BarChart3,
  Settings, Baby, Users, Home as HomeIcon, Sparkles, EyeOff, Zap, Hand, Save,
  Search, Headphones, ChevronLeft, ScrollText, Clock, Volume2, Bell, Flame, Target,
  Compass, Video, FileText,
} from 'lucide-react';

type Service = {
  icon: any;
  titleAr: string; titleEn: string;
  descAr: string; descEn: string;
  path: string;
  badgeAr?: string; badgeEn?: string;
  tone?: 'gold' | 'emerald';
};

const HomePage = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const { streak, totalMemorized } = useMemorization();

  // ----- Quick actions (horizontal scroller) -----
  const quickActions: { icon: any; ar: string; en: string; path: string }[] = [
    { icon: Headphones, ar: 'التسميع', en: 'Recite',          path: '/recitation?mode=live-listen' },
    { icon: Hand,       ar: 'الحفظ الصامت', en: 'Silent Memo', path: '/manual-memorization' },
    { icon: ScrollText, ar: 'مصحف + تفسير', en: 'Mushaf',     path: '/mushaf-tafsir' },
    { icon: Clock,      ar: 'المواقيت', en: 'Prayer Times',    path: '/prayer-times' },
    { icon: Volume2,    ar: 'الأذان',  en: 'Adhan',           path: '/adhan' },
    { icon: Compass,    ar: 'القبلة', en: 'Qibla',             path: '/settings' },
    { icon: Bot,        ar: 'الشيخ AI – مساعد الحفظ', en: 'AI Sheikh',       path: '/ai-tutor' },
  ];

  // ----- Grouped service directory -----
  const groups: { titleAr: string; titleEn: string; icon: string; items: Service[] }[] = [
    {
      titleAr: 'التسميع والمراجعة', titleEn: 'Recite & Review', icon: '🎙️',
      items: [
        { icon: Headphones, titleAr: 'تسميع مباشر', titleEn: 'Live Recitation',
          descAr: 'سمّع للشيخ AI للمساعدة في مراجعة النص المستخرج من الصوت.', descEn: 'Practice with AI Sheikh using speech-to-text comparison.',
          path: '/recitation?mode=live-listen', tone: 'gold',
          badgeAr: '⭐ موصى به', badgeEn: '⭐ Recommended' },
        { icon: Sparkles, titleAr: 'اقرأ وأنا أتابعك', titleEn: 'Auto-Detect',
          descAr: 'ابدأ بأي آية والتطبيق يتعرّف ويتابع.', descEn: 'Start anywhere — the app auto-detects & follows.',
          path: '/recitation?mode=auto-detect', tone: 'emerald' },
        { icon: Mic, titleAr: 'تصحيح التلاوة', titleEn: 'Correct Recitation',
          descAr: 'سجّل آية وراجع مطابقة النص؛ التجويد مع المعلم.', descEn: 'Record one verse and review its text; consult a teacher for Tajweed.',
          path: '/recitation?mode=correct', tone: 'gold' },
        { icon: Save, titleAr: 'سجّل وراجع نفسك', titleEn: 'Record & Self-Review',
          descAr: 'سجّل صوتك وراجع حفظك بنفسك.', descEn: 'Record yourself, self-review.',
          path: '/record-review', tone: 'emerald' },
      ],
    },
    {
      titleAr: 'الحفظ والدراسة', titleEn: 'Memorize & Study', icon: '📖',
      items: [
        { icon: Hand, titleAr: 'الحفظ اليدوي الصامت', titleEn: 'Silent Manual',
          descAr: 'اكشف الآيات بدون ميكروفون.', descEn: 'Reveal verses — no mic.',
          path: '/manual-memorization', tone: 'gold', badgeAr: '🔇 صامت', badgeEn: '🔇 Silent' },
        { icon: EyeOff, titleAr: 'حفظ بدون نظر', titleEn: 'Blind Memorization',
          descAr: 'اختبر حفظك دون عرض النص.', descEn: 'Test memory — text hidden.',
          path: '/recitation?mode=blind', tone: 'emerald' },
        { icon: Zap, titleAr: 'وضع التمرين', titleEn: 'Practice Mode',
          descAr: 'تكرار ومراجعة موجّهة للإتقان.', descEn: 'Guided repetition for mastery.',
          path: '/recitation?mode=practice', tone: 'emerald' },
        { icon: BookOpen, titleAr: 'القرآن الكريم', titleEn: 'The Quran',
          descAr: 'تصفّح المصحف الكامل.', descEn: 'Browse the full Mushaf.',
          path: '/quran', tone: 'gold' },
        { icon: ScrollText, titleAr: 'مصحف زاد المفسّر', titleEn: 'Quran + Tafsir',
          descAr: 'قراءة وتفسير ميسّر لكل آية.', descEn: 'Read with verse-by-verse tafsir.',
          path: '/mushaf-tafsir', tone: 'gold', badgeAr: '📖 جديد', badgeEn: '📖 New' },
        { icon: BookCheck, titleAr: 'الورد اليومي', titleEn: 'Daily Wird',
          descAr: 'حدّد وردك وتابع التزامك.', descEn: 'Set daily portion, track streak.',
          path: '/daily-wird', tone: 'emerald' },
        { icon: Clock, titleAr: 'مواقيت الصلاة', titleEn: 'Prayer Times',
          descAr: 'مواقيت دقيقة وعدّاد للصلاة القادمة.', descEn: 'Accurate times & countdown.',
          path: '/prayer-times', tone: 'emerald' },
        { icon: Volume2, titleAr: 'الأذان', titleEn: 'Adhan',
          descAr: 'استمع للأذان وفعّل التنبيه التلقائي.', descEn: 'Listen & auto-play at prayer time.',
          path: '/adhan', tone: 'gold' },
        { icon: GraduationCap, titleAr: 'أحكام التجويد', titleEn: 'Tajweed Rules',
          descAr: 'تعلّم التجويد بأمثلة قرآنية.', descEn: 'Learn tajweed with examples.',
          path: '/tajweed', tone: 'gold' },
        { icon: HelpCircle, titleAr: 'اختبار الحفظ', titleEn: 'Quiz',
          descAr: 'أسئلة سريعة لقياس الإتقان.', descEn: 'Quick mastery quizzes.',
          path: '/quiz', tone: 'emerald' },
        { icon: Bot, titleAr: 'الشيخ AI – مساعد الحفظ', titleEn: 'AI Sheikh',
          descAr: 'اسأل المعلّم الذكي بأي وقت.', descEn: 'Ask the smart tutor anytime.',
          path: '/ai-tutor', tone: 'gold' },
      ],
    },
    {
      titleAr: 'المجتمع والتقدم', titleEn: 'Community & Progress', icon: '🏆',
      items: [
        { icon: Users, titleAr: 'المجتمع', titleEn: 'Community',
          descAr: 'حلقات تحفيظ وتحديات وليدربورد.', descEn: 'Circles, challenges & leaderboard.',
          path: '/community', tone: 'gold', badgeAr: '🆕 جديد', badgeEn: '🆕 New' },
        { icon: HomeIcon, titleAr: 'العائلة', titleEn: 'Family',
          descAr: 'تابع تقدّم أطفالك وجلساتهم.', descEn: 'Track children progress & sessions.',
          path: '/family', tone: 'emerald' },
        { icon: BarChart3, titleAr: 'تقدمي', titleEn: 'My Progress',
          descAr: 'تقارير وإحصاءات تفصيلية.', descEn: 'Detailed reports & stats.',
          path: '/progress', tone: 'emerald' },
        { icon: Trophy, titleAr: 'إنجازاتي', titleEn: 'Badges',
          descAr: 'شارات على كل إنجاز.', descEn: 'Earn badges for milestones.',
          path: '/badges', tone: 'gold' },
        { icon: Baby, titleAr: 'وضع الأطفال', titleEn: 'Kids Mode',
          descAr: 'واجهة مرحة بألوان وأصوات.', descEn: 'Playful kids interface.',
          path: '/kids', tone: 'emerald' },
        { icon: Settings, titleAr: 'الإعدادات', titleEn: 'Settings',
          descAr: 'لغة، إشعارات، وحسابك.', descEn: 'Language, notifications & account.',
          path: '/settings', tone: 'emerald' },
      ],
    },
  ];

  const popularSurahs = surahs.filter(s => [1, 36, 55, 67, 112, 114].includes(s.id));

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="relative isolate min-h-screen bg-background text-foreground pb-32 overflow-x-hidden"
      style={{ fontFamily: 'Cairo, system-ui, sans-serif' }}
    >
      {/* Decorative gradient backdrop */}
      <div className="absolute inset-x-0 top-0 h-[360px] overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-24 -right-16 w-60 h-60 bg-accent/10 rounded-full blur-2xl" />
        <div className="absolute -top-16 -left-16 w-60 h-60 bg-secondary rounded-full blur-2xl" />
      </div>

      <div className="relative mx-auto max-w-md sm:max-w-2xl lg:max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* ============== HEADER ============== */}
        <header className="pt-5 pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary border border-primary/40 flex items-center justify-center">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary to-primary/50 shadow-inner" />
            </div>
            <div className="leading-tight">
              <p className="text-sm text-muted-foreground">
                {lang === 'ar' ? 'السلام عليكم' : 'As-salāmu ʿalaykum'}
              </p>
              <h1
                className="text-base font-bold text-foreground"
                style={{ fontFamily: 'Amiri, serif' }}
              >
                {lang === 'ar' ? 'في رحاب القرآن' : 'In the company of the Quran'}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/search')}
              aria-label={lang === 'ar' ? 'بحث' : 'Search'}
              className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center text-primary hover:bg-muted transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('/settings')}
              aria-label={lang === 'ar' ? 'إشعارات' : 'Notifications'}
              className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center text-primary hover:bg-muted transition-colors"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </header>

        <section className="mt-1 flex items-center gap-3 rounded-xl border border-border bg-card p-2">
          <img src="/madina-academy.jpg" width={629} height={625} className="w-20 h-20 shrink-0 rounded-lg bg-white object-contain" alt={lang === 'ar' ? 'شعار أكاديمية المدينة المنورة' : 'Al-Madina Academy logo'} />
          <div className="min-w-0"><p className="text-base font-bold text-foreground">{lang === 'ar' ? 'أكاديمية المدينة المنورة' : 'Al-Madina Al-Munawwara Academy'}</p><p className="text-sm leading-relaxed text-muted-foreground">{lang === 'ar' ? 'لتحفيظ القرآن الكريم للأطفال والنساء' : 'Quran memorization for children and women'}</p></div>
        </section>
        {/* Official, free library – discoverable from the first screen. */}
        <section className="mt-3 rounded-3xl border border-border bg-gradient-to-br from-card to-secondary p-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-lg text-foreground">{lang === 'ar' ? 'المكتبة الإسلامية المجانية' : 'Free Islamic library'}</h2>
            <span className="rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">{lang === 'ar' ? 'مجاني دائمًا' : 'Always free'}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{lang === 'ar' ? 'مواد دار الإسلام وموسوعتي القرآن والحديث متاحة للجميع دون اشتراك، مع المصدر الأصلي لكل مادة.' : 'Original content from IslamHouse, QuranEnc and HadeethEnc is free for everyone, without subscription.'}</p>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              {id:'quran',ar:'القرآن والتفسير',en:'Quran & tafsir',icon:BookOpen},
              {id:'hadith',ar:'الأحاديث وشروحها',en:'Hadith & explanations',icon:ScrollText},
              {id:'books',ar:'الكتب',en:'Books',icon:BookCheck},
              {id:'articles',ar:'المقالات',en:'Articles',icon:FileText},
              {id:'audios',ar:'الصوتيات',en:'Audio',icon:Headphones},
              {id:'videos',ar:'المرئيات',en:'Videos',icon:Video},
            ].map(({ id, ar, en, icon: Icon }) => (
              <button key={id} onClick={() => navigate('/islamic-library?section='+id)} className="flex items-center gap-2 rounded-xl border border-border bg-card min-h-14 p-3 text-start text-base font-semibold text-foreground hover:border-primary focus-visible:ring-2 focus-visible:ring-primary">
                <Icon size={18} className="shrink-0 text-primary"/>{lang === 'ar' ? ar : en}
              </button>
            ))}
          </div>
          <button onClick={() => navigate('/islamic-library')} className="mt-3 w-full rounded-xl bg-primary py-2.5 text-base font-bold text-primary-foreground">{lang === 'ar' ? 'استكشف كل أقسام المكتبة' : 'Explore all library sections'}</button>
        </section>

        {/* ============== HERO PROGRESS CARD ============== */}
        <section className="mt-3">
          <div className="relative rounded-3xl overflow-hidden border border-border bg-gradient-to-br from-card to-secondary p-5 sm:p-6 shadow-2xl shadow-black/5">
            <div className="absolute -left-12 -top-12 w-40 h-40 bg-accent/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-secondary rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-end justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <span className="inline-block px-2.5 py-1 bg-secondary text-primary text-xs font-bold rounded-md tracking-wider">
                  {lang === 'ar' ? '✦ ورد اليوم' : '✦ Today\'s wird'}
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-bold leading-tight"
                  style={{ fontFamily: 'Amiri, serif' }}
                >
                  {lang === 'ar' ? 'تابع رحلتك' : 'Continue your journey'}
                  <br />
                  <span className="text-primary text-lg sm:text-xl">
                    {totalMemorized > 0
                      ? (lang === 'ar' ? `${totalMemorized} آية محفوظة` : `${totalMemorized} verses memorized`)
                      : (lang === 'ar' ? 'ابدأ أول آية الآن' : 'Start your first verse')}
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  {lang === 'ar'
                    ? `سلسلة متتابعة: ${streak} يوم`
                    : `Current streak: ${streak} days`}
                </p>
              </div>

              {/* Progress ring */}
              <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="5" fill="transparent" className="text-border" />
                  <circle
                    cx="40" cy="40" r="34"
                    stroke="currentColor" strokeWidth="5" fill="transparent"
                    strokeDasharray={2 * Math.PI * 34}
                    strokeDashoffset={(1 - Math.min(streak, 30) / 30) * 2 * Math.PI * 34}
                    strokeLinecap="round"
                    className="text-primary drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Flame className="w-4 h-4 text-primary" />
                  <span className="text-base font-bold text-foreground tabular-nums">{streak}</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => navigate('/manual-memorization')}
                className="py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base transition-colors shadow-lg shadow-black/5"
                style={{ fontFamily: 'Amiri, serif' }}
              >
                {lang === 'ar' ? 'الحفظ الصامت' : 'Silent Memo'}
              </button>
              <button
                onClick={() => navigate('/recitation?mode=live-listen')}
                className="py-3 rounded-xl bg-secondary hover:bg-muted text-foreground font-bold text-base border border-primary/40 transition-colors"
                style={{ fontFamily: 'Amiri, serif' }}
              >
                {lang === 'ar' ? 'ابدأ التسميع' : 'Start Reciting'}
              </button>
            </div>
          </div>
        </section>

        {/* ============== MINI STATS ============== */}
        <section className="mt-5 grid grid-cols-3 gap-2.5">
          {[
            { icon: Flame,  label: lang === 'ar' ? 'سلسلة' : 'Streak',   value: streak },
            { icon: Target, label: lang === 'ar' ? 'هدف اليوم' : 'Today', value: 5 },
            { icon: BookCheck, label: lang === 'ar' ? 'محفوظ' : 'Saved',  value: totalMemorized },
          ].map((s, i) => {
            const I = s.icon;
            return (
              <div key={i} className="rounded-2xl bg-card border border-border px-3 py-3 text-center">
                <I className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-lg font-bold text-foreground tabular-nums">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            );
          })}
        </section>

        {/* ============== QUICK ACTIONS (horizontal scroll) ============== */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3
              className="text-base font-bold text-foreground flex items-center gap-2"
              style={{ fontFamily: 'Amiri, serif' }}
            >
              <span className="text-primary">✦</span>
              {lang === 'ar' ? 'وصول سريع' : 'Quick access'}
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((q, i) => {
              const I = q.icon;
              return (
                <button
                  key={i}
                  onClick={() => navigate(q.path)}
                  className="flex items-center gap-2 p-2 min-h-14 rounded-xl border border-border bg-card text-start active:scale-[0.98] transition-transform"
                >
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-muted border border-border hover:border-primary/50 flex items-center justify-center text-primary shadow-lg shadow-black/5">
                    <I className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-foreground text-start leading-tight">
                    {lang === 'ar' ? q.ar : q.en}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ============== GROUPED SERVICES ============== */}
        {groups.map((group) => (
          <section key={group.titleAr} className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3
                className="text-lg font-bold text-foreground flex items-center gap-2"
                style={{ fontFamily: 'Amiri, serif' }}
              >
                <span className="text-primary">✦</span>
                <span>{group.icon}</span>
                {lang === 'ar' ? group.titleAr : group.titleEn}
              </h3>
              <span className="text-xs text-muted-foreground tabular-nums">
                {group.items.length} {lang === 'ar' ? 'خدمة' : 'services'}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {group.items.map((s) => {
                const I = s.icon;
                const accent =
                  s.tone === 'gold'
                    ? { iconBg: 'bg-accent/10', iconText: 'text-primary' }
                    : { iconBg: 'bg-secondary', iconText: 'text-primary' };
                return (
                  <button
                    key={s.path + s.titleAr}
                    onClick={() => navigate(s.path)}
                    title={lang === 'ar' ? s.descAr : s.descEn}
                    aria-label={lang === 'ar' ? `${s.titleAr} — ${s.descAr}` : `${s.titleEn} — ${s.descEn}`}
                    className="group relative text-start rounded-3xl p-4 bg-card border border-border hover:border-primary/50 hover:bg-secondary active:scale-[0.98] transition-all duration-200 flex flex-col gap-3 min-h-[156px]"
                  >
                    {s.badgeAr && (
                      <span className="self-start px-2 py-0.5 rounded-full bg-muted text-primary text-xs font-bold border border-primary/40">
                        {lang === 'ar' ? s.badgeAr : s.badgeEn}
                      </span>
                    )}
                    <div className={`w-10 h-10 rounded-xl ${accent.iconBg} flex items-center justify-center ${accent.iconText} group-hover:scale-110 transition-transform`}>
                      <I className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4
                        className="font-bold text-base text-foreground leading-tight mb-1"
                        style={{ fontFamily: 'Amiri, serif' }}
                      >
                        {lang === 'ar' ? s.titleAr : s.titleEn}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-snug ">
                        {lang === 'ar' ? s.descAr : s.descEn}
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-primary group-hover:text-primary transition-colors">
                      <span>{lang === 'ar' ? 'افتح' : 'Open'}</span>
                      <ChevronLeft className="w-3 h-3 ms-0.5 rtl:rotate-180 group-hover:-translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        {/* ============== POPULAR SURAHS ============== */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3
              className="text-lg font-bold text-foreground flex items-center gap-2"
              style={{ fontFamily: 'Amiri, serif' }}
            >
              <span className="text-primary">✦</span>
              {lang === 'ar' ? 'سور مشهورة' : 'Popular Surahs'}
            </h3>
            <button
              onClick={() => navigate('/quran')}
              className="text-sm font-bold text-primary hover:text-primary"
            >
              {lang === 'ar' ? 'عرض الكل ←' : 'View all →'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popularSurahs.map((s) => (
              <SurahCard key={s.id} surah={s} />
            ))}
          </div>
        </section>
        <div className="mt-8"><AcademyBranding /></div>
      </div>
    </div>
  );
};

export default HomePage;
