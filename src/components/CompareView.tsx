import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { X } from 'lucide-react';
import type { Aircraft, Language } from '../types/museum';
import { getText } from '../data/translations';
import { AircraftSilhouette } from './AircraftSilhouette';

interface CompareProps {
  lang: Language;
  aircraftList: Aircraft[];
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onClear: () => void;
}

export function CompareView({
  lang,
  aircraftList,
  compareIds,
  onToggleCompare,
  onClear,
}: CompareProps) {
  const t = getText(lang);
  const [pickId, setPickId] = useState('');

  const selected = compareIds
    .map((id) => aircraftList.find((a) => a.id === id))
    .filter((a): a is Aircraft => Boolean(a));

  const chartData = selected.map((a) => ({
    name: a.nameEn.length > 16 ? a.nameEn.slice(0, 16) + '…' : a.nameEn,
    speed: a.maxSpeedKmh,
    range: a.rangeKm,
    wingspan: a.wingspanM,
    mtowTon: Math.round(a.maxTakeoffWeightKg / 1000),
  }));

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-400/15 pb-5">
        <div className="space-y-2">
          <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.compareTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.compareDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={pickId}
            onChange={(e) => {
              const id = e.target.value;
              setPickId('');
              if (id && !compareIds.includes(id) && compareIds.length < 4) {
                onToggleCompare(id);
              }
            }}
            className="h-10 px-3 bg-[#080f1f] border border-slate-400/25 text-xs text-slate-200 focus:outline-none min-w-[240px]"
          >
            <option value="">{t.selectAircraftToAdd} ({selected.length}/4)</option>
            {aircraftList
              .filter((a) => !compareIds.includes(a.id))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {lang === 'ar' ? `${a.nameAr} (${a.firstFlightYear})` : `${a.nameEn} (${a.firstFlightYear})`}
                </option>
              ))}
          </select>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="h-10 px-4 text-xs font-medium border border-slate-400/25 text-slate-300 hover:text-white cursor-pointer"
            >
              {t.clearCompare}
            </button>
          )}
        </div>
      </div>

      {/* Selected cards */}
      {selected.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-400/15 border border-slate-400/15">
          {selected.map((ac) => (
            <div key={ac.id} className="bg-[#080f1f] p-5 space-y-3 relative">
              <button
                type="button"
                onClick={() => onToggleCompare(ac.id)}
                className="absolute top-3 end-3 p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Remove"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="h-24 blueprint-grid border border-slate-700/30 flex items-center justify-center p-2">
                <AircraftSilhouette type={ac.silhouetteType} view="side" className="w-full h-16" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-mono-tech text-slate-400">{ac.firstFlightYear}</div>
                <div className="text-base font-semibold text-white">
                  {lang === 'ar' ? ac.nameAr : ac.nameEn}
                </div>
                <div className="text-xs text-slate-400">{ac.manufacturerName}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected.length < 2 ? (
        <div className="border border-slate-400/15 bg-[#080f1f] p-12 text-center text-sm text-slate-400">
          {t.compareEmpty}
        </div>
      ) : (
        <>
          {/* Comparison Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-slate-400/15 bg-[#080f1f] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">
                {lang === 'ar' ? 'السرعة القصوى (كم/س)' : 'Maximum Speed (km/h)'}
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#050914', borderColor: '#334155', color: '#F1F5F9' }} />
                    <Bar dataKey="speed" fill="#60A5FA" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="border border-slate-400/15 bg-[#080f1f] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">
                {lang === 'ar' ? 'المدى الأقصى (كم)' : 'Maximum Range (km)'}
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#050914', borderColor: '#334155', color: '#F1F5F9' }} />
                    <Bar dataKey="range" fill="#CBD5E1" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Side-by-side table */}
          <div className="overflow-x-auto border border-slate-400/15 bg-[#080f1f]">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-400/15 bg-[#050914]">
                <tr>
                  <th className="p-4 text-start text-xs font-medium text-slate-400">
                    {lang === 'ar' ? 'المواصفة' : 'Specification'}
                  </th>
                  {selected.map((ac) => (
                    <th key={ac.id} className="p-4 text-start text-xs font-semibold text-white whitespace-nowrap">
                      {lang === 'ar' ? ac.nameAr : ac.nameEn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400/10 font-mono-tech tabular-nums">
                {[
                  [lang === 'ar' ? 'سنة أول رحلة' : 'First Flight', (a: Aircraft) => String(a.firstFlightYear)],
                  [lang === 'ar' ? 'الشركة المصنّعة' : 'Manufacturer', (a: Aircraft) => a.manufacturerName],
                  [lang === 'ar' ? 'الفئة' : 'Category', (a: Aircraft) => a.category],
                  [lang === 'ar' ? 'الطول' : 'Length', (a: Aircraft) => `${a.lengthM} m`],
                  [lang === 'ar' ? 'باع الجناح' : 'Wingspan', (a: Aircraft) => `${a.wingspanM} m`],
                  [lang === 'ar' ? 'الارتفاع' : 'Height', (a: Aircraft) => `${a.heightM} m`],
                  [lang === 'ar' ? 'الوزن الأقصى' : 'MTOW', (a: Aircraft) => `${a.maxTakeoffWeightKg.toLocaleString()} kg`],
                  [lang === 'ar' ? 'السرعة القصوى' : 'Max Speed', (a: Aircraft) => `${a.maxSpeedKmh.toLocaleString()} km/h`],
                  [lang === 'ar' ? 'المدى' : 'Range', (a: Aircraft) => `${a.rangeKm.toLocaleString()} km`],
                  [lang === 'ar' ? 'الارتفاع التشغيلي' : 'Ceiling', (a: Aircraft) => `${a.serviceCeilingM.toLocaleString()} m`],
                  [lang === 'ar' ? 'الركاب' : 'Passengers', (a: Aircraft) => a.passengers ?? '—'],
                  [lang === 'ar' ? 'المحركات' : 'Engines', (a: Aircraft) => a.engineName],
                ].map(([label, getter]) => (
                  <tr key={label as string}>
                    <td className="p-4 text-slate-400 font-sans whitespace-nowrap">{label as string}</td>
                    {selected.map((ac) => (
                      <td key={ac.id} className="p-4 text-slate-100 whitespace-nowrap">
                        {(getter as (a: Aircraft) => string)(ac)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
