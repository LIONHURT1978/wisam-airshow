export interface TaxonomyCategory {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  matchCategories: string[];
}

export interface ArabAviationMilestone {
  id: string;
  year: string;
  countryAr: string;
  countryEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  aircraftId?: string;
}

export interface ArabAirlineProfile {
  id: string;
  nameAr: string;
  nameEn: string;
  foundedYear: number;
  countryAr: string;
  countryEn: string;
  hubAr: string;
  hubEn: string;
  fleetHighlights: string[];
  noteAr: string;
  noteEn: string;
  websiteUrl: string;
}

export const ALL_CIVIL_CATEGORIES: TaxonomyCategory[] = [
  { id: 'c1', titleAr: 'طائرات الركاب التجارية', titleEn: 'Commercial Passenger Airliners', descAr: 'طائرات الخطوط الجوية المجدولة لنقل الركاب بين المدن والقارات.', descEn: 'Scheduled airline transports connecting cities and continents.', matchCategories: ['Wide-Body Airliner', 'Narrow-Body Airliner', 'Historic Airliner', 'Supersonic Airliner'] },
  { id: 'c2', titleAr: 'الطائرات عريضة البدن', titleEn: 'Wide-Body Airliners', descAr: 'ذات ممرين للركاب ومدى عابر للمحيطات (مثل A350 و787 و777 و747 وA380).', descEn: 'Twin-aisle long-haul jets such as A350, 787, 777, 747, and A380.', matchCategories: ['Wide-Body Airliner'] },
  { id: 'c3', titleAr: 'الطائرات ضيقة البدن', titleEn: 'Narrow-Body Airliners', descAr: 'ذات ممر واحد للمسارات القصيرة والمتوسطة (مثل A320neo و737 MAX وC919).', descEn: 'Single-aisle workhorses including A320neo, 737 MAX, and C919.', matchCategories: ['Narrow-Body Airliner'] },
  { id: 'c4', titleAr: 'الطائرات الإقليمية', titleEn: 'Regional Airliners', descAr: 'نفاثات وتوربينية مروحية للربط بين المطارات الإقليمية والجزر (E195-E2 وATR 72).', descEn: 'Regional jets and turboprops connecting secondary hubs and islands.', matchCategories: ['Regional Airliner'] },
  { id: 'c5', titleAr: 'طائرات رجال الأعمال', titleEn: 'Business Jets', descAr: 'طائرات خاصة فاخرة بعيدة المدى (Gulfstream G700 وGlobal 7500).', descEn: 'Ultra-long-range executive jets such as G700 and Global 7500.', matchCategories: ['Business Jet'] },
  { id: 'c6', titleAr: 'الطائرات الخاصة والخفيفة', titleEn: 'Private & General Aviation', descAr: 'الطائرات الخفيفة متعددة المهام والرحلات الفردية (Cessna 172 وPilatus PC-12).', descEn: 'Personal and utility light aircraft including Cessna 172 and PC-12.', matchCategories: ['Trainer & Private', 'Utility & Business'] },
  { id: 'c7', titleAr: 'الطائرات الشراعية', titleEn: 'Gliders & Sailplanes', descAr: 'طائرات بدون محرك تعتمد على التيارات الحرارية والديناميكا الهوائية العالية.', descEn: 'Unpowered high-aspect-ratio aircraft soaring on thermal lift.', matchCategories: ['Glider'] },
  { id: 'c8', titleAr: 'الطائرات الرياضية والاستعراضية', titleEn: 'Sport & Aerobatic Aircraft', descAr: 'مصممة للسباقات الجوية والرياضة والمناورات عالية التحمّل (Extra 330).', descEn: 'High-G aerobatic and light sport aircraft such as Extra 330.', matchCategories: ['Sport & Aerobatic'] },
  { id: 'c9', titleAr: 'الطائرات التدريبية المدنية', titleEn: 'Civil Training Aircraft', descAr: 'تُستخدم في أكاديميات الطيران لتأهيل الطيارين المدنيين (Cessna 172 وVelis Electro).', descEn: 'Flight-school trainers from Cessna 172 to electric Velis Electro.', matchCategories: ['Trainer & Private', 'Electric Aircraft'] },
  { id: 'c10', titleAr: 'طائرات الشحن والبضائع', titleEn: 'Cargo & Freighter Aircraft', descAr: 'مخصصة لنقل الشحنات الضخمة والطرد الجوي (An-225 و747-8F وBelugaXL).', descEn: 'Heavy and outsized freighters including An-225, 747-8F, and BelugaXL.', matchCategories: ['Heavy Cargo', 'Cargo Freighter'] },
  { id: 'c11', titleAr: 'طائرات الإطفاء والإنقاذ', titleEn: 'Firefighting & Rescue', descAr: 'مخصصة لمكافحة حرائق الغابات والإسعاف الجوي (Canadair CL-415).', descEn: 'Aerial water bombers and search-and-rescue utility aircraft.', matchCategories: ['Firefighting & Amphibious'] },
  { id: 'c12', titleAr: 'الطائرات الزراعية', titleEn: 'Agricultural Aircraft', descAr: 'طائرات رش المحاصيل والغابات شديدة المتانة (Air Tractor AT-802).', descEn: 'Heavy-duty aerial applicators such as Air Tractor AT-802.', matchCategories: ['Agricultural Aircraft'] },
  { id: 'c13', titleAr: 'الطائرات المائية والبرمائية', titleEn: 'Seaplanes & Amphibious', descAr: 'قادرة على الإقلاع والهبوط على الماء واليابس (DHC-2 Beaver وCL-415).', descEn: 'Floatplanes and hull amphibians operating from water and land.', matchCategories: ['Amphibious & Bush', 'Firefighting & Amphibious'] },
  { id: 'c14', titleAr: 'الطائرات الكهربائية والهجينة', titleEn: 'Electric & Hybrid Aircraft', descAr: 'الجيل الجديد منخفض أو صفري الانبعاثات (Velis Electro وJoby S4).', descEn: 'Zero-direct-emission trainers and eVTOL urban air mobility craft.', matchCategories: ['Electric Aircraft'] },
  { id: 'c15', titleAr: 'الطائرات التجريبية والأبحاث', titleEn: 'Experimental & Research', descAr: 'نماذج علمية لكسر الحواجز الهوائية والصوتية (Bell X-1 وNASA X-59 وBoom XB-1).', descEn: 'Research X-planes testing aerodynamics, quiet boom, and propulsion.', matchCategories: ['Experimental Aircraft', 'Experimental Rocket', 'Pioneer Biplane', 'Long-Range Historic'] },
];

