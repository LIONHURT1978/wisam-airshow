import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type {
  ActiveRoute,
  Aircraft,
  BookEntry,
  CountryProfile,
  EngineeringDiagram,
  EngineEntry,
  FlightSchool,
  FutureConcept,
  IncidentEntry,
  Language,
  Manufacturer,
  MediaItem,
  ReferenceItem,
} from '../types/museum';
import { getText } from '../data/translations';
import { MUSEUM_ASSETS } from '../data/assets';
import { ENGINE_PHOTOS, FUTURE_PHOTOS, INCIDENT_PHOTOS } from '../data/verifiedPhotos';
import { EngineeringDiagramSvg } from './EngineeringDiagramSvg';
import { MuseumPhoto } from './MuseumPhoto';

export function AtlasHubView({
  lang,
  diagrams,
  onNavigate,
}: {
  lang: Language;
  diagrams: EngineeringDiagram[];
  onNavigate: (r: ActiveRoute) => void;
}) {
  const t = getText(lang);
  const subWings: { id: ActiveRoute; title: string; meta: string }[] = [
    { id: 'museum-3d', title: t.wing3D, meta: 'WebGL / 4 Models' },
    { id: 'engines', title: t.wingEngines, meta: '12 Powerplants' },
    { id: 'manufacturers', title: t.wingManufacturers, meta: '29 Companies' },
    { id: 'countries', title: t.wingCountries, meta: '22 Nations' },
    { id: 'flight-schools', title: lang === 'ar' ? 'مدارس تعلم الطيران' : 'Flight Schools', meta: '15 Academies' },
    { id: 'incidents', title: t.wingIncidents, meta: '10 Safety Studies' },
    { id: 'books', title: t.wingBooks, meta: '10 Open Sources' },
    { id: 'future', title: t.wingFuture, meta: '2026 – 2040' },
    { id: 'media', title: t.wingMedia, meta: 'Photo & Video' },
  ];

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-12">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <p className="text-xs font-mono-tech text-slate-400">PLT-01 – PLT-12 · {lang === 'ar' ? 'مرجع هندسي تعليمي' : 'Educational Aerospace Atlas'}</p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.atlasTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.atlasDesc}</p>
      </div>

      {/* Specialized Wings Directory */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
        {subWings.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => onNavigate(w.id)}
            className="bg-[#080f1f] hover:bg-[#0d1930] p-5 text-start space-y-1.5 museum-transition cursor-pointer"
          >
            <div className="text-[11px] font-mono-tech text-slate-400">{w.meta}</div>
            <div className="text-sm font-semibold text-white">{w.title}</div>
          </button>
        ))}
      </div>

      {/* Master Blueprint Showcase Plate */}
      <div className="border border-slate-400/20 bg-[#071329] overflow-hidden">
        <img
          src={MUSEUM_ASSETS.engineeringBlueprint}
          alt="Master orthographic drafting plate"
          referrerPolicy="no-referrer"
          className="w-full max-h-[460px] object-cover"
        />
        <div className="px-6 py-4 border-t border-slate-400/15 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-400">
          <span>
            {lang === 'ar'
              ? 'لوحة مرجعية رئيسية: إسقاط ثلاثي لطائرة نفاثة حديثة ومقطع محرك توربوفان عالي التجاوز'
              : 'Master Reference Plate: Swept-wing commercial jetliner three-view & high-bypass turbofan cutaway'}
          </span>
          <span className="font-mono-tech">WISAM MUSEUM DRAFTING ARCHIVE</span>
        </div>
      </div>

      {/* 12 Engineering Plates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {diagrams.map((d) => (
          <article key={d.id} className="border border-slate-400/15 bg-[#080f1f] flex flex-col overflow-hidden">
            <div className="blueprint-grid border-b border-slate-400/15 p-4">
              <EngineeringDiagramSvg type={d.diagramType} />
            </div>
            <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-[11px] font-mono-tech text-slate-400">
                  {d.plateCode} · {d.category}
                </div>
                <h2 className="text-base font-semibold text-white">
                  {lang === 'ar' ? d.titleAr : d.titleEn}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {lang === 'ar' ? d.descriptionAr : d.descriptionEn}
                </p>
              </div>
              <div className="pt-3 text-[11px] font-mono-tech text-slate-500 border-t border-slate-400/10">
                {d.sourceRef}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ManufacturersView({
  lang,
  manufacturers,
}: {
  lang: Language;
  manufacturers: Manufacturer[];
}) {
  const t = getText(lang);
  const [sector, setSector] = useState<'all' | 'civil' | 'military' | 'both'>('all');

  const list = manufacturers.filter((m) => sector === 'all' || m.sector === sector || (sector !== 'both' && m.sector === 'both'));

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-400/15 pb-5">
        <div className="space-y-2">
          <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.mfgTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.mfgDesc}</p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#080f1f] border border-slate-400/15">
          {([['all', t.filterAll], ['civil', t.filterCivil], ['military', t.filterMilitary]] as const).map(([v, lbl]) => (
            <button
              key={v}
              type="button"
              onClick={() => setSector(v)}
              className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                sector === v ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
        {list.map((m) => (
          <article key={m.id} className="bg-[#080f1f] p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="text-[11px] font-mono-tech text-slate-400">
                {m.foundedYear} · {lang === 'ar' ? m.countryAr : m.countryEn}
              </div>
              <h2 className="text-lg font-semibold text-white">
                {m.name} {lang === 'ar' && m.nameAr !== m.name ? `— ${m.nameAr}` : ''}
              </h2>
              <p className="text-xs text-slate-400">{m.headquarters}</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {lang === 'ar' ? m.descriptionAr : m.descriptionEn}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-400/10 space-y-1 text-xs text-slate-400">
              <div><span className="text-slate-300">{lang === 'ar' ? 'المؤسسون:' : 'Founders:'}</span> {m.founders}</div>
              <div><span className="text-slate-300">{lang === 'ar' ? 'أبرز الطائرات:' : 'Notable:'}</span> {m.notableAircraft.join(', ')}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CountriesAtlasView({
  lang,
  countries,
  manufacturers,
  aircraftList,
  onSelectAircraft,
}: {
  lang: Language;
  countries: CountryProfile[];
  manufacturers: Manufacturer[];
  aircraftList: Aircraft[];
  onSelectAircraft: (id: string) => void;
}) {
  const t = getText(lang);
  const [selectedCode, setSelectedCode] = useState(countries[0]?.code ?? 'US');

  const active = countries.find((c) => c.code === selectedCode) ?? countries[0];
  const localMfgs = manufacturers.filter((m) => m.countryCode === active.code);
  const localAircraft = aircraftList.filter((a) => a.countryCode === active.code);

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.countriesTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.countriesDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 divide-y divide-slate-400/10 border border-slate-400/15 bg-[#080f1f]">
          {countries.map((c) => {
            const count = aircraftList.filter((a) => a.countryCode === c.code).length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCode(c.code)}
                className={`w-full px-5 py-3.5 text-start flex items-center justify-between museum-transition cursor-pointer ${
                  selectedCode === c.code ? 'bg-[#112040] text-white' : 'text-slate-300 hover:bg-[#0c172c]'
                }`}
              >
                <span className="text-sm font-medium">
                  {lang === 'ar' ? c.nameAr : c.nameEn}
                </span>
                <span className="text-xs font-mono-tech text-slate-400">{c.code} · {count}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 border border-slate-400/15 bg-[#080f1f] p-7 space-y-8">
          <div className="space-y-2 border-b border-slate-400/15 pb-5">
            <div className="text-xs font-mono-tech text-slate-400">
              {active.code} · {lang === 'ar' ? active.regionAr : active.regionEn}
            </div>
            <h2 className="text-2xl font-semibold text-white">
              {lang === 'ar' ? active.nameAr : active.nameEn}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              {lang === 'ar' ? active.aviationHistoryAr : active.aviationHistoryEn}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">{t.nationalManufacturers}</h3>
            {localMfgs.length === 0 ? (
              <p className="text-sm text-slate-400">{lang === 'ar' ? 'لا توجد شركات مسجلة بشكل مستقل بعد.' : 'No standalone primary manufacturers indexed yet.'}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {localMfgs.map((m) => (
                  <div key={m.id} className="border border-slate-400/15 bg-[#050914] p-4 space-y-1">
                    <div className="text-sm font-semibold text-white">{m.name}</div>
                    <div className="text-xs text-slate-400">{m.headquarters} · {m.foundedYear}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">{t.designedAircraft}</h3>
            {localAircraft.length === 0 ? (
              <p className="text-sm text-slate-400">{lang === 'ar' ? 'لا توجد طائرات مسجلة تحت هذا الرمز بعد.' : 'No aircraft currently mapped directly to this country code.'}</p>
            ) : (
              <div className="divide-y divide-slate-400/10 border border-slate-400/15">
                {localAircraft.map((ac) => (
                  <button
                    key={ac.id}
                    type="button"
                    onClick={() => onSelectAircraft(ac.id)}
                    className="w-full px-4 py-3 text-start flex items-center justify-between hover:bg-[#0e1b35] cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-medium text-white">{lang === 'ar' ? ac.nameAr : ac.nameEn}</div>
                      <div className="text-xs text-slate-400">{ac.manufacturerName} · {ac.category}</div>
                    </div>
                    <span className="font-mono-tech text-xs text-slate-400">{ac.firstFlightYear}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EnginesView({ lang, engines }: { lang: Language; engines: EngineEntry[] }) {
  const t = getText(lang);
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.enginesTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.enginesDesc}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
        {engines.map((eng) => (
          <article key={eng.id} className="bg-[#080f1f] flex flex-col justify-between overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-400/10 bg-[#071022]">
              <MuseumPhoto src={ENGINE_PHOTOS[eng.id]} alt={eng.name} fallbackLabel={eng.name} />
            </div>
            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-[11px] font-mono-tech text-slate-400">
                  {eng.year} · {eng.type} · {eng.country}
                </div>
                <h2 className="text-lg font-semibold text-white">{eng.name}</h2>
                <div className="text-xs text-slate-300 font-mono-tech">
                  {eng.thrustOrPower} {eng.bypassRatio ? `· BPR ${eng.bypassRatio}` : ''}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'ar' ? eng.descriptionAr : eng.descriptionEn}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-400/10 text-xs text-slate-400 space-y-1">
                <div>{eng.manufacturer} · {eng.notableAircraft}</div>
                <div className="font-mono-tech text-slate-500">{eng.sourceRef}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function IncidentsView({ lang, incidents }: { lang: Language; incidents: IncidentEntry[] }) {
  const t = getText(lang);
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.incidentsTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.incidentsDesc}</p>
      </div>
      <div className="divide-y divide-slate-400/15 border border-slate-400/15 bg-[#080f1f]">
        {incidents.map((inc) => (
          <article key={inc.id} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-3 space-y-3">
              <div className="aspect-[16/10] w-full overflow-hidden border border-slate-400/15 bg-[#071022]">
                <MuseumPhoto src={INCIDENT_PHOTOS[inc.id]} alt={inc.aircraft} fallbackLabel={inc.aircraft} />
              </div>
              <div className="space-y-0.5">
                <div className="font-mono-tech text-base text-white tabular-nums">{inc.date}</div>
                <div className="text-xs text-slate-400">{inc.aircraft}</div>
                <div className="text-xs font-mono-tech text-slate-500">{inc.agency}</div>
              </div>
            </div>
            <div className="lg:col-span-9 space-y-3">
              <h2 className="text-lg font-semibold text-white">
                {lang === 'ar' ? inc.titleAr : inc.titleEn}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                <strong className="text-slate-100">{lang === 'ar' ? 'السبب الرئيسي: ' : 'Root Cause: '}</strong>
                {lang === 'ar' ? inc.causeAr : inc.causeEn}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                <strong className="text-slate-100">{lang === 'ar' ? 'الدرس الهندسي والسلامة: ' : 'Safety Lesson Learned: '}</strong>
                {lang === 'ar' ? inc.lessonAr : inc.lessonEn}
              </p>
              <a
                href={inc.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
              >
                <span>{lang === 'ar' ? 'بوابة التقرير الرسمي' : 'Official Safety Agency'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BooksView({ lang, books }: { lang: Language; books: BookEntry[] }) {
  const t = getText(lang);
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.booksTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.booksDesc}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-400/15 border border-slate-400/15">
        {books.map((b) => (
          <article key={b.id} className="bg-[#080f1f] p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="text-[11px] font-mono-tech text-slate-400">
                {b.year} · {b.category} · {b.license}
              </div>
              <h2 className="text-lg font-semibold text-white">
                {lang === 'ar' ? b.titleAr : b.titleEn}
              </h2>
              <div className="text-xs text-slate-400">{b.author}</div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {lang === 'ar' ? b.descriptionAr : b.descriptionEn}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-400/10">
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                <span>{lang === 'ar' ? 'الاطلاع على المصدر الرسمي' : 'Open Legal Repository'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FutureAviationView({ lang, concepts }: { lang: Language; concepts: FutureConcept[] }) {
  const t = getText(lang);
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.futureTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.futureDesc}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {concepts.map((c) => (
          <article key={c.id} className="border border-slate-400/15 bg-[#080f1f] overflow-hidden flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-400/15 bg-[#071022]">
              <MuseumPhoto src={FUTURE_PHOTOS[c.id]} alt={c.name} fallbackLabel={c.name} />
            </div>
            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono-tech text-slate-400">
                  {c.targetYear} · {c.propulsion} · {lang === 'ar' ? c.statusLabelAr : c.statusLabelEn}
                </div>
                <h2 className="text-xl font-semibold text-white">{c.name}</h2>
                <div className="text-xs text-slate-400">
                  {c.organization} · {c.country} · {c.speedDesc} {c.rangeKm ? `· ${c.rangeKm.toLocaleString()} km` : ''}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'ar' ? c.summaryAr : c.summaryEn}
                </p>
              </div>
              <div className="text-xs font-mono-tech text-slate-500 pt-3 border-t border-slate-400/10">
                {c.sourceRef}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function MediaLibraryView({ lang, items }: { lang: Language; items: MediaItem[] }) {
  const t = getText(lang);
  const [filter, setFilter] = useState<'all' | 'photo' | 'blueprint' | 'video'>('all');
  const shown = items.filter((i) => filter === 'all' || i.mediaType === filter);

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-400/15 pb-5">
        <div className="space-y-2">
          <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.mediaTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.mediaDesc}</p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#080f1f] border border-slate-400/15">
          {(['all', 'photo', 'blueprint', 'video'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setFilter(v)}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                filter === v ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
              }`}
            >
              {v === 'all' ? t.filterAll : v}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shown.map((item) => (
          <article key={item.id} className="border border-slate-400/15 bg-[#080f1f] overflow-hidden flex flex-col">
            {item.mediaType !== 'video' && item.url.startsWith('/src/') ? (
              <img
                src={item.url}
                alt={item.titleEn}
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="aspect-[16/10] blueprint-grid flex items-center justify-center p-6 text-center">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-slate-300/35 text-xs text-white hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <span>{lang === 'ar' ? 'فتح الأرشيف الخارجي' : 'Open Archival Link'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
            <div className="p-5 space-y-1.5 flex-1">
              <div className="text-[11px] font-mono-tech text-slate-400">
                {item.category} · {item.year}
              </div>
              <h2 className="text-base font-semibold text-white">
                {lang === 'ar' ? item.titleAr : item.titleEn}
              </h2>
              <div className="text-xs text-slate-400">{item.credit}</div>
              <div className="text-xs font-mono-tech text-slate-500">{item.license}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutView({ lang, references }: { lang: Language; references: ReferenceItem[] }) {
  const t = getText(lang);
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-12">
      <div className="max-w-3xl space-y-4 border-b border-slate-400/15 pb-8">
        <p className="text-xs font-mono-tech text-slate-400">WISAM AVIATION MUSEUM</p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.aboutTitle}
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          {t.missionText}
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          {lang === 'ar'
            ? 'لا تختلق الموسوعة مواصفات أو صوراً غير متوفرة؛ بل تعتمد على المصادر الرسمية والملكية العامة والمخططات التعليمية، مع توثيق المصدر وتاريخ آخر تحديث لكل سجل.'
            : 'This museum never fabricates specifications or imagery. Every technical sheet draws from published official sources, open museum collections, and educational diagrams with explicit citations.'}
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-white">
          {lang === 'ar' ? 'المصادر والمراجع العلمية المعتمدة' : 'Authoritative Scientific & Museum Sources'}
        </h2>
        <div className="divide-y divide-slate-400/15 border border-slate-400/15 bg-[#080f1f]">
          {references.map((r) => (
            <div key={r.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-base font-semibold text-white">{r.name}</div>
                <div className="text-xs text-slate-400">{r.organization} · {lang === 'ar' ? r.notesAr : r.notesEn}</div>
              </div>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>{lang === 'ar' ? 'زيارة المصدر' : 'Visit Source'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FlightSchoolsView({
  lang,
  schools,
}: {
  lang: Language;
  schools: FlightSchool[];
}) {
  const [region, setRegion] = useState<'all' | 'arab' | 'americas' | 'europe'>('all');
  const [query, setQuery] = useState('');

  const filtered = schools.filter((s) => {
    if (region !== 'all' && s.region !== region) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [
      s.nameAr,
      s.nameEn,
      s.countryAr,
      s.countryEn,
      s.cityAr,
      s.cityEn,
      ...s.programsAr,
      ...s.programsEn,
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const tabs: { id: 'all' | 'arab' | 'americas' | 'europe'; label: string; count: number }[] = [
    { id: 'all', label: lang === 'ar' ? 'جميع الأكاديميات' : 'All Academies', count: schools.length },
    { id: 'arab', label: lang === 'ar' ? 'العالم العربي' : 'Arab World', count: schools.filter((s) => s.region === 'arab').length },
    { id: 'americas', label: lang === 'ar' ? 'أمريكا الشمالية وكندا' : 'North America', count: schools.filter((s) => s.region === 'americas').length },
    { id: 'europe', label: lang === 'ar' ? 'أوروبا' : 'Europe', count: schools.filter((s) => s.region === 'europe').length },
  ];

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <p className="text-xs font-mono-tech text-slate-400">
          {schools.length} {lang === 'ar' ? 'أكاديمية ومدرسة طيران عالمية وعربية معتمدة' : 'Global & Arab Flight Training Academies'}
        </p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {lang === 'ar' ? 'أشهر مدارس وأكاديميات تعلم الطيران في العالم' : 'Leading Flight Schools & Aviation Academies'}
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {lang === 'ar'
            ? 'دليل تعريفي وروابط مباشرة للمواقع الرسمية لأبرز الجامعات والأكاديميات العربية والعالمية المتخصصة في تدريب الطيارين التجاريين والمدنيين وهندسة الطيران.'
            : 'Directory with direct links to official websites of renowned Arab and international flight training academies and aviation universities.'}
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between border border-slate-400/15 bg-[#080f1f] p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#050914] border border-slate-400/15">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegion(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
                region === tab.id ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث باسم الأكاديمية أو الدولة أو المدينة...' : 'Search academy, country, or city...'}
          className="h-9 px-3 bg-[#050914] border border-slate-400/20 text-xs text-white placeholder:text-slate-500 md:w-72 focus:outline-none focus:border-slate-200"
        />
      </div>

      {/* Schools Grid */}
      {filtered.length === 0 ? (
        <div className="border border-slate-400/15 bg-[#080f1f] p-10 text-center text-sm text-slate-400">
          {lang === 'ar' ? 'لا توجد أكاديميات مطابقة للبحث.' : 'No matching flight schools found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
          {filtered.map((s) => (
            <article
              key={s.id}
              className="bg-[#080f1f] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-400 tabular-nums">
                  <span>
                    {lang === 'ar' ? `${s.cityAr}، ${s.countryAr}` : `${s.cityEn}, ${s.countryEn}`}
                  </span>
                  {s.foundedYear && <span>{lang === 'ar' ? `تأسست ${s.foundedYear}` : `Est. ${s.foundedYear}`}</span>}
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-white leading-snug">
                    {lang === 'ar' ? s.nameAr : s.nameEn}
                  </h2>
                  {lang === 'ar' && (
                    <p className="text-xs text-slate-400">{s.nameEn}</p>
                  )}
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'ar' ? s.descAr : s.descEn}
                </p>

                <div className="pt-1 space-y-1.5">
                  <div className="text-[11px] font-mono-tech text-slate-500">
                    {lang === 'ar' ? 'أبرز البرامج التدريبية' : 'KEY PROGRAMS'}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {(lang === 'ar' ? s.programsAr : s.programsEn).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-400/10 flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono-tech text-slate-500 truncate" dir="ltr">
                  {s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </span>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 text-xs font-medium bg-slate-100 text-[#050914] hover:bg-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 museum-transition"
                >
                  <span>{lang === 'ar' ? 'الموقع الرسمي' : 'Visit Site'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 leading-relaxed">
        {lang === 'ar'
          ? 'ملاحظة: جميع الروابط تؤدي إلى المواقع الرسمية المعتمدة لكل أكاديمية. يُنصح دائماً بمراجعة شروط القبول والاعتمادات (مثل ICAO / EASA / FAA / GCAA / GACA) مباشرة من الموقع الرسمي للمؤسسة.'
          : 'Note: Links point directly to each institution’s official website. Always verify current admission requirements, tuition, and regulatory approvals (ICAO / EASA / FAA) directly with the academy.'}
      </p>
    </section>
  );
}
