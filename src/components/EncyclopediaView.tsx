import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Box, ChevronDown, ChevronUp, ExternalLink, Scale, Search, X } from 'lucide-react';
import type { Aircraft, Language } from '../types/museum';
import { getText } from '../data/translations';
import {
  ALL_CIVIL_CATEGORIES,
  ALL_MILITARY_CATEGORIES,
  ARAB_AIRLINES_FLEETS,
  ARAB_AVIATION_MILESTONES,
  type TaxonomyCategory,
} from '../data/aircraftTaxonomies';
import { AircraftSilhouette } from './AircraftSilhouette';

interface CatalogProps {
  lang: Language;
  aircraftList: Aircraft[];
  initialSearch?: string;
  initialDomain?: 'all' | 'civil' | 'military' | 'experimental';
  initialTaxonomyTab?: 'civil' | 'military' | 'arab';
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onSelectAircraft: (id: string) => void;
}

export function EncyclopediaView({
  lang,
  aircraftList,
  initialSearch = '',
  initialDomain = 'all',
  initialTaxonomyTab,
  compareIds,
  onToggleCompare,
  onSelectAircraft,
}: CatalogProps) {
  const t = getText(lang);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const [search, setSearch] = useState(initialSearch);
  const [domain, setDomain] = useState<'all' | 'civil' | 'military' | 'experimental'>(initialDomain);
  const [category, setCategory] = useState('all');
  const [selectedTaxonomy, setSelectedTaxonomy] = useState<TaxonomyCategory | null>(null);
  const [taxonomyTab, setTaxonomyTab] = useState<'civil' | 'military' | 'arab'>(
    initialTaxonomyTab ?? (initialDomain === 'military' ? 'military' : 'civil')
  );
  const [showTaxonomy, setShowTaxonomy] = useState(true);
  const [manufacturer, setManufacturer] = useState('all');
  const [country, setCountry] = useState('all');
  const [engineType, setEngineType] = useState('all');
  const [sortBy, setSortBy] = useState<'yearDesc' | 'yearAsc' | 'speedDesc' | 'rangeDesc' | 'spanDesc'>('yearDesc');

  const categories = useMemo(
    () => Array.from(new Set(aircraftList.map((a) => a.category))).sort(),
    [aircraftList]
  );
  const manufacturers = useMemo(
    () => Array.from(new Set(aircraftList.map((a) => a.manufacturerName))).sort(),
    [aircraftList]
  );
  const countries = useMemo(
    () => Array.from(new Set(aircraftList.map((a) => (lang === 'ar' ? a.countryAr : a.countryEn)))).sort(),
    [aircraftList, lang]
  );
  const engines = useMemo(
    () => Array.from(new Set(aircraftList.map((a) => a.engineType))).sort(),
    [aircraftList]
  );

  const countForTaxonomy = (tax: TaxonomyCategory) =>
    aircraftList.filter((a) => tax.matchCategories.includes(a.category)).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return aircraftList
      .filter((a) => {
        if (domain !== 'all' && a.domain !== domain) return false;
        if (selectedTaxonomy) {
          if (!selectedTaxonomy.matchCategories.includes(a.category)) return false;
        } else if (category !== 'all' && a.category !== category) {
          return false;
        }
        if (manufacturer !== 'all' && a.manufacturerName !== manufacturer) return false;
        const cLabel = lang === 'ar' ? a.countryAr : a.countryEn;
        if (country !== 'all' && cLabel !== country) return false;
        if (engineType !== 'all' && a.engineType !== engineType) return false;
        if (q) {
          const hay = [
            a.nameEn,
            a.nameAr,
            a.manufacturerName,
            a.countryEn,
            a.countryAr,
            a.category,
            a.engineType,
            a.engineName,
            String(a.firstFlightYear),
            a.generation ?? '',
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'yearAsc') return a.firstFlightYear - b.firstFlightYear;
        if (sortBy === 'speedDesc') return b.maxSpeedKmh - a.maxSpeedKmh;
        if (sortBy === 'rangeDesc') return b.rangeKm - a.rangeKm;
        if (sortBy === 'spanDesc') return b.wingspanM - a.wingspanM;
        return b.firstFlightYear - a.firstFlightYear;
      });
  }, [aircraftList, search, domain, category, selectedTaxonomy, manufacturer, country, engineType, sortBy, lang]);

  const handleSelectTaxonomy = (tax: TaxonomyCategory) => {
    if (selectedTaxonomy?.id === tax.id) {
      setSelectedTaxonomy(null);
      return;
    }
    setDomain('all');
    setCategory('all');
    setSearch('');
    setSelectedTaxonomy(tax);
    const el = document.getElementById('catalog-results');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetAll = () => {
    setSearch('');
    setDomain('all');
    setCategory('all');
    setSelectedTaxonomy(null);
    setManufacturer('all');
    setCountry('all');
    setEngineType('all');
    setSortBy('yearDesc');
  };

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <p className="text-xs font-mono-tech text-slate-400">
          {aircraftList.length} {lang === 'ar' ? 'ملفاً موثّقاً · قابل للتوسع عبر قاعدة البيانات' : 'Documented entries · Cloud extensible'}
        </p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.encTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.encDesc}</p>
      </div>

      {/* Complete Aircraft Taxonomy Directory: 15 Civil, 15 Military/Warplanes & Arab Aviation */}
      <div className="border border-slate-400/15 bg-[#080f1f]">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-400/15">
          <div className="space-y-1">
            <h2 className="text-base md:text-lg font-semibold text-white">
              {lang === 'ar'
                ? 'دليل كافة أنواع الطائرات: المدنية والعسكرية والحربية والطيران العربي'
                : 'Complete Aircraft Directory: Civil, Military & Warplane Types, and Arab Aviation'}
            </h2>
            <p className="text-xs text-slate-400">
              {lang === 'ar'
                ? '15 تصنيفاً مدنياً · 15 تصنيفاً عسكرياً وحربياً · محطات وأساطيل الطيران العربي — انقر على أي فئة لتصفية الموسوعة مباشرة.'
                : '15 civil types · 15 military & warplane types · Arab aviation heritage & fleets — select any category to filter the catalog.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTaxonomy((prev) => !prev)}
            className="text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 border border-slate-400/20 px-3 py-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{showTaxonomy ? (lang === 'ar' ? 'إخفاء الدليل' : 'Hide Directory') : (lang === 'ar' ? 'عرض الدليل' : 'Show Directory')}</span>
            {showTaxonomy ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showTaxonomy && (
          <div className="p-5 space-y-5">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#050914] border border-slate-400/15 w-fit max-w-full overflow-x-auto">
              {(
                [
                  ['civil', lang === 'ar' ? 'أنواع الطائرات المدنية (15)' : 'Civil Types (15)'],
                  ['military', lang === 'ar' ? 'أنواع الطائرات العسكرية والحربية (15)' : 'Military & Warplanes (15)'],
                  ['arab', lang === 'ar' ? 'الطيران العربي والتراث والأساطيل (6)' : 'Arab Aviation & Fleets (6)'],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setTaxonomyTab(tabKey)}
                  className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
                    taxonomyTab === tabKey ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {taxonomyTab === 'civil' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-px bg-slate-400/15 border border-slate-400/15">
                {ALL_CIVIL_CATEGORIES.map((tax, idx) => {
                  const isActive = selectedTaxonomy?.id === tax.id;
                  const count = countForTaxonomy(tax);
                  return (
                    <button
                      key={tax.id}
                      type="button"
                      onClick={() => handleSelectTaxonomy(tax)}
                      className={`p-4 text-start flex flex-col justify-between gap-2 museum-transition cursor-pointer ${
                        isActive
                          ? 'bg-[#102040] text-white outline outline-1 -outline-offset-1 outline-slate-200'
                          : 'bg-[#050914] hover:bg-[#0c162c] text-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono-tech text-slate-400 tabular-nums">
                          <span>{String(idx + 1).padStart(2, '0')}</span>
                          <span>{count} {lang === 'ar' ? 'طائرة' : 'aircraft'}</span>
                        </div>
                        <div className="text-sm font-semibold text-white leading-snug">
                          {lang === 'ar' ? tax.titleAr : tax.titleEn}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {lang === 'ar' ? tax.descAr : tax.descEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {taxonomyTab === 'military' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-px bg-slate-400/15 border border-slate-400/15">
                  {ALL_MILITARY_CATEGORIES.map((tax, idx) => {
                    const isActive = selectedTaxonomy?.id === tax.id;
                    const count = countForTaxonomy(tax);
                    return (
                      <button
                        key={tax.id}
                        type="button"
                        onClick={() => handleSelectTaxonomy(tax)}
                        className={`p-4 text-start flex flex-col justify-between gap-2 museum-transition cursor-pointer ${
                          isActive
                            ? 'bg-[#102040] text-white outline outline-1 -outline-offset-1 outline-slate-200'
                            : 'bg-[#050914] hover:bg-[#0c162c] text-slate-200'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono-tech text-slate-400 tabular-nums">
                            <span>{String(idx + 1).padStart(2, '0')}</span>
                            <span>{count} {lang === 'ar' ? 'طائرة' : 'aircraft'}</span>
                          </div>
                          <div className="text-sm font-semibold text-white leading-snug">
                            {lang === 'ar' ? tax.titleAr : tax.titleEn}
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {lang === 'ar' ? tax.descAr : tax.descEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500">
                  {t.militaryNotice}
                </p>
              </div>
            )}

            {taxonomyTab === 'arab' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
                  {ARAB_AVIATION_MILESTONES.map((m) => (
                    <div
                      key={m.id}
                      className="bg-[#050914] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-400 tabular-nums">
                          <span>{m.year}</span>
                          <span>{lang === 'ar' ? m.countryAr : m.countryEn}</span>
                        </div>
                        <h3 className="text-base font-semibold text-white leading-snug">
                          {lang === 'ar' ? m.titleAr : m.titleEn}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {lang === 'ar' ? m.summaryAr : m.summaryEn}
                        </p>
                      </div>
                      {m.aircraftId && (
                        <button
                          type="button"
                          onClick={() => onSelectAircraft(m.aircraftId!)}
                          className="text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 pt-2 border-t border-slate-400/10 cursor-pointer w-fit"
                        >
                          <span>{lang === 'ar' ? 'فتح الملف الفني للطائرة' : 'Open Aircraft Dossier'}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Leading Arab Airlines & Fleets Section */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-400/15 pb-3">
                    <div>
                      <h3 className="text-base md:text-lg font-semibold text-white">
                        {lang === 'ar'
                          ? `أشهر شركات الطيران العربية وأساطيلها (${ARAB_AIRLINES_FLEETS.length})`
                          : `Leading Arab Airlines & Fleets (${ARAB_AIRLINES_FLEETS.length})`}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {lang === 'ar'
                          ? 'انقر على اسم أي طائرة في أسطول الشركة للبحث عنها مباشرة في الموسوعة.'
                          : 'Select any fleet aircraft model to search matching entries in the encyclopedia.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-px bg-slate-400/15 border border-slate-400/15">
                    {ARAB_AIRLINES_FLEETS.map((airline) => (
                      <div
                        key={airline.id}
                        className="bg-[#050914] p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-400 tabular-nums">
                            <span>{airline.foundedYear}</span>
                            <span>{lang === 'ar' ? airline.hubAr : airline.hubEn}</span>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-white">
                              {lang === 'ar' ? airline.nameAr : airline.nameEn}
                            </h4>
                            <p className="text-[11px] text-slate-400">
                              {lang === 'ar' ? airline.countryAr : airline.countryEn}
                            </p>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {lang === 'ar' ? airline.noteAr : airline.noteEn}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {airline.fleetHighlights.map((model) => (
                              <button
                                key={model}
                                type="button"
                                onClick={() => {
                                  const token = model.split(' ').slice(-1)[0];
                                  setDomain('all');
                                  setCategory('all');
                                  setSelectedTaxonomy(null);
                                  setSearch(token);
                                  const el = document.getElementById('catalog-results');
                                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className="text-[11px] font-mono-tech text-slate-300 hover:text-white border border-slate-400/20 px-2 py-0.5 cursor-pointer"
                              >
                                {model}
                              </button>
                            ))}
                          </div>
                        </div>

                        <a
                          href={airline.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 pt-2 border-t border-slate-400/10 w-fit"
                        >
                          <span>{lang === 'ar' ? 'الموقع الرسمي' : 'Official Site'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Filter Toolbar */}
      <div id="catalog-results" className="space-y-4 border border-slate-400/15 bg-[#080f1f] p-5 scroll-mt-24">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex items-center gap-1 p-1 bg-[#050914] border border-slate-400/15 overflow-x-auto">
            {(
              [
                ['all', t.filterAll],
                ['civil', t.filterCivil],
                ['military', t.filterMilitary],
                ['experimental', t.filterExperimental],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setDomain(val);
                  setSelectedTaxonomy(null);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
                  domain === val ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 ps-9 pe-3 bg-[#050914] border border-slate-400/25 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSelectedTaxonomy(null);
            }}
            className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.filterCategory}: {t.filterAll}</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.filterManufacturer}: {t.filterAll}</option>
            {manufacturers.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.filterCountry}: {t.filterAll}</option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={engineType}
            onChange={(e) => setEngineType(e.target.value)}
            className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.filterEngine}: {t.filterAll}</option>
            {engines.map((en) => <option key={en} value={en}>{en}</option>)}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-slate-200 focus:outline-none"
          >
            <option value="yearDesc">{t.sortYearDesc}</option>
            <option value="yearAsc">{t.sortYearAsc}</option>
            <option value="speedDesc">{t.sortSpeedDesc}</option>
            <option value="rangeDesc">{t.sortRangeDesc}</option>
            <option value="spanDesc">{t.sortSpanDesc}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-tech tabular-nums">{filtered.length} {t.resultsCount}</span>
            {selectedTaxonomy && (
              <button
                type="button"
                onClick={() => setSelectedTaxonomy(null)}
                className="flex items-center gap-1.5 border border-slate-300/35 bg-[#0e1b35] px-2.5 py-1 text-slate-100 hover:text-white cursor-pointer"
              >
                <span>{lang === 'ar' ? selectedTaxonomy.titleAr : selectedTaxonomy.titleEn}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="border border-slate-400/15 bg-[#080f1f] p-12 text-center text-sm text-slate-400">
          {t.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ac) => {
            const inCompare = compareIds.includes(ac.id);
            return (
              <article
                key={ac.id}
                className="border border-slate-400/15 bg-[#080f1f] hover:border-slate-300/35 museum-transition flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onSelectAircraft(ac.id)}
                  className="text-start flex-1 flex flex-col cursor-pointer"
                >
                  <div className="aspect-[16/9] w-full bg-[#071022] overflow-hidden border-b border-slate-400/10">
                    {ac.imageUrl ? (
                      <img
                        src={ac.imageUrl}
                        alt={ac.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full blueprint-grid flex items-center justify-center p-5">
                        <AircraftSilhouette type={ac.silhouetteType} view="side" className="w-full h-24" />
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5 flex-1">
                    <div className="text-[11px] font-mono-tech text-slate-400">
                      {ac.accessionNumber} · {ac.firstFlightYear} · {ac.category}
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      {lang === 'ar' ? ac.nameAr : ac.nameEn}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {ac.manufacturerName} · {lang === 'ar' ? ac.countryAr : ac.countryEn}
                    </p>
                    <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? ac.summaryAr : ac.summaryEn}
                    </p>
                  </div>
                </button>

                <div className="px-5 py-3 border-t border-slate-400/10 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tech text-slate-400 tabular-nums">
                    {ac.maxSpeedKmh.toLocaleString()} km/h · {ac.rangeKm.toLocaleString()} km
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(ac.id)}
                    className={`flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap ${
                      inCompare ? 'text-blue-400' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{inCompare ? t.inCompare : t.addToCompare}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface DetailProps {
  lang: Language;
  aircraft: Aircraft;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onBack: () => void;
  onOpen3D: (preset: 'airliner' | 'supersonic' | 'stealth' | 'biplane') => void;
}

export function AircraftDetailView({
  lang,
  aircraft,
  compareIds,
  onToggleCompare,
  onBack,
  onOpen3D,
}: DetailProps) {
  const t = getText(lang);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const inCompare = compareIds.includes(aircraft.id);

  const specRows: [string, string][] = [
    [lang === 'ar' ? 'الشركة المصنّعة' : 'Manufacturer', aircraft.manufacturerName],
    [lang === 'ar' ? 'بلد المنشأ' : 'Country of Origin', lang === 'ar' ? aircraft.countryAr : aircraft.countryEn],
    [lang === 'ar' ? 'الفئة' : 'Category', aircraft.category],
    [lang === 'ar' ? 'سنة أول رحلة' : 'First Flight', String(aircraft.firstFlightYear)],
    [lang === 'ar' ? 'بداية الإنتاج' : 'Production Start', aircraft.productionStartYear ? String(aircraft.productionStartYear) : '—'],
    [lang === 'ar' ? 'دخول الخدمة' : 'Entry into Service', aircraft.inServiceDate ?? '—'],
    [lang === 'ar' ? 'نهاية الإنتاج' : 'Production End', aircraft.productionEnd ?? (lang === 'ar' ? 'مستمر / قيد التطوير' : 'Active / In Development')],
    [lang === 'ar' ? 'العدد المنتج' : 'Number Built', aircraft.numberBuilt ?? '—'],
    [lang === 'ar' ? 'عدد الطاقم' : 'Crew', aircraft.crew],
    [lang === 'ar' ? 'سعة الركاب' : 'Passengers', aircraft.passengers ?? '—'],
    [lang === 'ar' ? 'الطول' : 'Length', `${aircraft.lengthM} m`],
    [lang === 'ar' ? 'الارتفاع' : 'Height', `${aircraft.heightM} m`],
    [lang === 'ar' ? 'باع الجناح' : 'Wingspan', `${aircraft.wingspanM} m`],
    [lang === 'ar' ? 'الوزن الفارغ' : 'Empty Weight', aircraft.emptyWeightKg ? `${aircraft.emptyWeightKg.toLocaleString()} kg` : '—'],
    [lang === 'ar' ? 'الوزن الأقصى للإقلاع' : 'Max Takeoff Weight', `${aircraft.maxTakeoffWeightKg.toLocaleString()} kg`],
    [lang === 'ar' ? 'نوع المحركات' : 'Engine Type', aircraft.engineType],
    [lang === 'ar' ? 'المحركات' : 'Powerplant', aircraft.engineName],
    [lang === 'ar' ? 'السرعة القصوى' : 'Maximum Speed', `${aircraft.maxSpeedKmh.toLocaleString()} km/h`],
    [lang === 'ar' ? 'سرعة الطيران المعتادة' : 'Cruise Speed', aircraft.cruiseSpeedKmh ? `${aircraft.cruiseSpeedKmh.toLocaleString()} km/h` : '—'],
    [lang === 'ar' ? 'المدى' : 'Range', `${aircraft.rangeKm.toLocaleString()} km`],
    [lang === 'ar' ? 'الارتفاع التشغيلي' : 'Service Ceiling', `${aircraft.serviceCeilingM.toLocaleString()} m`],
  ];

  return (
    <article className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-400/15 pb-5">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.backToCatalog}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {aircraft.model3dPreset && (
            <button
              type="button"
              onClick={() => onOpen3D(aircraft.model3dPreset!)}
              className="px-4 py-2 text-xs font-medium border border-slate-300/35 text-white hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              <span>{t.inspect3D}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleCompare(aircraft.id)}
            className={`px-4 py-2 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              inCompare
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-[#050914] hover:bg-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{inCompare ? t.inCompare : t.addToCompare}</span>
          </button>
        </div>
      </div>

      {/* Header & Hero visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-mono-tech text-slate-400">
              {t.accessionLabel}: {aircraft.accessionNumber} · {aircraft.firstFlightYear}
            </p>
            <h1 className={`text-3xl md:text-4xl font-semibold text-white leading-tight ${lang === 'en' ? 'font-display-en' : ''}`}>
              {lang === 'ar' ? aircraft.nameAr : aircraft.nameEn}
            </h1>
            <p className="text-sm text-slate-400">
              {aircraft.nameEn} · {aircraft.manufacturerName} · {lang === 'ar' ? aircraft.countryAr : aircraft.countryEn}
            </p>
            <p className="text-base text-slate-200 leading-relaxed pt-2">
              {lang === 'ar' ? aircraft.summaryAr : aircraft.summaryEn}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-px bg-slate-400/15 border border-slate-400/15">
            <div className="bg-[#080f1f] p-4">
              <div className="text-[11px] font-mono-tech text-slate-400">{lang === 'ar' ? 'السرعة القصوى' : 'MAX SPEED'}</div>
              <div className="text-xl font-mono-tech text-white mt-1 tabular-nums">{aircraft.maxSpeedKmh.toLocaleString()} km/h</div>
            </div>
            <div className="bg-[#080f1f] p-4">
              <div className="text-[11px] font-mono-tech text-slate-400">{lang === 'ar' ? 'المدى' : 'RANGE'}</div>
              <div className="text-xl font-mono-tech text-white mt-1 tabular-nums">{aircraft.rangeKm.toLocaleString()} km</div>
            </div>
            <div className="bg-[#080f1f] p-4">
              <div className="text-[11px] font-mono-tech text-slate-400">{lang === 'ar' ? 'باع الجناح' : 'WINGSPAN'}</div>
              <div className="text-xl font-mono-tech text-white mt-1 tabular-nums">{aircraft.wingspanM} m</div>
            </div>
            <div className="bg-[#080f1f] p-4">
              <div className="text-[11px] font-mono-tech text-slate-400">{lang === 'ar' ? 'الوزن الأقصى' : 'MAX TAKEOFF'}</div>
              <div className="text-xl font-mono-tech text-white mt-1 tabular-nums">{(aircraft.maxTakeoffWeightKg / 1000).toFixed(1)} t</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 border border-slate-400/15 bg-[#080f1f] overflow-hidden flex flex-col">
          {aircraft.imageUrl ? (
            <img
              src={aircraft.imageUrl}
              alt={aircraft.nameEn}
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[300px] object-cover"
            />
          ) : (
            <div className="flex-1 min-h-[300px] blueprint-grid flex flex-col items-center justify-center p-8 gap-3">
              <AircraftSilhouette type={aircraft.silhouetteType} view="side" className="w-full max-w-md h-40" />
              <p className="text-xs text-slate-400 text-center max-w-md">{t.imageMissingNotice}</p>
            </div>
          )}
          {aircraft.imageCredit && (
            <div className="px-4 py-2 text-xs text-slate-400 border-t border-slate-400/15 bg-[#050914]">
              {aircraft.imageCredit}
            </div>
          )}
        </div>
      </div>

      {/* Orthographic 3-view schematic */}
      <div className="space-y-2">
        <AircraftSilhouette type={aircraft.silhouetteType} view="three-view" />
        <p className="text-xs text-slate-500">{t.orthographicNote}</p>
      </div>

      {aircraft.domain === 'military' && (
        <div className="border border-slate-400/20 bg-[#080f1f] px-5 py-3 text-xs text-slate-300">
          {t.militaryNotice}
        </div>
      )}

      {/* Detailed specs & Historical essay */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-semibold text-white border-b border-slate-400/15 pb-3">
            {t.specsHeading}
          </h2>
          <dl className="divide-y divide-slate-400/10 border border-slate-400/15 bg-[#080f1f]">
            {specRows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-4 px-5 py-3 text-sm">
                <dt className="text-slate-400">{k}</dt>
                <dd className="text-slate-100 font-mono-tech tabular-nums text-end">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-white border-b border-slate-400/15 pb-3">
              {t.historyHeading}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'ar' ? aircraft.historyAr : aircraft.historyEn}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">{t.variantsHeading}</h3>
            <p className="text-sm text-slate-300">{aircraft.variants.join(' · ')}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">{t.operatorsHeading}</h3>
            <p className="text-sm text-slate-300">{aircraft.operators.join(' · ')}</p>
          </div>

          <div className="border-t border-slate-400/15 pt-4 space-y-2 text-xs text-slate-400">
            <div className="font-semibold text-slate-200">{t.sourceHeading}</div>
            <div className="flex items-center justify-between gap-3">
              <span>{aircraft.sourceRef}</span>
              <a
                href={aircraft.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 flex items-center gap-1 whitespace-nowrap"
              >
                <span>{lang === 'ar' ? 'مرجع رسمي' : 'Reference'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="font-mono-tech">{t.lastUpdated}: {aircraft.lastUpdated}</div>
          </div>
        </div>
      </div>
    </article>
  );
}