export const ALL_MILITARY_CATEGORIES: TaxonomyCategory[] = [
  { id: 'm1', titleAr: 'المقاتلات (التفوق الجوي ومتعددة المهام)', titleEn: 'Fighters & Multirole Aircraft', descAr: 'طائرات التفوق الجوي والقتال التكتيكي من الجيل الرابع والخامس.', descEn: 'Air-superiority and multirole aircraft across modern generations.', matchCategories: ['Fighter'] },
  { id: 'm2', titleAr: 'القاذفات الاستراتيجية', titleEn: 'Strategic Bombers', descAr: 'طائرات ثقيلة وبعيدة المدى (B-29 وB-2 Spirit وB-21 Raider).', descEn: 'Long-range heavy platforms such as B-29, B-2, and B-21.', matchCategories: ['Strategic Bomber'] },
  { id: 'm3', titleAr: 'الطائرات الاعتراضية', titleEn: 'Interceptors', descAr: 'مصممة للصعود السريع وحماية المجال الجوي على ارتفاعات عالية (MiG-29 وF-14).', descEn: 'High-climb air-defense aircraft including MiG-29 and F-14.', matchCategories: ['Interceptor'] },
  { id: 'm4', titleAr: 'طائرات الاستطلاع والمراقبة', titleEn: 'Reconnaissance & Surveillance', descAr: 'طائرات التصوير والرصد الجوي عالي الارتفاع (SR-71 Blackbird).', descEn: 'High-altitude reconnaissance platforms such as SR-71 Blackbird.', matchCategories: ['Reconnaissance'] },
  { id: 'm5', titleAr: 'طائرات النقل العسكري', titleEn: 'Military Transport Aircraft', descAr: 'طائرات الإمداد والإغاثة الإنسانية (C-130J وIl-76).', descEn: 'Tactical and strategic airlifters including C-130J and Il-76.', matchCategories: ['Military Transport'] },
  { id: 'm6', titleAr: 'طائرات التزود بالوقود جواً', titleEn: 'Aerial Refueling Tankers', descAr: 'منصات نقل الوقود في الجو لإطالة مدى الرحلات (KC-46A Pegasus).', descEn: 'Air-to-air refueling tankers extending fleet endurance.', matchCategories: ['Aerial Tanker'] },
  { id: 'm7', titleAr: 'طائرات الإنذار المبكر (AEW&C)', titleEn: 'Early Warning & Control', descAr: 'مراكز رادار وقيادة جوية محمولة (E-3 Sentry).', descEn: 'Airborne radar and airspace coordination platforms.', matchCategories: ['Early Warning (AEW&C)'] },
  { id: 'm8', titleAr: 'طائرات الحرب الإلكترونية', titleEn: 'Electronic Warfare Aircraft', descAr: 'أنظمة متخصصة في الحماية الطيفية والتشويش الإلكتروني (EA-18G Growler).', descEn: 'Spectrum monitoring and electronic protection aircraft.', matchCategories: ['Electronic Warfare'] },
  { id: 'm9', titleAr: 'طائرات التدريب العسكري', titleEn: 'Military Trainers', descAr: 'لتأهيل الطيارين العسكريين قبل الانتقال للمقاتلات المتقدمة (BAE Hawk وCalidus B-250).', descEn: 'Basic and advanced jet/turboprop military training aircraft.', matchCategories: ['Military Trainer'] },
  { id: 'm10', titleAr: 'طائرات الدوريات البحرية', titleEn: 'Maritime Patrol Aircraft', descAr: 'مراقبة المسطحات المائية والبحث والإنقاذ البحري (P-8 Poseidon).', descEn: 'Long-range ocean surveillance and maritime rescue aircraft.', matchCategories: ['Maritime Patrol'] },
  { id: 'm11', titleAr: 'طائرات مكافحة الغواصات (ASW)', titleEn: 'Anti-Submarine Warfare', descAr: 'مجهزة بمستشعرات صوتية ومغناطيسية لمراقبة الأعماق البحرية (P-8 / S-3).', descEn: 'Specialized acoustic and sensor platforms monitoring subsea zones.', matchCategories: ['Maritime Patrol'] },
  { id: 'm12', titleAr: 'الطائرات العمودية العسكرية (المروحيات)', titleEn: 'Military Helicopters', descAr: 'مروحيات النقل والإنقاذ والإخلاء الطبي (UH-60 Black Hawk).', descEn: 'Utility, medevac, and transport rotorcraft.', matchCategories: ['Military Helicopter'] },
  { id: 'm13', titleAr: 'الطائرات بدون طيار (المسيّرات)', titleEn: 'Uncrewed Aerial Vehicles (UAV)', descAr: 'طائرات موجهة عن بُعد ومستقلة للمراقبة والأبحاث (MQ-9 Reaper).', descEn: 'Remotely piloted endurance and research aircraft.', matchCategories: ['Uncrewed Aerial Vehicle'] },
  { id: 'm14', titleAr: 'الطائرات التجريبية العسكرية', titleEn: 'Experimental Military', descAr: 'نماذج اختبار الجيل القادم (TAI KAAN).', descEn: 'Next-generation aerospace testbeds and demonstrators.', matchCategories: ['Experimental Military'] },
  { id: 'm15', titleAr: 'الطائرات الشبحية', titleEn: 'Stealth / Low-Observable', descAr: 'تصاميم منخفضة البصمة الرادارية (F-22 وF-35 وB-2 وSu-57 وJ-20 وJ-35).', descEn: 'Low-observable airframes including F-22, F-35, B-2, Su-57, J-20, and J-35.', matchCategories: ['Stealth Aircraft'] },
];

