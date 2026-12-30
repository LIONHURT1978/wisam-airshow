export type Language = 'ar' | 'en';

export type ActiveRoute =
  | 'home'
  | 'encyclopedia'
  | 'aircraft-detail'
  | 'history'
  | 'manufacturers'
  | 'countries'
  | 'atlas'
  | 'compare'
  | 'museum-3d'
  | 'engines'
  | 'incidents'
  | 'books'
  | 'future'
  | 'flight-schools'
  | 'media'
  | 'about'
  | 'admin';

export type RecordStatus = 'published' | 'draft' | 'archived';

export type SilhouetteType =
  | 'airliner'
  | 'supersonic'
  | 'fighter'
  | 'stealth'
  | 'bomber'
  | 'biplane'
  | 'turboprop'
  | 'helicopter'
  | 'drone'
  | 'future';

export interface Aircraft {
  id: string;
  accessionNumber: string;
  domain: 'civil' | 'military' | 'experimental';
  category: string;
  nameEn: string;
  nameAr: string;
  manufacturerId: string;
  manufacturerName: string;
  countryCode: string;
  countryEn: string;
  countryAr: string;
  firstFlightYear: number;
  productionStartYear?: number;
  inServiceDate?: string;
  productionEnd?: string;
  numberBuilt?: string;
  generation?: string;
  engineType: string;
  engineName: string;
  crew: string;
  passengers?: string;
  lengthM: number;
  heightM: number;
  wingspanM: number;
  emptyWeightKg?: number;
  maxTakeoffWeightKg: number;
  maxSpeedKmh: number;
  cruiseSpeedKmh?: number;
  rangeKm: number;
  serviceCeilingM: number;
  silhouetteType: SilhouetteType;
  imageUrl?: string;
  imageCredit?: string;
  summaryEn: string;
  summaryAr: string;
  historyEn: string;
  historyAr: string;
  variants: string[];
  operators: string[];
  sourceRef: string;
  sourceUrl: string;
  status: RecordStatus;
  lastUpdated: string;
  model3dPreset?: 'airliner' | 'supersonic' | 'stealth' | 'biplane';
  isCloudSynced?: boolean;
}

export interface Manufacturer {
  id: string;
  name: string;
  nameAr: string;
  sector: 'civil' | 'military' | 'both';
  countryCode: string;
  countryEn: string;
  countryAr: string;
  foundedYear: number;
  founders: string;
  headquarters: string;
  descriptionEn: string;
  descriptionAr: string;
  notableAircraft: string[];
  status: 'published' | 'draft';
}

export interface CountryProfile {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  regionEn: string;
  regionAr: string;
  aviationHistoryEn: string;
  aviationHistoryAr: string;
  status: 'published' | 'draft';
}

export interface HistoricalEra {
  id: string;
  order: string;
  period: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  pioneers: string;
  engineeringFocusEn: string;
  engineeringFocusAr: string;
  imageUrl?: string;
}

export interface HistoricalEvent {
  id: string;
  year: number;
  eraId: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  pioneers: string;
  countryEn: string;
  countryAr: string;
  sourceRef: string;
  status: 'published' | 'draft';
}

export interface EngineeringDiagram {
  id: string;
  plateCode: string;
  category: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  diagramType:
    | 'three-view'
    | 'turbofan'
    | 'airfoil'
    | 'empennage'
    | 'fuselage'
    | 'landing-gear'
    | 'cockpit'
    | 'cabin'
    | 'stealth-shape'
    | 'supersonic-inlet'
    | 'electric-propulsion'
    | 'biplane-structure';
  sourceRef: string;
  status: 'published' | 'draft';
}

export interface EngineEntry {
  id: string;
  name: string;
  manufacturer: string;
  country: string;
  type: 'piston' | 'turbojet' | 'turbofan' | 'turboprop' | 'afterburning-turbojet' | 'open-fan' | 'electric';
  year: number;
  thrustOrPower: string;
  bypassRatio?: string;
  notableAircraft: string;
  descriptionEn: string;
  descriptionAr: string;
  sourceRef: string;
}

export interface IncidentEntry {
  id: string;
  date: string;
  year: number;
  aircraft: string;
  titleEn: string;
  titleAr: string;
  causeEn: string;
  causeAr: string;
  lessonEn: string;
  lessonAr: string;
  agency: string;
  sourceUrl: string;
}

export interface BookEntry {
  id: string;
  titleEn: string;
  titleAr: string;
  author: string;
  year: number;
  category: 'history' | 'engineering' | 'manual' | 'archive';
  license: string;
  url: string;
  descriptionEn: string;
  descriptionAr: string;
}

export interface FutureConcept {
  id: string;
  name: string;
  organization: string;
  country: string;
  propulsion: 'electric' | 'hydrogen' | 'saf-supersonic' | 'hybrid' | 'autonomous' | 'solar';
  targetYear: string;
  rangeKm?: number;
  speedDesc: string;
  summaryEn: string;
  summaryAr: string;
  sourceRef: string;
  statusLabelEn: string;
  statusLabelAr: string;
}

export interface MediaItem {
  id: string;
  mediaType: 'photo' | 'video' | 'blueprint';
  category: string;
  titleEn: string;
  titleAr: string;
  url: string;
  credit: string;
  license: string;
  year: number;
  status: 'published' | 'draft';
}

export interface ReferenceItem {
  id: string;
  name: string;
  organization: string;
  url: string;
  notesEn: string;
  notesAr: string;
  status: 'published' | 'draft';
}

export interface SubmissionRecord {
  id: string;
  entityType: 'aircraft' | 'manufacturer' | 'event' | 'correction';
  title: string;
  notes: string;
  sourceUrl?: string;
  authorId: string;
  authorName?: string;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TranslationOverride {
  id: string;
  key: string;
  valueAr: string;
  valueEn: string;
  status: 'published' | 'draft';
}

export interface FlightSchool {
  id: string;
  nameAr: string;
  nameEn: string;
  countryAr: string;
  countryEn: string;
  cityAr: string;
  cityEn: string;
  region: 'arab' | 'americas' | 'europe';
  foundedYear?: number;
  programsAr: string[];
  programsEn: string[];
  descAr: string;
  descEn: string;
  url: string;
}
