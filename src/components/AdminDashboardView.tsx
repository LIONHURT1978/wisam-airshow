import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Download, LogOut, Plus, Trash2, Upload } from 'lucide-react';
import type {
  Aircraft,
  Language,
  ReferenceItem,
  SubmissionRecord,
  TranslationOverride,
} from '../types/museum';
import { getText } from '../data/translations';
import {
  db,
  handleFirestoreError,
  OperationType,
  sanitizeSlugId,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';

interface AdminProps {
  lang: Language;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  aircraftList: Aircraft[];
  references: ReferenceItem[];
  onCloudRefresh: () => Promise<void>;
}

const EMPTY_AIRCRAFT_FORM = {
  id: '',
  nameEn: '',
  nameAr: '',
  domain: 'civil' as 'civil' | 'military' | 'experimental',
  category: 'Wide-Body Airliner',
  manufacturerName: '',
  countryCode: 'US',
  countryEn: 'United States',
  countryAr: 'الولايات المتحدة',
  firstFlightYear: 2026,
  engineType: 'Turbofan',
  engineName: '',
  crew: '2',
  passengers: '',
  lengthM: 40,
  heightM: 12,
  wingspanM: 36,
  maxTakeoffWeightKg: 80000,
  maxSpeedKmh: 900,
  rangeKm: 6000,
  serviceCeilingM: 12500,
  summaryEn: '',
  summaryAr: '',
  sourceRef: 'FAA / Manufacturer Archive',
  sourceUrl: 'https://www.faa.gov/',
  status: 'published' as 'published' | 'draft' | 'archived',
};

export function AdminDashboardView({
  lang,
  user,
  authReady,
  isAdmin,
  aircraftList,
  references,
  onCloudRefresh,
}: AdminProps) {
  const t = getText(lang);
  const [tab, setTab] = useState<'overview' | 'aircraft' | 'submissions' | 'translations'>('overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Aircraft form
  const [form, setForm] = useState(EMPTY_AIRCRAFT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Member submission form
  const [subTitle, setSubTitle] = useState('');
  const [subType, setSubType] = useState<'aircraft' | 'manufacturer' | 'event' | 'correction'>('aircraft');
  const [subNotes, setSubNotes] = useState('');
  const [subSource, setSubSource] = useState('');
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  // Translation overrides
  const [trKey, setTrKey] = useState('');
  const [trAr, setTrAr] = useState('');
  const [trEn, setTrEn] = useState('');
  const [translations, setTranslations] = useState<TranslationOverride[]>([]);

  const loadProtectedData = async () => {
    if (!authReady || !user) return;
    try {
      const subPath = 'submissions';
      const subQ = isAdmin
        ? query(collection(db, subPath), limit(50))
        : query(collection(db, subPath), where('authorId', '==', user.uid), limit(50));
      const subSnap = await getDocs(subQ);
      setSubmissions(subSnap.docs.map((d) => d.data() as SubmissionRecord));

      if (isAdmin) {
        const trSnap = await getDocs(query(collection(db, 'translations'), limit(50)));
        setTranslations(trSnap.docs.map((d) => d.data() as TranslationOverride));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'submissions');
    }
  };

  useEffect(() => {
    if (authReady && user) {
      void loadProtectedData();
    } else {
      setSubmissions([]);
      setTranslations([]);
    }
  }, [authReady, user?.uid, isAdmin]);

  const showToast = (msg: string) => {
    setErrorMsg('');
    setNotice(msg);
  };

  const handleGoogleSignIn = async () => {
    if (loginBusy) return;
    setLoginBusy(true);
    setErrorMsg('');
    setNotice('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const detail = err instanceof Error ? err.message : String(err);
      const friendly = code === 'auth/unauthorized-domain'
        ? (lang === 'ar' ? 'نطاق الموقع غير معتمد في Firebase. أضف wisam-airshow.onrender.com إلى Authentication > Settings > Authorized domains.' : 'This website domain is not authorized in Firebase. Add wisam-airshow.onrender.com under Authentication > Settings > Authorized domains.')
        : code === 'auth/popup-blocked'
          ? (lang === 'ar' ? 'المتصفح منع نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.' : 'The browser blocked the sign-in popup. Allow popups for this site and try again.')
          : code === 'auth/operation-not-allowed'
            ? (lang === 'ar' ? 'تسجيل الدخول بواسطة Google غير مفعّل في Firebase Authentication.' : 'Google sign-in is not enabled in Firebase Authentication.')
            : code === 'auth/popup-closed-by-user'
              ? (lang === 'ar' ? 'أُغلقت نافذة تسجيل الدخول قبل إكمال العملية.' : 'The sign-in popup was closed before completing sign-in.')
              : `${code ? `${code}: ` : ''}${detail}`;
      setErrorMsg(friendly);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSaveAircraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !user) return;
    setBusy(true);
    setErrorMsg('');
    const id = sanitizeSlugId(editingId || form.id || form.nameEn);
    const payload = {
      id,
      accessionNumber: `WAM-${form.firstFlightYear}-${id.slice(0, 6).toUpperCase()}`,
      domain: form.domain,
      category: form.category.trim().slice(0, 80),
      nameEn: form.nameEn.trim().slice(0, 160),
      nameAr: form.nameAr.trim().slice(0, 160),
      manufacturerId: sanitizeSlugId(form.manufacturerName),
      manufacturerName: form.manufacturerName.trim().slice(0, 120),
      countryCode: form.countryCode.trim().toUpperCase().slice(0, 10),
      countryEn: form.countryEn.trim().slice(0, 80),
      countryAr: form.countryAr.trim().slice(0, 80),
      firstFlightYear: Number(form.firstFlightYear),
      engineType: form.engineType.trim().slice(0, 80),
      engineName: form.engineName.trim().slice(0, 180) || 'Public specs pending',
      crew: form.crew.trim().slice(0, 60) || '1–2',
      passengers: form.passengers.trim().slice(0, 60),
      lengthM: Number(form.lengthM) || 0,
      heightM: Number(form.heightM) || 0,
      wingspanM: Number(form.wingspanM) || 0,
      maxTakeoffWeightKg: Number(form.maxTakeoffWeightKg) || 0,
      maxSpeedKmh: Number(form.maxSpeedKmh) || 0,
      rangeKm: Number(form.rangeKm) || 0,
      serviceCeilingM: Number(form.serviceCeilingM) || 0,
      silhouetteType: form.domain === 'military' ? 'fighter' : 'airliner',
      summaryEn: form.summaryEn.trim().slice(0, 1500),
      summaryAr: form.summaryAr.trim().slice(0, 1500),
      historyEn: form.summaryEn.trim().slice(0, 3000),
      historyAr: form.summaryAr.trim().slice(0, 3000),
      variants: [],
      operators: [],
      sourceRef: form.sourceRef.trim().slice(0, 240) || 'Museum Record',
      sourceUrl: form.sourceUrl.trim().slice(0, 400) || 'https://www.icao.int/',
      status: form.status,
      lastUpdated: new Date().toISOString().slice(0, 10),
      createdBy: user.uid,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'aircraft', id), payload);
        showToast(lang === 'ar' ? 'تم تحديث بيانات الطائرة في قاعدة البيانات.' : 'Aircraft updated in Firestore.');
      } else {
        await setDoc(doc(db, 'aircraft', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast(lang === 'ar' ? 'تمت إضافة الطائرة وحفظها في قاعدة البيانات.' : 'Aircraft added and saved to Firestore.');
      }
      setForm(EMPTY_AIRCRAFT_FORM);
      setEditingId(null);
      await onCloudRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.WRITE, `aircraft/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAircraft = async (id: string) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'aircraft', id));
      showToast(lang === 'ar' ? 'تم حذف السجل السحابي.' : 'Cloud record deleted.');
      await onCloudRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.DELETE, `aircraft/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCoreBatch = async () => {
    if (!isAdmin || !user) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const sample = aircraftList.slice(0, 8);
      for (const ac of sample) {
        await setDoc(doc(db, 'aircraft', ac.id), {
          id: ac.id,
          accessionNumber: ac.accessionNumber,
          domain: ac.domain,
          category: ac.category,
          nameEn: ac.nameEn,
          nameAr: ac.nameAr,
          manufacturerId: ac.manufacturerId,
          manufacturerName: ac.manufacturerName,
          countryCode: ac.countryCode,
          countryEn: ac.countryEn,
          countryAr: ac.countryAr,
          firstFlightYear: ac.firstFlightYear,
          engineType: ac.engineType,
          engineName: ac.engineName,
          crew: ac.crew,
          passengers: ac.passengers ?? '',
          lengthM: ac.lengthM,
          heightM: ac.heightM,
          wingspanM: ac.wingspanM,
          maxTakeoffWeightKg: ac.maxTakeoffWeightKg,
          maxSpeedKmh: ac.maxSpeedKmh,
          rangeKm: ac.rangeKm,
          serviceCeilingM: ac.serviceCeilingM,
          silhouetteType: ac.silhouetteType,
          imageUrl: ac.imageUrl ?? '',
          imageCredit: ac.imageCredit ?? '',
          summaryEn: ac.summaryEn,
          summaryAr: ac.summaryAr,
          historyEn: ac.historyEn,
          historyAr: ac.historyAr,
          variants: ac.variants.slice(0, 20),
          operators: ac.operators.slice(0, 30),
          sourceRef: ac.sourceRef,
          sourceUrl: ac.sourceUrl,
          status: 'published',
          lastUpdated: new Date().toISOString().slice(0, 10),
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast(lang === 'ar' ? `تم حفظ ${sample.length} سجلات أساسية في Firestore بنجاح.` : `Synced ${sample.length} core records to Firestore.`);
      await onCloudRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.WRITE, 'aircraft');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !subTitle.trim() || subNotes.trim().length < 5) return;
    setBusy(true);
    const id = sanitizeSlugId(`sub-${Date.now()}-${subTitle}`);
    try {
      await setDoc(doc(db, 'submissions', id), {
        id,
        entityType: subType,
        title: subTitle.trim().slice(0, 180),
        notes: subNotes.trim().slice(0, 2000),
        sourceUrl: subSource.trim().slice(0, 400),
        authorId: user.uid,
        authorName: (user.displayName || user.email || 'Member').slice(0, 120),
        reviewStatus: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubTitle('');
      setSubNotes('');
      setSubSource('');
      showToast(lang === 'ar' ? 'تم إرسال المقترح للمراجعة.' : 'Proposal submitted for review.');
      await loadProtectedData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.CREATE, `submissions/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmission = async (id: string, status: 'approved' | 'rejected') => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'submissions', id), {
        reviewStatus: status,
        updatedAt: serverTimestamp(),
      });
      await loadProtectedData();
      showToast(lang === 'ar' ? 'تم تحديث حالة المراجعة.' : `Submission marked ${status}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTranslation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !trKey.trim()) return;
    setBusy(true);
    const id = sanitizeSlugId(trKey);
    try {
      await setDoc(doc(db, 'translations', id), {
        id,
        key: trKey.trim().slice(0, 120),
        valueAr: trAr.trim().slice(0, 600),
        valueEn: trEn.trim().slice(0, 600),
        status: 'published',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTrKey('');
      setTrAr('');
      setTrEn('');
      await loadProtectedData();
      showToast(lang === 'ar' ? 'تم حفظ الترجمة المخصصة.' : 'Translation override saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.WRITE, `translations/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const exportBackup = () => {
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), aircraftCount: aircraftList.length, aircraft: aircraftList, references },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wisam-aviation-museum-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin || !user) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed.aircraft) ? parsed.aircraft.slice(0, 10) : [];
      for (const ac of list) {
        if (!ac.id || !ac.nameEn) continue;
        const id = sanitizeSlugId(ac.id);
        await setDoc(doc(db, 'aircraft', id), {
          id,
          domain: ['civil', 'military', 'experimental'].includes(ac.domain) ? ac.domain : 'civil',
          category: String(ac.category || 'Airliner').slice(0, 80),
          nameEn: String(ac.nameEn).slice(0, 160),
          nameAr: String(ac.nameAr || ac.nameEn).slice(0, 160),
          manufacturerName: String(ac.manufacturerName || 'Unknown').slice(0, 120),
          countryCode: String(ac.countryCode || 'US').slice(0, 10),
          firstFlightYear: Number(ac.firstFlightYear) || 2020,
          status: 'published',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast(lang === 'ar' ? `تم استيراد ${list.length} سجل من النسخة الاحتياطية.` : `Imported ${list.length} records from backup.`);
      await onCloudRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const cloudAircraft = aircraftList.filter((a) => a.isCloudSynced);

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-400/15 pb-5">
        <div className="space-y-2">
          <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
            {t.adminTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.adminDesc}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={loginBusy}
              aria-busy={loginBusy}
              className="px-5 py-2.5 text-sm font-semibold bg-slate-100 text-[#050914] hover:bg-white cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {loginBusy ? (lang === 'ar' ? 'جارٍ الاتصال...' : 'Connecting...') : t.signInGoogle}
            </button>
          ) : (
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span>{user.email} · {isAdmin ? (lang === 'ar' ? 'مدير' : 'Admin') : (lang === 'ar' ? 'عضو' : 'Member')}</span>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="px-3 py-1.5 border border-slate-400/30 hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {notice && (
        <div className="border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200 break-words">
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#080f1f] border border-slate-400/15 overflow-x-auto w-fit">
        {([
          ['overview', lang === 'ar' ? 'نظرة عامة والنسخ الاحتياطي' : 'Overview & Backups'],
          ['aircraft', lang === 'ar' ? 'إدارة الطائرات' : 'Aircraft CRUD'],
          ['submissions', lang === 'ar' ? 'قائمة المراجعات والمقترحات' : 'Review Queue'],
          ['translations', lang === 'ar' ? 'الترجمات المخصصة' : 'Translations'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-slate-100 text-[#050914]' : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-400/15 border border-slate-400/15">
            <div className="bg-[#080f1f] p-6">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'إجمالي الطائرات المعروضة' : 'Total Aircraft Indexed'}</div>
              <div className="text-3xl font-mono-tech text-white mt-2 tabular-nums">{aircraftList.length}</div>
            </div>
            <div className="bg-[#080f1f] p-6">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'سجلات محفوظة سحابياً' : 'Cloud Firestore Records'}</div>
              <div className="text-3xl font-mono-tech text-white mt-2 tabular-nums">{cloudAircraft.length}</div>
            </div>
            <div className="bg-[#080f1f] p-6">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'مقترحات بانتظار المراجعة' : 'Pending Submissions'}</div>
              <div className="text-3xl font-mono-tech text-white mt-2 tabular-nums">
                {submissions.filter((s) => s.reviewStatus === 'pending').length}
              </div>
            </div>
            <div className="bg-[#080f1f] p-6">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'المصادر الموثقة' : 'Verified References'}</div>
              <div className="text-3xl font-mono-tech text-white mt-2 tabular-nums">{references.length}</div>
            </div>
          </div>

          <div className="border border-slate-400/15 bg-[#080f1f] p-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportBackup}
              className="px-4 py-2 text-xs font-medium border border-slate-400/30 text-white hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportBackupBtn}</span>
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSeedCoreBatch()}
                  className="px-4 py-2 text-xs font-semibold bg-slate-100 text-[#050914] hover:bg-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.seedCloudBtn}</span>
                </button>
                <label className="px-4 py-2 text-xs font-medium border border-slate-400/30 text-slate-200 hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{t.importBackupBtn}</span>
                  <input type="file" accept="application/json" onChange={(e) => void handleImportBackup(e)} className="hidden" />
                </label>
              </>
            )}
          </div>
          {!isAdmin && (
            <p className="text-xs text-slate-400">{t.adminProtectedNotice}</p>
          )}
        </div>
      )}

      {tab === 'aircraft' && (
        <div className="space-y-8">
          {!isAdmin ? (
            <div className="border border-slate-400/15 bg-[#080f1f] p-8 text-sm text-slate-300">
              {t.adminProtectedNotice}
            </div>
          ) : (
            <>
              <form onSubmit={(e) => void handleSaveAircraft(e)} className="border border-slate-400/15 bg-[#080f1f] p-6 space-y-5">
                <h2 className="text-lg font-semibold text-white">
                  {editingId ? (lang === 'ar' ? 'تعديل طائرة' : 'Edit Aircraft') : (lang === 'ar' ? 'إضافة طائرة جديدة إلى Firestore' : 'Add Aircraft to Firestore')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <input required placeholder="English Name *" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input required placeholder="الاسم بالعربية *" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input required placeholder="Manufacturer *" value={form.manufacturerName} onChange={(e) => setForm({ ...form, manufacturerName: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <select value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value as 'civil' | 'military' | 'experimental' })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white">
                    <option value="civil">Civil</option>
                    <option value="military">Military</option>
                    <option value="experimental">Experimental</option>
                  </select>
                  <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input type="number" placeholder="First Flight Year" value={form.firstFlightYear} onChange={(e) => setForm({ ...form, firstFlightYear: Number(e.target.value) })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input placeholder="Country Code (e.g. US, FR)" value={form.countryCode} onChange={(e) => setForm({ ...form, countryCode: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input placeholder="Powerplant" value={form.engineName} onChange={(e) => setForm({ ...form, engineName: e.target.value })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'published' | 'draft' | 'archived' })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white">
                    <option value="published">published</option>
                    <option value="draft">draft</option>
                    <option value="archived">archived</option>
                  </select>
                  <input type="number" placeholder="Max Speed (km/h)" value={form.maxSpeedKmh} onChange={(e) => setForm({ ...form, maxSpeedKmh: Number(e.target.value) })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input type="number" placeholder="Range (km)" value={form.rangeKm} onChange={(e) => setForm({ ...form, rangeKm: Number(e.target.value) })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <input type="number" placeholder="Wingspan (m)" value={form.wingspanM} onChange={(e) => setForm({ ...form, wingspanM: Number(e.target.value) })} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <textarea rows={2} placeholder="Summary (English)" value={form.summaryEn} onChange={(e) => setForm({ ...form, summaryEn: e.target.value })} className="p-3 bg-[#050914] border border-slate-400/25 text-white" />
                  <textarea rows={2} placeholder="الوصف المختصر (بالعربية)" value={form.summaryAr} onChange={(e) => setForm({ ...form, summaryAr: e.target.value })} className="p-3 bg-[#050914] border border-slate-400/25 text-white" />
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold bg-slate-100 text-[#050914] hover:bg-white cursor-pointer disabled:opacity-50">
                    {editingId ? (lang === 'ar' ? 'حفظ التعديلات' : 'Save Updates') : (lang === 'ar' ? 'إضافة وحفظ' : 'Create Aircraft')}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_AIRCRAFT_FORM); }} className="px-4 py-2 text-xs border border-slate-400/30 text-slate-300 cursor-pointer">
                      {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-slate-400/10 border border-slate-400/15 bg-[#080f1f]">
                {aircraftList.filter((a) => a.isCloudSynced).length === 0 ? (
                  <div className="p-6 text-sm text-slate-400">
                    {lang === 'ar' ? 'لم تُحفظ سجلات في السحابة بعد. استخدم الزر أعلاه أو أضف طائرة جديدة.' : 'No cloud-saved aircraft yet. Seed core records or add an aircraft above.'}
                  </div>
                ) : (
                  aircraftList.filter((a) => a.isCloudSynced).map((ac) => (
                    <div key={ac.id} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <div className="font-medium text-white">{lang === 'ar' ? ac.nameAr : ac.nameEn}</div>
                        <div className="text-xs font-mono-tech text-slate-400">{ac.id} · {ac.status} · {ac.firstFlightYear}</div>
                      </div>
                      <button type="button" onClick={() => void handleDeleteAircraft(ac.id)} className="text-red-400 hover:text-red-300 p-2 cursor-pointer" aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'submissions' && (
        <div className="space-y-8">
          {!user ? (
            <div className="border border-slate-400/15 bg-[#080f1f] p-8 text-sm text-slate-300">
              {t.memberSubmitNotice}
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmitProposal(e)} className="border border-slate-400/15 bg-[#080f1f] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">
                {lang === 'ar' ? 'إرسال إضافة أو تصحيح للمراجعة' : 'Submit Entry or Correction'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <select value={subType} onChange={(e) => setSubType(e.target.value as typeof subType)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white">
                  <option value="aircraft">Aircraft</option>
                  <option value="manufacturer">Manufacturer</option>
                  <option value="event">Historical Event</option>
                  <option value="correction">Factual Correction</option>
                </select>
                <input required placeholder={lang === 'ar' ? 'العنوان *' : 'Title *'} value={subTitle} onChange={(e) => setSubTitle(e.target.value)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                <input placeholder={lang === 'ar' ? 'رابط المصدر الموثق' : 'Verified source URL'} value={subSource} onChange={(e) => setSubSource(e.target.value)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
              </div>
              <textarea required rows={3} placeholder={lang === 'ar' ? 'تفاصيل الإضافة والمصدر العلمي...' : 'Proposed details and citation...'} value={subNotes} onChange={(e) => setSubNotes(e.target.value)} className="w-full p-3 bg-[#050914] border border-slate-400/25 text-xs text-white" />
              <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold bg-slate-100 text-[#050914] hover:bg-white cursor-pointer">
                {lang === 'ar' ? 'إرسال للمراجعة' : 'Submit for Review'}
              </button>
            </form>
          )}

          <div className="divide-y divide-slate-400/10 border border-slate-400/15 bg-[#080f1f]">
            {submissions.length === 0 ? (
              <div className="p-6 text-sm text-slate-400">{lang === 'ar' ? 'لا توجد مقترحات حالياً.' : 'No submissions found.'}</div>
            ) : (
              submissions.map((s) => (
                <div key={s.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono-tech text-slate-400">{s.entityType} · {s.reviewStatus}</div>
                    <div className="text-sm font-semibold text-white">{s.title}</div>
                    <p className="text-xs text-slate-300">{s.notes}</p>
                  </div>
                  {isAdmin && s.reviewStatus === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button type="button" onClick={() => void handleReviewSubmission(s.id, 'approved')} className="px-3 py-1.5 text-xs bg-emerald-700 text-white cursor-pointer">
                        {lang === 'ar' ? 'اعتماد' : 'Approve'}
                      </button>
                      <button type="button" onClick={() => void handleReviewSubmission(s.id, 'rejected')} className="px-3 py-1.5 text-xs border border-red-400/40 text-red-300 cursor-pointer">
                        {lang === 'ar' ? 'رفض' : 'Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'translations' && (
        <div className="space-y-6">
          {!isAdmin ? (
            <div className="border border-slate-400/15 bg-[#080f1f] p-8 text-sm text-slate-300">
              {t.adminProtectedNotice}
            </div>
          ) : (
            <>
              <form onSubmit={(e) => void handleSaveTranslation(e)} className="border border-slate-400/15 bg-[#080f1f] p-6 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <input required placeholder="Key (e.g. heroTitle)" value={trKey} onChange={(e) => setTrKey(e.target.value)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                <input placeholder="النص العربي" value={trAr} onChange={(e) => setTrAr(e.target.value)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                <input placeholder="English text" value={trEn} onChange={(e) => setTrEn(e.target.value)} className="h-10 px-3 bg-[#050914] border border-slate-400/25 text-white" />
                <button type="submit" disabled={busy} className="h-10 bg-slate-100 text-[#050914] font-semibold cursor-pointer">
                  {lang === 'ar' ? 'حفظ' : 'Save'}
                </button>
              </form>
              <div className="divide-y divide-slate-400/10 border border-slate-400/15 bg-[#080f1f]">
                {translations.map((tr) => (
                  <div key={tr.id} className="px-5 py-3 grid grid-cols-3 gap-4 text-xs">
                    <span className="font-mono-tech text-slate-400">{tr.key}</span>
                    <span className="text-slate-100">{tr.valueAr}</span>
                    <span className="text-slate-300">{tr.valueEn}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
