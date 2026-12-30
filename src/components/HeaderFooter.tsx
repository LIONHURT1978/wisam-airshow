import { Moon, Sun } from 'lucide-react';
import type { ActiveRoute, Language } from '../types/museum';
import { getText } from '../data/translations';

interface HeaderProps {
  lang: Language;
  theme: 'light' | 'dark';
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export function MuseumHeader({
  lang,
  theme,
  route,
  onNavigate,
  onToggleLang,
  onToggleTheme,
}: HeaderProps) {
  const t = getText(lang);

  const navItems: { id: ActiveRoute; label: string }[] = [
    { id: 'encyclopedia', label: t.navEncyclopedia },
    { id: 'history', label: t.navHistory },
    { id: 'atlas', label: t.navAtlas },
    { id: 'compare', label: t.navCompare },
    { id: 'admin', label: t.navAdmin },
  ];

  const isNavActive = (id: ActiveRoute) => {
    if (id === 'encyclopedia' && route === 'aircraft-detail') return true;
    if (id === 'atlas' && ['atlas', 'engines', 'manufacturers', 'countries', 'flight-schools', 'museum-3d', 'books', 'future', 'incidents', 'media'].includes(route)) {
      return true;
    }
    return route === id;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/15 bg-[#050914]/95">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`text-base md:text-lg font-semibold tracking-tight text-slate-100 hover:text-white whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
            lang === 'en' ? 'font-display-en tracking-wide text-xl' : 'font-display-ar'
          }`}
        >
          {t.brand}
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[1.5px] bg-slate-200" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme & Language switchers */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="h-9 px-3 text-xs font-medium border border-slate-400/30 text-slate-100 hover:bg-slate-100 hover:text-[#050914] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 museum-transition cursor-pointer"
            aria-label={lang === 'ar' ? 'تبديل الوضع اللوني' : 'Toggle theme'}
            title={theme === 'light' ? (lang === 'ar' ? 'التبديل للوضع الداكن' : 'Switch to dark navy mode') : (lang === 'ar' ? 'التبديل للوضع الفاتح' : 'Switch to light gallery mode')}
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {theme === 'light' ? (lang === 'ar' ? 'داكن' : 'Dark') : (lang === 'ar' ? 'فاتح' : 'Light')}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="h-9 px-3.5 text-xs font-medium border border-slate-400/30 text-slate-100 hover:bg-slate-100 hover:text-[#050914] whitespace-nowrap shrink-0 museum-transition cursor-pointer"
            aria-label="Toggle language"
          >
            {t.switchLang}
          </button>
        </div>
      </div>

      {/* Mobile concise nav rail */}
      <nav className="md:hidden flex items-center gap-4 overflow-x-auto px-4 pb-2.5 text-xs font-medium border-t border-slate-400/10 pt-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              isNavActive(item.id) ? 'text-white underline underline-offset-4' : 'text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

export function MuseumFooter({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (route: ActiveRoute) => void;
}) {
  const t = getText(lang);

  const linkGroups: { title: string; links: { id: ActiveRoute; label: string }[] }[] = [
    {
      title: lang === 'ar' ? 'الموسوعة والأرشيف' : 'Encyclopedia & Archive',
      links: [
        { id: 'encyclopedia', label: t.navEncyclopedia },
        { id: 'history', label: t.navHistory },
        { id: 'manufacturers', label: t.wingManufacturers },
        { id: 'countries', label: t.wingCountries },
        { id: 'media', label: t.wingMedia },
      ],
    },
    {
      title: lang === 'ar' ? 'الأجنحة التخصصية' : 'Specialized Wings',
      links: [
        { id: 'museum-3d', label: t.wing3D },
        { id: 'engines', label: t.wingEngines },
        { id: 'incidents', label: t.wingIncidents },
        { id: 'books', label: t.wingBooks },
        { id: 'flight-schools', label: lang === 'ar' ? 'مدارس تعلم الطيران' : 'Flight Schools' },
        { id: 'future', label: t.wingFuture },
      ],
    },
    {
      title: lang === 'ar' ? 'الأدوات والمؤسسة' : 'Tools & Institution',
      links: [
        { id: 'atlas', label: t.navAtlas },
        { id: 'compare', label: t.navCompare },
        { id: 'admin', label: t.navAdmin },
        { id: 'about', label: t.wingAbout },
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-400/15 bg-[#040711] mt-20">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-base font-semibold tracking-wide text-slate-100">
              WISAM AVIATION MUSEUM
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {t.brandFull} — {lang === 'ar'
                ? 'مرجع معرفي وتاريخي وهندسي مستقل لتوثيق مسيرة الطيران منذ عام 1903 وحتى 2026.'
                : 'An independent educational archive documenting civil and military aviation from 1903 to 2026.'}
            </p>
          </div>
          {linkGroups.map((group) => (
            <div key={group.title} className="md:col-span-2 lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-slate-300 tracking-wide">
                {group.title}
              </h3>
              <ul className="space-y-2 text-sm text-slate-400">
                {group.links.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="hover:text-white museum-transition cursor-pointer whitespace-nowrap"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-slate-400/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>{t.footerRights}</p>
          <p>NASA · Smithsonian · FAA · EASA · ICAO</p>
        </div>
      </div>
    </footer>
  );
}
