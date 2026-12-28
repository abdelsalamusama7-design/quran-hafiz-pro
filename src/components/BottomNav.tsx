import { useLanguage } from '@/contexts/LanguageContext';
import { Home, BookOpen, BarChart3, Download, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const BottomNav = () => {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: '/', icon: Home, label: t('home') },
    { path: '/quran', icon: BookOpen, label: t('quran') },
    { path: '/downloads', icon: Download, label: lang === 'ar' ? 'تنزيلاتي' : 'Downloads' },
    { path: '/progress', icon: BarChart3, label: t('progress') },
    { path: '/settings', icon: Settings, label: t('settings') },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 safe-area-bottom">
      <div className="max-w-lg mx-auto">
        <div className="mx-2 mb-2 bg-card border border-border/50 rounded-2xl shadow-lg [transform:translateZ(0)] [will-change:transform]">
          <div className="flex items-center justify-around min-h-16">
            {tabs.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 min-w-0 flex-1 min-h-12 px-1 py-2 rounded-xl transition-all ${
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className={`transition-all ${isActive ? 'scale-110' : ''}`}>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                  </div>
                  <span className="text-xs font-semibold leading-tight text-center">{label}</span>
                  {isActive && (
                    <div className="w-1 h-1 bg-primary rounded-full -mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="text-center py-1 px-4">
          <p className="text-xs text-muted-foreground leading-tight">
            {lang === 'ar' ? 'تصميم وتطوير المنصة' : 'Platform development'} <bdi dir="ltr" className="font-semibold text-primary">InstaTech Labs</bdi> © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