export const ARAB_AVIATION_MILESTONES: ArabAviationMilestone[] = [
  {
    id: 'arab-875',
    year: '875',
    countryAr: 'الأندلس',
    countryEn: 'Al-Andalus',
    titleAr: 'تجربة عباس بن فرناس في الطيران الشراعي',
    titleEn: 'Abbas Ibn Firnas Gliding Experiment',
    summaryAr: 'من أوائل التجارب الموثقة تاريخياً لدراسة الانزلاق الهوائي باستخدام أجنحة مكسوة بالحرير والريش في قرطبة.',
    summaryEn: 'One of the earliest documented attempts at controlled gliding using silk-and-feather wings in Córdoba.',
  },
  {
    id: 'arab-1932',
    year: '1932',
    countryAr: 'مصر',
    countryEn: 'Egypt',
    titleAr: 'تأسيس مصر للطيران (أقدم ناقل جوي في الشرق الأوسط وإفريقيا)',
    titleEn: 'EgyptAir Founded (Oldest Carrier in MENA)',
    summaryAr: 'أُنشئت كسابع شركة طيران في العالم وأسست أول مدرسة وطنية للطيران المدني في القاهرة.',
    summaryEn: 'Founded as the seventh airline worldwide alongside Egypt’s pioneering civil aviation school.',
  },
  {
    id: 'arab-1950',
    year: '1950s',
    countryAr: 'مصر',
    countryEn: 'Egypt',
    titleAr: 'طائرة الجمهورية للتدريب الأساسي',
    titleEn: 'Gomhouria Basic Trainer',
    summaryAr: 'أُنتجت بمصنع الطائرات في حلوان لتدريب أجيال من الطيارين العرب والمصريين.',
    summaryEn: 'License-built at Helwan Aircraft Factory to train generations of Egyptian and Arab pilots.',
    aircraftId: 'helwan-gomhouria',
  },
  {
    id: 'arab-1964',
    year: '1964',
    countryAr: 'مصر',
    countryEn: 'Egypt',
    titleAr: 'مشروع حلوان HA-300 الأسرع من الصوت',
    titleEn: 'Helwan HA-300 Supersonic Prototype',
    summaryAr: 'أول مقاتلة عربية تصميم وتطوير هندسي أسرع من الصوت، صممها فيلي ميسرشميت في مصر وحلّقت عام 1964.',
    summaryEn: 'Historic delta-wing supersonic interceptor prototype developed and flown in Egypt in 1964.',
    aircraftId: 'helwan-ha-300',
  },
  {
    id: 'arab-1980',
    year: '1980s–2026',
    countryAr: 'الإمارات / قطر / السعودية / الأردن / المغرب',
    countryEn: 'UAE / Qatar / Saudi Arabia / Jordan / Morocco',
    titleAr: 'الأساطيل العربية العالمية ومراكز الصيانة والتصنيع',
    titleEn: 'Global Arab Airline Hubs & Aerospace Manufacturing',
    summaryAr: 'تُشغّل الخطوط السعودية وطيران الإمارات والخطوط القطرية والاتحاد ومصر للطيران والملكية الأردنية والمغربية بعض أحدث أساطيل A350 و787 و777 وA380 عالمياً، إلى جانب مصانع أجزاء الطائرات في الإمارات (ستراتا) والمغرب.',
    summaryEn: 'Flagship Arab carriers operate some of the world’s youngest A350, 787, 777, and A380 fleets alongside precision aerostructure factories in the UAE (Strata) and Morocco.',
  },
  {
    id: 'arab-2017',
    year: '2017',
    countryAr: 'الإمارات العربية المتحدة',
    countryEn: 'United Arab Emirates',
    titleAr: 'طائرة كاليدوس B-250 للتدريب والدعم',
    titleEn: 'Calidus B-250 Trainer & Light Aircraft',
    summaryAr: 'أول طائرة متقدمة تُطوَّر وتُعرض باسم شركة عربية من ألياف الكربون الكاملة (عرضت في معرض دبي للطيران).',
    summaryEn: 'Full carbon-fiber turboprop trainer and multi-mission platform developed for the UAE aerospace sector.',
    aircraftId: 'calidus-b250',
  },
];

