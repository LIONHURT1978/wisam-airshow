import { useState } from 'react';
import type { HistoricalEra, HistoricalEvent, Language } from '../types/museum';
import { getText } from '../data/translations';
import { ERA_PHOTOS } from '../data/verifiedPhotos';
import { MuseumPhoto } from './MuseumPhoto';

interface HistoryProps {
  lang: Language;
  eras: HistoricalEra[];
  events: HistoricalEvent[];
}

export function HistoryTimelineView({ lang, eras, events }: HistoryProps) {
  const t = getText(lang);
  const [selectedEra, setSelectedEra] = useState<string>('all');

  const filteredEvents = events
    .filter((ev) => selectedEra === 'all' || ev.eraId === selectedEra)
    .sort((a, b) => a.year - b.year);

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-14">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <p className="text-xs font-mono-tech text-slate-400">13 {lang === 'ar' ? 'حقبة تاريخية' : 'Historical Eras'} · 1900 – 2026</p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.historyTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.historyDesc}</p>
      </div>

      {/* 13 Curated Historical Eras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-400/15 border border-slate-400/15">
        {eras.map((era) => {
          const photo = ERA_PHOTOS[era.id] || era.imageUrl;
          return (
          <article key={era.id} className="bg-[#080f1f] flex flex-col justify-between overflow-hidden">
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-400/10 bg-[#071022]">
              <MuseumPhoto
                src={photo}
                alt={era.titleEn}
                fallbackLabel={era.period}
              />
            </div>
            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-mono-tech text-slate-400">
                  {era.order}. {era.period}
                </div>
                <h2 className="text-lg font-semibold text-white leading-snug">
                  {lang === 'ar' ? era.titleAr : era.titleEn}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'ar' ? era.summaryAr : era.summaryEn}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-400/10 space-y-1 text-xs text-slate-400">
                <div><span className="text-slate-300">{lang === 'ar' ? 'الرواد:' : 'Pioneers:'}</span> {era.pioneers}</div>
                <div>{lang === 'ar' ? era.engineeringFocusAr : era.engineeringFocusEn}</div>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      {/* Interactive Year-by-Year Timeline */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-400/15 pb-4">
          <h2 className={`text-2xl md:text-3xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.timelineHeading}
          </h2>
          <select
            value={selectedEra}
            onChange={(e) => setSelectedEra(e.target.value)}
            className="h-9 px-3 bg-[#080f1f] border border-slate-400/25 text-xs text-slate-200 focus:outline-none max-w-xs"
          >
            <option value="all">{t.allEras}</option>
            {eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.period} — {lang === 'ar' ? e.titleAr : e.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-400/15 border border-slate-400/15 bg-[#080f1f]">
          {filteredEvents.map((ev) => (
            <div key={ev.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5 md:p-6">
              <div className="md:col-span-2 font-mono-tech text-2xl text-white tabular-nums">
                {ev.year}
              </div>
              <div className="md:col-span-7 space-y-1.5">
                <h3 className="text-base font-semibold text-white">
                  {lang === 'ar' ? ev.titleAr : ev.titleEn}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'ar' ? ev.descriptionAr : ev.descriptionEn}
                </p>
              </div>
              <div className="md:col-span-3 text-xs text-slate-400 space-y-1 md:text-end">
                <div>{ev.pioneers}</div>
                <div>{lang === 'ar' ? ev.countryAr : ev.countryEn}</div>
                <div className="font-mono-tech text-slate-500">{ev.sourceRef}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
