import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import type { ActiveRoute, Aircraft, Language } from './types/museum';
import { AIRCRAFT_CATALOG } from './data/aircraftCatalog';
import { COUNTRIES_DATA, MANUFACTURERS_DATA } from './data/manufacturersAndCountries';
import { HISTORICAL_ERAS, TIMELINE_EVENTS } from './data/historyAndTimeline';
import {
  BOOKS_LIBRARY,
  ENGINEERING_DIAGRAMS,
  ENGINES_DATABASE,
  FUTURE_CONCEPTS,
  INCIDENTS_DATABASE,
  MEDIA_ARCHIVE,
  REFERENCES_DATA,
} from './data/engineeringAndWings';
import { FLIGHT_SCHOOLS } from './data/flightSchools';
import { AIRCRAFT_PHOTOS } from './data/verifiedPhotos';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  testFirestoreConnection,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MuseumFooter, MuseumHeader } from './components/HeaderFooter';
import { HomeView } from './components/HomeView';
import { AircraftDetailView, EncyclopediaView } from './components/EncyclopediaView';
import { HistoryTimelineView } from './components/HistoryTimelineView';
import {
  AboutView,
  AtlasHubView,
  BooksView,
  CountriesAtlasView,
  EnginesView,
  FlightSchoolsView,
  FutureAviationView,
  IncidentsView,
  ManufacturersView,
  MediaLibraryView,
} from './components/AtlasAndEntitiesView';
import { CompareView } from './components/CompareView';
import { Museum3DHangar, type ModelPreset } from './components/Museum3DHangar';
import { AdminDashboardView } from './components/AdminDashboardView';

function MuseumApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('wam-lang');
    return saved === 'en' ? 'en' : 'ar';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('wam-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [selectedAircraftId, setSelectedAircraftId] = useState<string>('concorde');
  const [encSearch, setEncSearch] = useState('');
  const [encDomain, setEncDomain] = useState<'all' | 'civil' | 'military' | 'experimental'>('all');
  const [encTaxonomyTab, setEncTaxonomyTab] = useState<'civil' | 'military' | 'arab' | undefined>(undefined);
  const [compareIds, setCompareIds] = useState<string[]>(['airbus-a350-1000', 'boeing-787-9']);
  const [preset3D, setPreset3D] = useState<ModelPreset>('airliner');

  // Firebase Auth & Cloud Firestore state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudAircraft, setCloudAircraft] = useState<Aircraft[]>([]);

  // Apply RTL/LTR, theme, and SEO title dynamically
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('wam-lang', lang);
    document.title =
      lang === 'ar'
        ? 'WISAM AVIATION MUSEUM — موسوعة وسام العالمية للطيران'
        : 'WISAM AVIATION MUSEUM — Global Aviation Encyclopedia';
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('wam-theme', theme);
  }, [theme]);

  // Startup connection check + Auth readiness gate
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === BOOTSTRAP_ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshCloudCatalog = useCallback(async () => {
    try {
      const q = isAdmin
        ? query(collection(db, 'aircraft'), limit(200))
        : query(collection(db, 'aircraft'), where('status', '==', 'published'), limit(200));
      const snap = await getDocs(q);
      const synced = snap.docs.map((d) => ({
        ...(d.data() as Aircraft),
        isCloudSynced: true,
      }));
      setCloudAircraft(synced);
    } catch {
      // Quiet fallback to curated static archive when offline or unseeded
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady) {
      void refreshCloudCatalog();
    }
  }, [authReady, isAdmin, refreshCloudCatalog]);

  // Merge cloud Firestore records & verified Wikimedia Commons photos over baseline catalog
  const mergedAircraft = useMemo(() => {
    const map = new Map<string, Aircraft>();
    AIRCRAFT_CATALOG.forEach((a) => {
      const verifiedUrl = AIRCRAFT_PHOTOS[a.id];
      map.set(a.id, {
        ...a,
        imageUrl: verifiedUrl || a.imageUrl,
        imageCredit: verifiedUrl
          ? (a.imageCredit || 'Wikimedia Commons / Wikipedia (Educational Reference)')
          : a.imageCredit,
      });
    });
    cloudAircraft.forEach((c) => {
      const base = map.get(c.id);
      if (base) {
        map.set(c.id, {
          ...base,
          ...c,
          imageUrl: c.imageUrl || base.imageUrl,
          isCloudSynced: true,
        });
      } else {
        map.set(c.id, {
          ...c,
          accessionNumber: c.accessionNumber || `WAM-${c.firstFlightYear}`,
          manufacturerId: c.manufacturerId || c.id,
          countryEn: c.countryEn || c.countryCode,
          countryAr: c.countryAr || c.countryCode,
          engineType: c.engineType || 'Turbofan',
          engineName: c.engineName || '—',
          crew: c.crew || '2',
          lengthM: Number(c.lengthM) || 0,
          heightM: Number(c.heightM) || 0,
          wingspanM: Number(c.wingspanM) || 0,
          maxTakeoffWeightKg: Number(c.maxTakeoffWeightKg) || 0,
          maxSpeedKmh: Number(c.maxSpeedKmh) || 0,
          rangeKm: Number(c.rangeKm) || 0,
          serviceCeilingM: Number(c.serviceCeilingM) || 0,
          silhouetteType: c.silhouetteType || 'airliner',
          imageUrl: c.imageUrl || AIRCRAFT_PHOTOS[c.id],
          summaryEn: c.summaryEn || '',
          summaryAr: c.summaryAr || '',
          historyEn: c.historyEn || c.summaryEn || '',
          historyAr: c.historyAr || c.summaryAr || '',
          variants: Array.isArray(c.variants) ? c.variants : [],
          operators: Array.isArray(c.operators) ? c.operators : [],
          sourceRef: c.sourceRef || 'Firestore Record',
          sourceUrl: c.sourceUrl || 'https://www.icao.int/',
          lastUpdated: c.lastUpdated || '2026-03-01',
          isCloudSynced: true,
        });
      }
    });
    return Array.from(map.values()).filter((a) => isAdmin || a.status === 'published');
  }, [cloudAircraft, isAdmin]);

  const navigate = (nextRoute: ActiveRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAircraft = (id: string) => {
    setSelectedAircraftId(id);
    navigate('aircraft-detail');
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selectedAircraft =
    mergedAircraft.find((a) => a.id === selectedAircraftId) ?? mergedAircraft[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#050914] text-[#F1F5F9]">
      <MuseumHeader
        lang={lang}
        theme={theme}
        route={route}
        onNavigate={navigate}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            lang={lang}
            aircraftList={mergedAircraft}
            manufacturers={MANUFACTURERS_DATA}
            timelineEvents={TIMELINE_EVENTS}
            onNavigate={navigate}
            onSearchGlobal={(q) => {
              setEncSearch(q);
              setEncDomain('all');
              navigate('encyclopedia');
            }}
            onSelectAircraft={handleSelectAircraft}
            onFilterDomain={(domain) => {
              setEncSearch('');
              setEncDomain(domain);
              setEncTaxonomyTab(domain === 'military' ? 'military' : 'civil');
              navigate('encyclopedia');
            }}
            onOpenTaxonomy={(tab) => {
              setEncSearch('');
              setEncDomain(tab === 'civil' ? 'civil' : tab === 'military' ? 'military' : 'all');
              setEncTaxonomyTab(tab);
              navigate('encyclopedia');
            }}
          />
        )}

        {route === 'encyclopedia' && (
          <EncyclopediaView
            lang={lang}
            aircraftList={mergedAircraft}
            initialSearch={encSearch}
            initialDomain={encDomain}
            initialTaxonomyTab={encTaxonomyTab}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onSelectAircraft={handleSelectAircraft}
          />
        )}

        {route === 'aircraft-detail' && selectedAircraft && (
          <AircraftDetailView
            lang={lang}
            aircraft={selectedAircraft}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onBack={() => navigate('encyclopedia')}
            onOpen3D={(preset) => {
              setPreset3D(preset);
              navigate('museum-3d');
            }}
          />
        )}

        {route === 'history' && (
          <HistoryTimelineView
            lang={lang}
            eras={HISTORICAL_ERAS}
            events={TIMELINE_EVENTS}
          />
        )}

        {route === 'atlas' && (
          <AtlasHubView
            lang={lang}
            diagrams={ENGINEERING_DIAGRAMS}
            onNavigate={navigate}
          />
        )}

        {route === 'manufacturers' && (
          <ManufacturersView lang={lang} manufacturers={MANUFACTURERS_DATA} />
        )}

        {route === 'countries' && (
          <CountriesAtlasView
            lang={lang}
            countries={COUNTRIES_DATA}
            manufacturers={MANUFACTURERS_DATA}
            aircraftList={mergedAircraft}
            onSelectAircraft={handleSelectAircraft}
          />
        )}

        {route === 'museum-3d' && (
          <Museum3DHangar lang={lang} initialPreset={preset3D} />
        )}

        {route === 'engines' && (
          <EnginesView lang={lang} engines={ENGINES_DATABASE} />
        )}

        {route === 'incidents' && (
          <IncidentsView lang={lang} incidents={INCIDENTS_DATABASE} />
        )}

        {route === 'books' && (
          <BooksView lang={lang} books={BOOKS_LIBRARY} />
        )}

        {route === 'future' && (
          <FutureAviationView lang={lang} concepts={FUTURE_CONCEPTS} />
        )}

        {route === 'flight-schools' && (
          <FlightSchoolsView lang={lang} schools={FLIGHT_SCHOOLS} />
        )}

        {route === 'media' && (
          <MediaLibraryView lang={lang} items={MEDIA_ARCHIVE} />
        )}

        {route === 'compare' && (
          <CompareView
            lang={lang}
            aircraftList={mergedAircraft}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onClear={() => setCompareIds([])}
          />
        )}

        {route === 'about' && (
          <AboutView lang={lang} references={REFERENCES_DATA} />
        )}

        {route === 'admin' && (
          <AdminDashboardView
            lang={lang}
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            aircraftList={mergedAircraft}
            references={REFERENCES_DATA}
            onCloudRefresh={refreshCloudCatalog}
          />
        )}
      </main>

      <MuseumFooter lang={lang} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MuseumApp />
    </ErrorBoundary>
  );
}