export const ARAB_AIRLINES_FLEETS: ArabAirlineProfile[] = [
  {
    id: 'egyptair',
    nameAr: 'مصر للطيران',
    nameEn: 'EgyptAir',
    foundedYear: 1932,
    countryAr: 'مصر',
    countryEn: 'Egypt',
    hubAr: 'القاهرة (CAI)',
    hubEn: 'Cairo (CAI)',
    fleetHighlights: ['Boeing 787-9', 'Boeing 777-300ER', 'Airbus A320neo', 'Airbus A220-300'],
    noteAr: 'أقدم ناقل جوي في الشرق الأوسط وإفريقيا وسابع شركة طيران تأسست في العالم.',
    noteEn: 'Oldest airline in MENA and seventh airline founded worldwide.',
    websiteUrl: 'https://www.egyptair.com/',
  },
  {
    id: 'mea',
    nameAr: 'طيران الشرق الأوسط (MEA)',
    nameEn: 'Middle East Airlines',
    foundedYear: 1945,
    countryAr: 'لبنان',
    countryEn: 'Lebanon',
    hubAr: 'بيروت (BEY)',
    hubEn: 'Beirut (BEY)',
    fleetHighlights: ['Airbus A330-200', 'Airbus A321neo', 'Airbus A320'],
    noteAr: 'ناقل عريق ربط المشرق العربي بأوروبا وإفريقيا، وشغّل تاريخياً طائرة كوميت 4 و707.',
    noteEn: 'Historic carrier linking the Levant with Europe and Africa; former operator of the Comet 4 and 707.',
    websiteUrl: 'https://www.mea.com.lb/',
  },
  {
    id: 'saudia',
    nameAr: 'الخطوط السعودية',
    nameEn: 'Saudia',
    foundedYear: 1945,
    countryAr: 'المملكة العربية السعودية',
    countryEn: 'Saudi Arabia',
    hubAr: 'جدة / الرياض (JED / RUH)',
    hubEn: 'Jeddah / Riyadh (JED / RUH)',
    fleetHighlights: ['Boeing 787', 'Boeing 777-300ER', 'Airbus A320neo', 'Airbus A330'],
    noteAr: 'إحدى أكبر شركات الطيران في المنطقة وتاريخياً مشغل بارز لطائرات L-1011 و747 وA300.',
    noteEn: 'Major regional flagship historically known for its L-1011 TriStar, 747, and A300 fleets.',
    websiteUrl: 'https://www.saudia.com/',
  },
  {
    id: 'kuwait-airways',
    nameAr: 'الخطوط الجوية الكويتية',
    nameEn: 'Kuwait Airways',
    foundedYear: 1954,
    countryAr: 'الكويت',
    countryEn: 'Kuwait',
    hubAr: 'الكويت (KWI)',
    hubEn: 'Kuwait City (KWI)',
    fleetHighlights: ['Boeing 777-300ER', 'Airbus A330neo', 'Airbus A320neo'],
    noteAr: 'أول ناقل وطني في منطقة الخليج العربي ومن أقدم شركات الطيران العربية.',
    noteEn: 'The first national airline founded in the Gulf region.',
    websiteUrl: 'https://www.kuwaitairways.com/',
  },
  {
    id: 'royal-air-maroc',
    nameAr: 'الخطوط الملكية المغربية',
    nameEn: 'Royal Air Maroc',
    foundedYear: 1957,
    countryAr: 'المغرب',
    countryEn: 'Morocco',
    hubAr: 'الدار البيضاء (CMN)',
    hubEn: 'Casablanca (CMN)',
    fleetHighlights: ['Boeing 787', 'Boeing 737 MAX', 'Embraer E190'],
    noteAr: 'محور استراتيجي يربط إفريقيا بأوروبا والأمريكتين عبر الدار البيضاء.',
    noteEn: 'Strategic hub carrier connecting Africa with Europe and the Americas via Casablanca.',
    websiteUrl: 'https://www.royalairmaroc.com/',
  },
  {
    id: 'royal-jordanian',
    nameAr: 'الملكية الأردنية',
    nameEn: 'Royal Jordanian',
    foundedYear: 1963,
    countryAr: 'الأردن',
    countryEn: 'Jordan',
    hubAr: 'عمّان (AMM)',
    hubEn: 'Amman (AMM)',
    fleetHighlights: ['Boeing 787-8', 'Embraer E195-E2', 'Airbus A320neo'],
    noteAr: 'رائدة في ربط عمّان عالمياً ومن أوائل المشغلين العرب لطائرة 787 وE2.',
    noteEn: 'Flagship carrier connecting Amman globally and an early Arab adopter of the 787 and E195-E2.',
    websiteUrl: 'https://www.rj.com/',
  },
  {
    id: 'emirates',
    nameAr: 'طيران الإمارات',
    nameEn: 'Emirates',
    foundedYear: 1985,
    countryAr: 'الإمارات العربية المتحدة',
    countryEn: 'United Arab Emirates',
    hubAr: 'دبي (DXB)',
    hubEn: 'Dubai (DXB)',
    fleetHighlights: ['Airbus A380-800', 'Boeing 777-300ER', 'Airbus A350-900'],
    noteAr: 'أكبر مشغّل لطائرات A380 و777 في العالم ومحور رئيسي للسفر عابر القارات.',
    noteEn: 'World’s largest operator of the Airbus A380 and Boeing 777 long-haul wide-body fleets.',
    websiteUrl: 'https://www.emirates.com/',
  },
  {
    id: 'qatar-airways',
    nameAr: 'الخطوط الجوية القطرية',
    nameEn: 'Qatar Airways',
    foundedYear: 1993,
    countryAr: 'قطر',
    countryEn: 'Qatar',
    hubAr: 'الدوحة (DOH)',
    hubEn: 'Doha (DOH)',
    fleetHighlights: ['Airbus A350-1000', 'Boeing 787-9', 'Boeing 777-300ER', 'Airbus A380'],
    noteAr: 'أحد أحدث الأساطيل عريضة البدن عالمياً ومن أوائل مشغلي عائلة إيرباص A350-1000.',
    noteEn: 'Operates one of the youngest wide-body fleets globally and launch customer for the A350-1000.',
    websiteUrl: 'https://www.qatarairways.com/',
  },
  {
    id: 'etihad',
    nameAr: 'الاتحاد للطيران',
    nameEn: 'Etihad Airways',
    foundedYear: 2003,
    countryAr: 'الإمارات العربية المتحدة',
    countryEn: 'United Arab Emirates',
    hubAr: 'أبوظبي (AUH)',
    hubEn: 'Abu Dhabi (AUH)',
    fleetHighlights: ['Airbus A350-1000', 'Boeing 787-9', 'Boeing 787-10', 'Airbus A380'],
    noteAr: 'الناقل الوطني للإمارات من أبوظبي بأسطول عالي الكفاءة للرحلات الطويلة.',
    noteEn: 'National carrier of the UAE based in Abu Dhabi operating a high-efficiency wide-body fleet.',
    websiteUrl: 'https://www.etihad.com/',
  },
  {
    id: 'riyadh-air',
    nameAr: 'طيران الرياض',
    nameEn: 'Riyadh Air',
    foundedYear: 2023,
    countryAr: 'المملكة العربية السعودية',
    countryEn: 'Saudi Arabia',
    hubAr: 'الرياض (RUH)',
    hubEn: 'Riyadh (RUH)',
    fleetHighlights: ['Boeing 787-9', 'Airbus A321neo'],
    noteAr: 'الناقل السعودي الجديد الذي يستهدف ربط العاصمة الرياض بأكثر من 100 وجهة عالمية بحلول 2030.',
    noteEn: 'Next-generation Saudi carrier designed to link Riyadh with over 100 destinations worldwide by 2030.',
    websiteUrl: 'https://www.riyadhair.com/',
  },
];
