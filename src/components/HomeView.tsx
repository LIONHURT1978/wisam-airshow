import { useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { ActiveRoute, Aircraft, HistoricalEvent, Language, Manufacturer } from '../types/museum';
import { getText } from '../data/translations';
import { MUSEUM_ASSETS } from '../data/assets';
import { AircraftSilhouette } from './AircraftSilhouette';

interface HomeViewProps {
  lang: Language;
  aircraftList: Aircraft[];
  manufacturers: Manufacturer[];
  timelineEvents: HistoricalEvent[];
  onNavigate: (route: ActiveRoute) => void;
  onSearchGlobal: (q: string) => void;
  onSelectAircraft: (id: string) => void;
  onFilterDomain: (domain: 'civil' | 'military' | 'experimental') => void;
  onOpenTaxonomy?: (tab: 'civil' | 'military' | 'arab') => void;
}

export function HomeView({
  lang,
  aircraftList,
  manufacturers,
  timelineEvents,
  onNavigate,
  onSearchGlobal,
  onSelectAircraft,
  onFilterDomain,
  onOpenTaxonomy,
}: HomeViewProps) {
  const t = getText(lang);
  const [query, setQuery] = useState('');
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const latestAircraft = [...aircraftList]
    .filter((a) => a.firstFlightYear >= 2020)
    .sort((a, b) => b.firstFlightYear - a.firstFlightYear)
    .slice(0, 4);

  const legendaryIds = ['wright-flyer', 'douglas-dc-3', 'concorde', 'boeing-747-400', 'sr-71-blackbird', 'an-225-mriya'];
  const legendary = legendaryIds
    .map((id) => aircraftList.find((a) => a.id === id))
    .filter((a): a is Aircraft => Boolean(a));

  const quickWings: { route: ActiveRoute; label: string; count: string }[] = [
    { route: 'museum-3d', label: t.wing3D, count: '4 3D' },
    { route: 'engines', label: t.wingEngines, count: '12' },
    { route: 'incidents', label: t.wingIncidents, count: '10' },
    { route: 'books', label: t.wingBooks, count: '10' },
    { route: 'future', label: t.wingFuture, count: '8' },
    { route: 'countries', label: t.wingCountries, count: '22' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchGlobal(query.trim());
  };

  return (
    <div className="space-y-20">
      {/* 1. Panoramic Museum Hero */}
      <section className="relative w-full min-h-[78vh] flex items-end overflow-hidden border-b border-slate-400/15">
        <img
          src={MUSEUM_ASSETS.heroPanorama}
          alt="WISAM Aviation Museum main exhibition pavilion"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-[#050914]/65 to-[#050914]/25" />

        <div className="relative z-10 max-w-[1400px] mx-auto w-full px-4 md:px-8 pt-28 pb-14 space-y-6">
          <p className="text-xs md:text-sm font-mono-tech text-slate-300 tracking-wide">
            {t.heroEyebrow}
          </p>
          <h1
            className={`max-w-3xl text-3xl sm:text-5xl lg:text-[3.75rem] font-semibold text-white leading-[1.12] ${
              lang === 'en' ? 'font-display-en' : 'font-display-ar'
            }`}
          >
            {t.heroTitle}
          </h1>
          <p className="max-w-2xl text-sm md:text-base text-slate-300 leading-relaxed">
            {t.heroDesc}
          </p>

          {/* 3. Global Instant Search Bar */}
          <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col sm:flex-row gap-2 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-11 ps-10 pe-4 bg-[#070d1d]/95 border border-slate-400/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-200"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-6 bg-slate-100 text-[#050914] text-sm font-semibold hover:bg-white museum-transition whitespace-nowrap cursor-pointer"
            >
              {t.searchBtn}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('encyclopedia')}
              className="px-5 py-2.5 text-sm font-medium border border-slate-300/40 text-white hover:bg-slate-800/70 museum-transition flex items-center gap-2 cursor-pointer"
            >
              <span>{t.heroPrimaryCta}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('museum-3d')}
              className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white underline underline-offset-4 museum-transition cursor-pointer"
            >
              {t.heroSecondaryCta}
            </button>
          </div>
        </div>
      </section>

      {/* Operational Wing Navigation Strip */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 -mt-14">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-400/15 border border-slate-400/15">
          {quickWings.map((w) => (
            <button
              key={w.route}
              type="button"
              onClick={() => onNavigate(w.route)}
              className="bg-[#091224] hover:bg-[#0e1b35] p-4 text-start museum-transition cursor-pointer flex flex-col justify-between gap-2"
            >
              <span className="text-[11px] font-mono-tech text-slate-400">{w.count}</span>
              <span className="text-sm font-medium text-slate-100">{w.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Mission Statement & 4. Civil / Military / Experimental Showcase */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-slate-400/15 pb-12">
          <div className="lg:col-span-5 space-y-2">
            <p className="text-xs font-mono-tech text-slate-400">WISAM AVIATION MUSEUM</p>
            <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
              {t.missionTitle}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.missionText}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-xs font-mono-tech text-slate-400 pt-1">
              <span>{aircraftList.length} {lang === 'ar' ? 'طائرة موثّقة' : 'Aircraft'}</span>
              <span aria-hidden="true">·</span>
              <span>{manufacturers.length} {lang === 'ar' ? 'شركة مصنّعة' : 'Manufacturers'}</span>
              <span aria-hidden="true">·</span>
              <span>1903 – 2026</span>
            </div>
          </div>
        </div>

        {/* Category Split Showcases */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              domain: 'civil' as const,
              img: MUSEUM_ASSETS.civilAirliner,
              title: lang === 'ar' ? 'موسوعة الطائرات المدنية' : 'Civil Aviation Catalog',
              desc: lang === 'ar'
                ? 'طائرات الركاب العريضة والضيقة البدن، الإقليمية، رجال الأعمال، الشحن، الإطفاء، والكهربائية.'
                : 'Wide-body, narrow-body, regional, business, cargo, firefighting, amphibious, and electric aircraft.',
            },
            {
              domain: 'military' as const,
              img: MUSEUM_ASSETS.militaryJet,
              title: lang === 'ar' ? 'موسوعة الطائرات العسكرية' : 'Military Aviation Heritage',
              desc: lang === 'ar'
                ? 'المقاتلات، القاذفات، النقل، الإنذار المبكر، المروحيات، المسيّرات، والشبحية بمعلومات تعليمية عامة.'
                : 'Historical and educational public overview of fighters, transports, AEW&C, rotorcraft, and UAVs.',
            },
            {
              domain: 'experimental' as const,
              img: MUSEUM_ASSETS.supersonicIcon,
              title: lang === 'ar' ? 'الأسرع من الصوت والتجريبية' : 'Supersonic & Experimental',
              desc: lang === 'ar'
                ? 'من طائرة الأخوين رايت وكسر حاجز الصوت وحتى NASA X-59 وBoom XB-1.'
                : 'From the 1903 Wright Flyer and Bell X-1 to quiet supersonic demonstrators.',
            },
          ].map((card) => (
            <button
              key={card.domain}
              type="button"
              onClick={() => onFilterDomain(card.domain)}
              className="group text-start border border-slate-400/15 bg-[#080f1f] hover:border-slate-300/35 museum-transition overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0a1224]">
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] museum-transition"
                />
              </div>
              <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
                <span className="pt-4 text-xs font-medium text-slate-200 flex items-center gap-1.5">
                  <span>{t.exploreWing}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Complete Types Directory Entry: 15 Civil, 15 Military/Warplane & Arab Aviation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
          {[
            {
              tab: 'civil' as const,
              count: '15',
              title: lang === 'ar' ? 'كافة أنواع الطائرات المدنية' : 'All Civil Aircraft Types',
              desc: lang === 'ar'
                ? 'ركاب، عريضة وضيقة البدن، إقليمية، أعمال، شراعية، رياضية، شحن، إطفاء، زراعية، برمائية، كهربائية وتجريبية.'
                : 'Passenger, wide/narrow-body, regional, business, gliders, sport, cargo, firefighting, agricultural, amphibious & electric.',
            },
            {
              tab: 'military' as const,
              count: '15',
              title: lang === 'ar' ? 'كافة أنواع الطائرات العسكرية والحربية' : 'All Military & Warplane Types',
              desc: lang === 'ar'
                ? 'مقاتلات، قاذفات، اعتراضية، استطلاع، نقل، تزود بالوقود، إنذار مبكر، حرب إلكترونية، تدريب، دورية بحرية، مروحيات وشبحية.'
                : 'Fighters, bombers, interceptors, recon, transport, tankers, AEW&C, EW, trainers, maritime patrol, rotorcraft & stealth.',
            },
            {
              tab: 'arab' as const,
              count: '6 + 10',
              title: lang === 'ar' ? 'الطيران العربي وأساطيل الشركات' : 'Arab Aviation & Airlines',
              desc: lang === 'ar'
                ? 'من عباس بن فرناس وحلوان HA-300 والجمهورية وكاليدوس B-250 إلى أشهر 10 شركات طيران عربية وأساطيلها.'
                : 'From Ibn Firnas, Helwan HA-300, Gomhouria & Calidus B-250 to 10 leading Arab airlines and fleets.',
            },
          ].map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => (onOpenTaxonomy ? onOpenTaxonomy(item.tab) : onNavigate('encyclopedia'))}
              className="bg-[#080f1f] hover:bg-[#0e1b35] p-5 text-start flex flex-col justify-between gap-3 museum-transition cursor-pointer"
            >
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono-tech text-slate-400 tabular-nums">
                  {item.count} {lang === 'ar' ? 'تصنيف / محطة' : 'Categories / Milestones'}
                </span>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
              <span className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <span>{lang === 'ar' ? 'استعراض القائمة الكاملة' : 'Browse Full List'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>

        {/* Flight Schools & Aviation Academies Banner */}
        <button
          type="button"
          onClick={() => onNavigate('flight-schools')}
          className="w-full bg-[#080f1f] hover:bg-[#0e1b35] border border-slate-400/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-start museum-transition cursor-pointer"
        >
          <div className="space-y-1">
            <div className="text-[11px] font-mono-tech text-slate-400 tabular-nums">
              15 {lang === 'ar' ? 'أكاديمية وجامعة طيران · روابط رسمية مباشرة' : 'Global & Arab Academies · Verified Official Links'}
            </div>
            <h3 className="text-base md:text-lg font-semibold text-white">
              {lang === 'ar'
                ? 'أشهر مدارس وأكاديميات تعلم الطيران في العالم والعالم العربي'
                : 'World’s Leading Flight Schools & Aviation Academies'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'ar'
                ? 'الإمارات، الاتحاد، الأمير سلطان، أكسفورد السعودية، قطر، مصر للطيران، الملكية الأردنية، Embry-Riddle، UND، CAE، FlightSafety، ENAC، لوفتهانزا، وKLM.'
                : 'Emirates EFTA, Etihad, PSAA, OxfordSaudia, QAA, EgyptAir, RJAA, Embry-Riddle, UND, CAE, FlightSafety, ENAC, Lufthansa EFA, Acron & KLM.'}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-100 border border-slate-400/30 px-4 py-2 whitespace-nowrap shrink-0 flex items-center gap-1.5 w-fit">
            <span>{lang === 'ar' ? 'استعراض المدارس والروابط' : 'Browse Academies'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* 5. Latest Aircraft & 9. Legendary Icons */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 space-y-8">
        <div className="flex items-end justify-between border-b border-slate-400/15 pb-4 gap-4">
          <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.latestServiceTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('encyclopedia')}
            className="text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
          >
            {t.viewAll}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-400/15 border border-slate-400/15">
          {latestAircraft.map((ac) => (
            <button
              key={ac.id}
              type="button"
              onClick={() => onSelectAircraft(ac.id)}
              className="bg-[#080f1f] hover:bg-[#0d1930] p-5 text-start flex flex-col justify-between gap-4 museum-transition cursor-pointer"
            >
              <div className="space-y-3">
                <div className="text-[11px] font-mono-tech text-slate-400">
                  {ac.accessionNumber} · {ac.firstFlightYear}
                </div>
                <div className="h-24 flex items-center justify-center blueprint-grid border border-slate-700/30 px-2">
                  <AircraftSilhouette type={ac.silhouetteType} view="side" className="w-full h-16" />
                </div>
                <h3 className="text-base font-semibold text-white">
                  {lang === 'ar' ? ac.nameAr : ac.nameEn}
                </h3>
                <p className="text-xs text-slate-400">
                  {ac.manufacturerName} · {lang === 'ar' ? ac.countryAr : ac.countryEn}
                </p>
              </div>
              <div className="text-xs font-mono-tech text-slate-300 pt-2 border-t border-slate-400/10">
                {ac.maxSpeedKmh.toLocaleString()} km/h · {ac.rangeKm.toLocaleString()} km
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 9. Legendary Historic Aircraft */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 space-y-8">
        <div className="flex items-end justify-between border-b border-slate-400/15 pb-4 gap-4">
          <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.legendaryTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
          >
            {t.navHistory}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {legendary.map((ac) => (
            <button
              key={ac.id}
              type="button"
              onClick={() => onSelectAircraft(ac.id)}
              className="group text-start border border-slate-400/15 bg-[#080f1f] hover:border-slate-300/35 museum-transition overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0a1224] relative">
                {ac.imageUrl ? (
                  <img
                    src={ac.imageUrl}
                    alt={ac.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] museum-transition"
                  />
                ) : (
                  <div className="w-full h-full blueprint-grid flex items-center justify-center p-6">
                    <AircraftSilhouette type={ac.silhouetteType} view="side" className="w-full h-24" />
                  </div>
                )}
              </div>
              <div className="p-5 space-y-2">
                <div className="text-xs font-mono-tech text-slate-400">
                  {ac.firstFlightYear} · {lang === 'ar' ? ac.countryAr : ac.countryEn}
                </div>
                <h3 className="text-lg font-semibold text-white">
                  {lang === 'ar' ? ac.nameAr : ac.nameEn}
                </h3>
                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                  {lang === 'ar' ? ac.summaryAr : ac.summaryEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 10. Engineering Blueprints & 7. Timeline Preview */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <button
          type="button"
          onClick={() => onNavigate('atlas')}
          className="lg:col-span-7 relative min-h-[360px] border border-slate-400/20 overflow-hidden group text-start flex items-end cursor-pointer"
        >
          <img
            src={MUSEUM_ASSETS.engineeringBlueprint}
            alt="Aviation engineering blueprint drafting plate"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] museum-transition"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-[#050914]/55 to-transparent" />
          <div className="relative z-10 p-8 space-y-2">
            <p className="text-xs font-mono-tech text-slate-300">PLT-01 – PLT-12</p>
            <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
              {t.blueprintPreviewTitle}
            </h2>
            <p className="text-sm text-slate-300 max-w-lg">
              {t.atlasDesc}
            </p>
          </div>
        </button>

        <div className="lg:col-span-5 border border-slate-400/15 bg-[#080f1f] p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-400/15 pb-3">
              <h2 className="text-lg font-semibold text-white">{t.timelinePreviewTitle}</h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                1900 – 2026
              </button>
            </div>
            <div className="space-y-4">
              {timelineEvents.filter((e) => [1903, 1947, 1969, 1987, 2005, 2025].includes(e.year)).map((ev) => (
                <div key={ev.id} className="flex items-start gap-4 border-b border-slate-400/10 pb-3 last:border-b-0">
                  <span className="font-mono-tech text-sm text-slate-200 w-12 shrink-0">{ev.year}</span>
                  <div>
                    <div className="text-sm font-medium text-white">{lang === 'ar' ? ev.titleAr : ev.titleEn}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{ev.sourceRef}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="w-full py-2.5 text-sm font-medium border border-slate-400/30 text-slate-100 hover:bg-slate-800 museum-transition cursor-pointer"
          >
            {t.viewAll}
          </button>
        </div>
      </section>

      {/* 6. Leading Global Manufacturers */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 space-y-6">
        <div className="flex items-end justify-between border-b border-slate-400/15 pb-4 gap-4">
          <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.famousMfgTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('manufacturers')}
            className="text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
          >
            {t.viewAll}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-400/15 border border-slate-400/15">
          {manufacturers.slice(0, 12).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onNavigate('manufacturers')}
              className="bg-[#080f1f] hover:bg-[#0d1930] p-4 text-start space-y-1 museum-transition cursor-pointer"
            >
              <div className="text-sm font-semibold text-white">{m.name}</div>
              <div className="text-xs text-slate-400">
                {lang === 'ar' ? m.countryAr : m.countryEn} · {m.foundedYear}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
