// Static reference data + deterministic demo seed

export const TYPES = [
  { id: 'broiler', icon: '🍗', color: '#e4572e', fields: ['capacity', 'cycles', 'chicks', 'mortality'], ops: ['intake', 'vaccine_day1', 'rearing', 'feed', 'sale_request', 'sale_contract', 'final_inspection'], checks: ['ck_density'] },
  { id: 'layer', icon: '🥚', color: '#f0a202', fields: ['hens', 'dailyEggs', 'birdAge'], ops: ['intake', 'vaccine_day1', 'rearing', 'feed', 'egg_production', 'sale_request', 'final_inspection'], checks: ['ck_eggstore', 'ck_density'] },
  { id: 'pullet', icon: '🐣', color: '#d4b106', fields: ['chicks', 'rearingDays', 'destination'], ops: ['intake', 'vaccine_day1', 'rearing', 'feed', 'transfer', 'final_inspection'], checks: ['ck_density'] },
  { id: 'breeder', icon: '🐔', color: '#8e5bd6', fields: ['mothers', 'productType', 'hatchingEggs'], ops: ['intake', 'vaccine_day1', 'rearing', 'feed', 'hatching_eggs', 'sale_request', 'final_inspection'], checks: ['ck_density', 'ck_eggstore'] },
  { id: 'hatchery', icon: '🐥', color: '#2a9d8f', fields: ['incubator', 'eggsSet', 'chicksOut'], ops: ['eggs_receive', 'incubation', 'hatch_record', 'vet_check', 'chick_sale'], checks: ['ck_incubator'] },
  { id: 'feed', icon: '🌾', color: '#5c8a2f', fields: ['tph', 'formula'], ops: ['raw_materials', 'production', 'lab_test', 'sale_request'], checks: ['ck_rawstore', 'ck_labtests'] },
  { id: 'grandparent', icon: '🧬', color: '#3d5a80', fields: ['grandparents', 'breed', 'source'], ops: ['intake', 'vaccine_day1', 'rearing', 'feed', 'hatching_eggs', 'sale_request', 'final_inspection'], checks: ['ck_density', 'ck_quarantine'] },
  { id: 'import', icon: '🚚', color: '#1d7fc4', fields: ['goods', 'quantity', 'country'], ops: ['import_request', 'customs_docs', 'vet_check', 'release', 'distribution'], checks: ['ck_customs', 'ck_quarantine'] },
  { id: 'lab', icon: '🔬', color: '#c03a76', fields: ['tests', 'devices'], ops: ['sample_receive', 'testing', 'result_issue'], checks: ['ck_calibration'] },
  { id: 'slaughter', icon: '🏭', color: '#7a4b2a', fields: ['dailySlaughter', 'source'], ops: ['bird_receive', 'vet_check', 'slaughter_record', 'fresh_sale'], checks: ['ck_coldchain', 'ck_vetpresence'] },
];
export const typeById = id => TYPES.find(t => t.id === id);
export const BASE_CHECKS = ['ck_location', 'ck_distance', 'ck_structure', 'ck_ventilation', 'ck_water', 'ck_biosecurity', 'ck_waste', 'ck_records', 'ck_staff'];
export const CONSTRUCTION_STEPS = ['initial_license', 'initial_inspection', 'construction_inspection', 'final_license'];
// steps that need ministry approval → create a queue request
export const APPROVAL_STEPS = { intake: 'chick_intake', sale_request: 'sale', import_request: 'import' };
// stages each request kind passes through, in order
export const REQUEST_FLOW = {
  new_project: ['inspection', 'planning', 'licensing'],
  construction_inspection: ['inspection'],
  final_inspection: ['inspection'],
  final_license: ['inspection', 'vet', 'planning', 'licensing'],
  chick_intake: ['vet'],
  sale: ['inspection', 'vet'],
  import: ['vet', 'licensing'],
};
export const STEP_REF = {
  construction_inspection: { phase: 'construction', step: 'construction_inspection' },
  final_license: { phase: 'construction', step: 'final_license' },
  chick_intake: { phase: 'operation', step: 'intake' },
  sale: { phase: 'operation', step: 'sale_request' },
  final_inspection: { phase: 'operation', step: 'final_inspection' },
  import: { phase: 'operation', step: 'import_request' },
};
export const DEPT_ROLE = { inspection: ['inspector', 'freelancer'], vet: ['vet'], planning: ['planning'], licensing: ['licensing'] };

export const REGIONS = [
  { id: 'sul', name: { ku: 'سلێمانی', ar: 'السليمانية', en: 'Sulaimani' }, c: [35.5613, 45.4373] },
  { id: 'tan', name: { ku: 'تانجەرۆ', ar: 'تانجرو', en: 'Tanjaro' }, c: [35.495, 45.365] },
  { id: 'baz', name: { ku: 'بازیان', ar: 'بازيان', en: 'Bazyan' }, c: [35.60, 45.14] },
  { id: 'cham', name: { ku: 'چەمچەماڵ', ar: 'جمجمال', en: 'Chamchamal' }, c: [35.53, 44.83] },
  { id: 'duk', name: { ku: 'دوکان', ar: 'دوكان', en: 'Dukan' }, c: [35.954, 44.953] },
  { id: 'ran', name: { ku: 'ڕانیە', ar: 'رانية', en: 'Ranya' }, c: [36.255, 44.883] },
  { id: 'qal', name: { ku: 'قەڵادزێ', ar: 'قلعة دزة', en: 'Qaladze' }, c: [36.183, 45.12] },
  { id: 'maw', name: { ku: 'ماوەت', ar: 'ماوت', en: 'Mawat' }, c: [35.90, 45.41] },
  { id: 'sha', name: { ku: 'شارباژێڕ', ar: 'شارباجير', en: 'Sharbazher' }, c: [35.72, 45.57] },
  { id: 'pen', name: { ku: 'پێنجوێن', ar: 'بنجوين', en: 'Penjwen' }, c: [35.62, 45.94] },
  { id: 'arb', name: { ku: 'عەربەت', ar: 'عربت', en: 'Arbat' }, c: [35.42, 45.58] },
  { id: 'sid', name: { ku: 'سیدسادق', ar: 'سيد صادق', en: 'Said Sadiq' }, c: [35.354, 45.866] },
  { id: 'qar', name: { ku: 'قەرەداغ', ar: 'قرداغ', en: 'Qaradagh' }, c: [35.31, 45.39] },
  { id: 'dar', name: { ku: 'دەربەندیخان', ar: 'دربندخان', en: 'Darbandikhan' }, c: [35.113, 45.70] },
  { id: 'kal', name: { ku: 'کەلار', ar: 'كلار', en: 'Kalar' }, c: [34.63, 45.32] },
];
export const regionById = id => REGIONS.find(r => r.id === id);

export const USERS = [
  { id: 'u_owner', role: 'owner', name: { ku: 'کاروان ئەحمەد', ar: 'كاروان أحمد', en: 'Karwan Ahmed' }, phone: '0770 123 4567', initials: 'ک.ئ' },
  { id: 'u_staff', role: 'staff', name: { ku: 'ڕێبین عومەر', ar: 'ريبين عمر', en: 'Rebin Omar' }, phone: '0750 222 3344', initials: 'ڕ.ع' },
  { id: 'u_insp', role: 'inspector', name: { ku: 'ئاراس جەلال', ar: 'آراس جلال', en: 'Aras Jalal' }, phone: '0770 555 1122', initials: 'ئ.ج' },
  { id: 'u_free', role: 'freelancer', name: { ku: 'شیلان عەلی', ar: 'شيلان علي', en: 'Shilan Ali' }, phone: '0751 909 1010', initials: 'ش.ع' },
  { id: 'u_lic', role: 'licensing', name: { ku: 'دانا محەمەد', ar: 'دانا محمد', en: 'Dana Mohammed' }, phone: '0770 444 8899', initials: 'د.م' },
  { id: 'u_vet', role: 'vet', name: { ku: 'د. ژیلا حسێن', ar: 'د. جيلا حسين', en: 'Dr. Zhila Hussein' }, phone: '0750 777 6655', initials: 'ژ.ح' },
  { id: 'u_plan', role: 'planning', name: { ku: 'هێمن کەریم', ar: 'هيمن كريم', en: 'Hemin Karim' }, phone: '0771 333 2211', initials: 'ه.ک' },
];
export const userById = id => USERS.find(u => u.id === id);

export const BREEDS = ['Ross 308', 'Cobb 500', 'Arbor Acres', 'Hubbard', 'Lohmann Brown', 'Hy-Line W-36', 'ISA Brown'];
export const VACCINES = ['Newcastle (ND)', 'IB (برۆنکایتس)', 'Gumboro (IBD)', 'Marek', 'AI H9', 'Coryza'];
export const COUNTRIES = [{ ku: 'تورکیا', ar: 'تركيا', en: 'Turkey' }, { ku: 'ئێران', ar: 'إيران', en: 'Iran' }, { ku: 'هۆڵەندا', ar: 'هولندا', en: 'Netherlands' }, { ku: 'ئوردن', ar: 'الأردن', en: 'Jordan' }, { ku: 'بەرازیل', ar: 'البرازيل', en: 'Brazil' }];

export const LESSONS = [
  { id: 'l1', mins: 4, title: { ku: 'ناساندنی سیستەم و هەژمارەکان', ar: 'التعريف بالنظام والحسابات', en: 'System & accounts overview' },
    slides: [{ ku: 'سیستەمی پەلەوەری سلێمانی هەموو پڕۆژەکان لە یەک شوێندا کۆدەکاتەوە.', ar: 'يجمع النظام جميع المشاريع في مكان واحد.', en: 'The system brings every project into one place.' }, { ku: 'هەر بەکارهێنەرێک ڕۆڵ و دەسەڵاتی تایبەتی خۆی هەیە.', ar: 'لكل مستخدم دور وصلاحيات خاصة.', en: 'Each user has their own role and permissions.' }, { ku: 'هەموو کردارێک بە ناو و کاتەوە تۆمار دەکرێت.', ar: 'كل إجراء يُسجل بالاسم والوقت.', en: 'Every action is logged with name and time.' }] },
  { id: 'l2', mins: 6, title: { ku: 'جۆرەکانی پڕۆژە و قۆناغەکان', ar: 'أنواع المشاريع والمراحل', en: 'Project types & phases' },
    slides: [{ ku: 'دە جۆری پڕۆژە هەیە، هەریەکە فۆرم و لیستی کەشفی خۆی هەیە.', ar: 'عشرة أنواع من المشاريع لكل منها نموذج وقائمة كشف.', en: 'Ten project types, each with its own form and checklist.' }, { ku: 'قۆناغی دروستکردن: مۆڵەتی سەرەتایی تا مۆڵەتی کۆتایی.', ar: 'مرحلة الإنشاء: من الترخيص الأولي إلى النهائي.', en: 'Construction: from initial to final license.' }, { ku: 'قۆناغی کارکردن بۆ هەر خولێک دووبارە دەبێتەوە.', ar: 'مرحلة التشغيل تتكرر لكل دورة.', en: 'The operation phase repeats every cycle.' }] },
  { id: 'l3', mins: 5, title: { ku: 'ئەنجامدانی کەشفی مەیدانی', ar: 'إجراء الكشف الميداني', en: 'Running a field inspection' },
    slides: [{ ku: 'لیستی کەشف بەپێی جۆری پڕۆژە دەگۆڕێت.', ar: 'تتغير قائمة الكشف حسب نوع المشروع.', en: 'The checklist changes with the project type.' }, { ku: 'هەر بڕگەیەک: دەرچوو، دەرنەچوو یان نییە + تێبینی.', ar: 'كل بند: ناجح، راسب أو لا ينطبق + ملاحظة.', en: 'Each item: pass, fail or N/A plus a note.' }, { ku: 'لە کۆتاییدا ڕاسپاردە بنووسە و واژۆ بکە.', ar: 'في النهاية اكتب التوصية ووقّع.', en: 'Finish with a recommendation and your signature.' }] },
  { id: 'l4', mins: 4, title: { ku: 'وێنە و ڤیدیۆ بە کات و GPS', ar: 'الصور والفيديو مع الوقت وGPS', en: 'Photos & video with time and GPS' },
    slides: [{ ku: 'وێنەکان ڕاستەوخۆ لە کامێرای مۆبایلەوە دەگیرێن.', ar: 'تُلتقط الصور مباشرة من كاميرا الهاتف.', en: 'Photos are taken straight from the phone camera.' }, { ku: 'سیستەم کات و شوێنی GPS بە شێوەیەکی ئۆتۆماتیکی دادەنێت.', ar: 'يضيف النظام الوقت وموقع GPS تلقائياً.', en: 'The system stamps time and GPS automatically.' }, { ku: 'دوای تۆمارکردن بەڵگەکان ناگۆڕدرێن.', ar: 'لا يمكن تعديل الأدلة بعد التسجيل.', en: 'Evidence cannot be changed once recorded.' }] },
  { id: 'l5', mins: 5, title: { ku: 'جوجکە، ڤاکسین، دەرمان و ئالیک', ar: 'الأفراخ واللقاحات والأدوية والعلف', en: 'Chicks, vaccines, medicine & feed' },
    slides: [{ ku: 'جوجکە تەنها لە سەرچاوە تۆمارکراوەکانەوە وەردەگیرێت.', ar: 'تُستلم الأفراخ من المصادر المسجلة فقط.', en: 'Chicks only come from registered sources.' }, { ku: 'لیستی ڤاکسینی یەکەم ڕۆژ پێویستە.', ar: 'قائمة لقاحات اليوم الأول إلزامية.', en: 'The day-one vaccine list is mandatory.' }, { ku: 'ئالیک لە کارگە تۆمارکراوەکان دەکڕدرێت.', ar: 'يُشترى العلف من المعامل المسجلة.', en: 'Feed is bought from registered mills.' }] },
  { id: 'l6', mins: 3, title: { ku: 'فرۆشتن، فحص و کەشفی کۆتایی', ar: 'البيع والفحص والكشف النهائي', en: 'Sales, checks & final inspection' },
    slides: [{ ku: 'پێش فرۆشتن ڤێتێرنەری فحص دەکات.', ar: 'يجري البيطري فحصاً قبل البيع.', en: 'The vet runs a check before sale.' }, { ku: 'گرێبەستی فرۆشتن لەگەڵ سەربڕخانە یان بازرگان تۆمار دەکرێت.', ar: 'يُسجل عقد البيع مع المجزرة أو التاجر.', en: 'The sale contract with slaughterhouse or trader is recorded.' }, { ku: 'کەشفی کۆتایی خولەکە دادەخات.', ar: 'الكشف النهائي يغلق الدورة.', en: 'The final inspection closes the cycle.' }] },
];

export const QUIZ = [
  { q: { ku: 'جوجکە لە کوێوە دەکرێت وەربگیرێت؟', ar: 'من أين يمكن استلام الأفراخ؟', en: 'Where may chicks be sourced from?' }, a: [{ ku: 'هەر بازاڕێک', ar: 'أي سوق', en: 'Any market' }, { ku: 'هەڵهێنەر یان هاوردەکاری تۆمارکراو لە سیستەم', ar: 'مفقس أو مستورد مسجل في النظام', en: 'A hatchery or importer registered in the system' }, { ku: 'هەر کێڵگەیەکی دراوسێ', ar: 'أي مزرعة مجاورة', en: 'Any neighbouring farm' }], c: 1 },
  { q: { ku: 'دوای تۆمارکردنی بەڵگە چی ڕوودەدات؟', ar: 'ماذا يحدث بعد تسجيل الدليل؟', en: 'What happens after evidence is recorded?' }, a: [{ ku: 'دەکرێت بسڕدرێتەوە', ar: 'يمكن حذفه', en: 'It can be deleted' }, { ku: 'قوفڵ دەکرێت و ناگۆڕدرێت', ar: 'يُقفل ولا يتغير', en: 'It is locked and cannot change' }, { ku: 'دوای مانگێک دەسڕێتەوە', ar: 'يُحذف بعد شهر', en: 'It expires after a month' }], c: 1 },
  { q: { ku: 'چەند جۆری پڕۆژە لە سیستەمدا هەیە؟', ar: 'كم نوعاً من المشاريع في النظام؟', en: 'How many project types does the system cover?' }, a: [{ ku: '٥', ar: '٥', en: '5' }, { ku: '٨', ar: '٨', en: '8' }, { ku: '١٠', ar: '١٠', en: '10' }], c: 2 },
  { q: { ku: 'کام بەش ڕەزامەندیی ڤاکسین و فحصی پێش فرۆشتن دەدات؟', ar: 'أي قسم يوافق على اللقاحات والفحص قبل البيع؟', en: 'Which department approves vaccines and pre-sale checks?' }, a: [{ ku: 'پلاندانان', ar: 'التخطيط', en: 'Planning' }, { ku: 'ڤێتێرنەری', ar: 'البيطرة', en: 'Veterinary' }, { ku: 'مۆڵەتدان', ar: 'الترخيص', en: 'Licensing' }], c: 1 },
  { q: { ku: 'یەکەم هەنگاوی قۆناغی دروستکردن چییە؟', ar: 'ما هي أول خطوة في مرحلة الإنشاء؟', en: 'What is the first step of the construction phase?' }, a: [{ ku: 'مۆڵەتی سەرەتایی و کردنەوەی هەژمار', ar: 'الترخيص الأولي وفتح الحساب', en: 'Initial license & account opening' }, { ku: 'فرۆشتن', ar: 'البيع', en: 'Sales' }, { ku: 'کڕینی ئالیک', ar: 'شراء العلف', en: 'Buying feed' }], c: 0 },
  { q: { ku: 'کەی خاوەنی پڕۆژە ئاگادار دەکرێتەوە؟', ar: 'متى يُبلَّغ صاحب المشروع؟', en: 'When is the project owner notified?' }, a: [{ ku: 'هەرگیز', ar: 'أبداً', en: 'Never' }, { ku: 'تەنها لە کۆتایی ساڵ', ar: 'فقط في نهاية السنة', en: 'Only at year end' }, { ku: 'لە هەر قۆناغێکدا بە SMS و لەناو سیستەم', ar: 'في كل مرحلة عبر SMS والنظام', en: 'At every stage via SMS and in-app' }], c: 2 },
  { q: { ku: 'پشکنینی دووری لە ناوچەی نیشتەجێبوون ئەرکی کێیە؟', ar: 'فحص المسافة عن السكن مسؤولية من؟', en: 'Who checks distance from housing?' }, a: [{ ku: 'پلاندانان', ar: 'التخطيط', en: 'Planning' }, { ku: 'خاوەنی پڕۆژە', ar: 'صاحب المشروع', en: 'Project owner' }, { ku: 'تاقیگە', ar: 'المختبر', en: 'Laboratory' }], c: 0 },
  { q: { ku: 'نمرەی دەرچوون لە تاقیکردنەوە چەندە؟', ar: 'ما درجة النجاح في الاختبار؟', en: 'What is the pass mark?' }, a: [{ ku: '٥٠٪', ar: '٥٠٪', en: '50%' }, { ku: '٧٠٪', ar: '٧٠٪', en: '70%' }, { ku: '١٠٠٪', ar: '١٠٠٪', en: '100%' }], c: 1 },
];

// ---------- seed ----------
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

const FIRST = [['ئازاد', 'آزاد', 'Azad'], ['سیروان', 'سيروان', 'Sirwan'], ['هاوڕێ', 'هاوري', 'Hawre'], ['بەختیار', 'بختيار', 'Bakhtiyar'], ['سامان', 'سامان', 'Saman'], ['نەوزاد', 'نوزاد', 'Nawzad'], ['شوان', 'شوان', 'Shwan'], ['ڕزگار', 'رزگار', 'Rizgar'], ['هەڤاڵ', 'هڤال', 'Haval'], ['کۆسرەت', 'كوسرت', 'Kosrat'], ['گۆران', 'كوران', 'Goran'], ['دلێر', 'دلير', 'Dler'], ['ئاسۆ', 'آسو', 'Aso'], ['پەیمان', 'بيمان', 'Payman'], ['ڤیان', 'فيان', 'Vian'], ['نیگار', 'نكار', 'Nigar']];
const LAST = [['ڕەشید', 'رشيد', 'Rashid'], ['مەحمود', 'محمود', 'Mahmood'], ['قادر', 'قادر', 'Qadir'], ['فەرەج', 'فرج', 'Faraj'], ['عەزیز', 'عزيز', 'Aziz'], ['سەعید', 'سعيد', 'Saeed'], ['کەریم', 'كريم', 'Karim'], ['حەسەن', 'حسن', 'Hassan']];
const COMPANY = [['ئاسمان', 'آسمان', 'Asman'], ['زاگرۆس', 'زاكروس', 'Zagros'], ['گوڵان', 'كولان', 'Gulan'], ['ڕاسان', 'راسان', 'Rasan'], ['نەورۆز', 'نوروز', 'Newroz'], ['ئاشتی', 'آشتي', 'Ashti'], ['کوردستان', 'كردستان', 'Kurdistan'], ['هەورامان', 'هورامان', 'Hawraman'], ['سەرچنار', 'سرچنار', 'Sarchinar'], ['گۆیژە', 'كويژة', 'Goyzha']];
const kindWord = {
  broiler: ['کێڵگەی گۆشتی', 'مزرعة لحم', 'Broiler Farm'], layer: ['کێڵگەی هێلکەی', 'مزرعة بيض', 'Layer Farm'], pullet: ['کێڵگەی بەخێوکردنی', 'مزرعة تربية', 'Pullet Farm'],
  breeder: ['کێڵگەی دایکانەی', 'مزرعة أمهات', 'Breeder Farm'], hatchery: ['هەڵهێنەری', 'مفقس', 'Hatchery'], feed: ['کارگەی ئالیکی', 'معمل أعلاف', 'Feed Mill'],
  grandparent: ['پڕۆژەی داپیرەی', 'مشروع جدات', 'Grandparent Farm'], import: ['کۆمپانیای', 'شركة', 'Trading Co.'], lab: ['تاقیگەی', 'مختبر', 'Lab'], slaughter: ['سەربڕخانەی', 'مجزرة', 'Slaughterhouse'],
};
const TYPE_COUNTS = { broiler: 22, layer: 9, pullet: 5, breeder: 5, hatchery: 6, feed: 6, grandparent: 2, import: 5, lab: 4, slaughter: 6 };

function L3(a, b, c) { return { ku: a, ar: b, en: c }; }

export function buildSeed() {
  const r = rng(20261202);
  const pick = arr => arr[Math.floor(r() * arr.length)];
  const int = (a, b) => Math.round(a + r() * (b - a));
  const now = Date.now();
  const DAY = 86400000;
  const projects = [];
  let n = 0;
  const counters = {};
  for (const [type, cnt] of Object.entries(TYPE_COUNTS)) {
    for (let i = 0; i < cnt; i++) {
      n++;
      const reg = type === 'broiler' && i < 6 ? REGIONS[[1, 2, 0, 10, 3, 12][i]] : pick(REGIONS);
      counters[reg.id + type] = (counters[reg.id + type] || 0) + 1;
      const k = kindWord[type];
      const comp = pick(COMPANY);
      const useRegion = ['broiler', 'layer', 'pullet', 'breeder'].includes(type) && r() < 0.6;
      const name = useRegion
        ? L3(`${k[0]} ${reg.name.ku} ${num3(counters[reg.id + type], 'ku')}`, `${k[1]} ${reg.name.ar} ${num3(counters[reg.id + type], 'ar')}`, `${reg.name.en} ${k[2]} ${counters[reg.id + type]}`)
        : L3(`${k[0]} ${comp[0]}`, `${k[1]} ${comp[1]}`, `${comp[2]} ${k[2]}`);
      const f = pick(FIRST), l = pick(LAST);
      const ownerName = L3(`${f[0]} ${l[0]}`, `${f[1]} ${l[1]}`, `${f[2]} ${l[2]}`);
      const roll = r();
      let status = roll < 0.68 ? 'licensed' : roll < 0.8 ? 'construction' : roll < 0.92 ? 'review' : 'violation';
      const p = {
        id: 'P' + String(1000 + n),
        type, name, ownerName, ownerId: null,
        region: reg.id,
        lat: +(reg.c[0] + (r() - 0.5) * 0.16).toFixed(5),
        lng: +(reg.c[1] + (r() - 0.5) * 0.2).toFixed(5),
        status,
        createdAt: now - int(60, 900) * DAY,
        licenseNo: null,
        data: genFields(type, r, int, pick),
        supervisors: [],
        docs: { doc_id: true, doc_deed: true, doc_plan: true, doc_env: r() < 0.8 },
        construction: {}, cycles: [], seed360: int(1, 99999),
        lastInspection: now - int(3, 120) * DAY,
      };
      projects.push(p);
    }
  }
  // owner's showcase projects
  const owned = [projects[0], projects[1], projects[TYPE_COUNTS.broiler + 2], projects[TYPE_COUNTS.broiler + TYPE_COUNTS.layer + TYPE_COUNTS.pullet + TYPE_COUNTS.breeder + 1], projects[TYPE_COUNTS.broiler + TYPE_COUNTS.layer + TYPE_COUNTS.pullet + TYPE_COUNTS.breeder + TYPE_COUNTS.hatchery + 1]];
  const owner = userById('u_owner');
  owned.forEach(p => { p.ownerId = owner.id; p.ownerName = owner.name; p.supervisors = ['u_staff']; });
  owned[0].status = 'licensed'; owned[0].name = L3('کێڵگەی گۆشتی تانجەرۆ ١', 'مزرعة لحم تانجرو ١', 'Tanjaro Broiler Farm 1'); owned[0].data.capacity = 40000; owned[0].data.cycles = 6;
  owned[1].status = 'licensed'; owned[1].name = L3('کێڵگەی گۆشتی بازیان', 'مزرعة لحم بازيان', 'Bazyan Broiler Farm');
  owned[2].status = 'construction';
  owned[3].status = 'licensed';
  owned[4].status = 'review';

  // construction + cycles state
  for (const p of projects) {
    const t = typeById(p.type);
    const base = p.createdAt;
    const mk = (stepIdx, ok = true) => ({ status: ok ? 'done' : 'current', records: ok ? [sealedSeed(p, base + (stepIdx + 1) * 9 * DAY, stepIdx, r)] : [] });
    if (p.status === 'licensed' || p.status === 'violation') {
      CONSTRUCTION_STEPS.forEach((s, i) => p.construction[s] = mk(i));
      p.licenseNo = `SUL-${p.type.slice(0, 3).toUpperCase()}-${2000 + int(100, 999)}`;
      // a cycle in progress
      const curIdx = int(0, t.ops.length - 1);
      const cyc = { no: int(1, 18), startedAt: now - int(5, 40) * DAY, steps: {} };
      t.ops.forEach((s, i) => {
        cyc.steps[s] = i < curIdx ? { status: 'done', records: [sealedSeed(p, cyc.startedAt + i * 4 * DAY, i + 4, r)] } : i === curIdx ? { status: 'current', records: [] } : { status: 'pending', records: [] };
      });
      p.cycles.push(cyc);
    } else if (p.status === 'construction') {
      const cur = int(1, 3);
      CONSTRUCTION_STEPS.forEach((s, i) => p.construction[s] = i < cur ? mk(i) : i === cur ? { status: 'current', records: [] } : { status: 'pending', records: [] });
    } else {
      CONSTRUCTION_STEPS.forEach((s, i) => p.construction[s] = { status: i === 0 ? 'current' : 'pending', records: [] });
    }
  }
  // showcase cycle for owner's first farm: matches the PDF screen (cycle 3, rearing current)
  const f = owned[0];
  const t0 = typeById('broiler');
  const cs = now - 24 * DAY;
  f.cycles = [{ no: 3, startedAt: cs, steps: {} }];
  t0.ops.forEach((s, i) => { f.cycles[0].steps[s] = i < 2 ? { status: 'done', records: [] } : i === 2 ? { status: 'current', records: [] } : { status: 'pending', records: [] }; });
  f.cycles[0].steps.intake.records = [{ id: 'R-seed-a', at: cs, by: 'u_owner', role: 'owner', gps: [f.lat, f.lng], data: { breed: 'Ross 308', source: owned[3]?.id, count: 40000 }, media: ['gen:chicks:1', 'gen:barn:2'], note: '', hash: 'a3f9c1e0b77d42e8' }];
  f.cycles[0].steps.vaccine_day1.records = [{ id: 'R-seed-b', at: cs + 3600000 * 5, by: 'u_staff', role: 'staff', gps: [f.lat + 0.0003, f.lng - 0.0002], data: { vaccines: ['Newcastle (ND)', 'IB (برۆنکایتس)', 'Gumboro (IBD)'] }, media: ['gen:vaccine:3'], note: '', hash: '5be20d917c3a08f4' }];
  f.data.chicks = 40000; f.data.mortality = 2.1;

  // requests queue
  const requests = [];
  let rq = 360;
  const kinds = ['final_inspection', 'final_license', 'chick_intake', 'sale', 'final_license', 'chick_intake', 'import', 'new_project', 'sale', 'chick_intake'];
  const pool = projects.filter(p => !owned.includes(p));
  for (let i = 0; i < 26; i++) {
    const p = pool[(i * 7) % pool.length];
    let kind = kinds[i % kinds.length];
    if (p.status === 'review') kind = 'new_project';
    else if (p.status === 'construction') kind = i % 2 ? 'final_license' : 'construction_inspection';
    else if (kind === 'import' && p.type !== 'import') kind = 'chick_intake';
    else if (['new_project', 'final_license'].includes(kind)) kind = 'sale';
    rq += int(1, 4);
    const flow = REQUEST_FLOW[kind];
    const stages = {};
    const doneCount = i < 9 ? flow.length : int(0, flow.length - 1);
    flow.forEach((s, j) => stages[s] = j < doneCount ? 'approved' : j === doneCount ? 'pending' : 'waiting');
    if (i === 3 || i === 11) { stages[flow[Math.min(doneCount, flow.length - 1)]] = 'rejected'; }
    const created = now - int(1, 20) * DAY - int(0, 20) * 3600000;
    requests.push({
      id: `SLM-2026-${String(rq).padStart(4, '0')}`, projectId: p.id, kind, createdAt: created, stages,
      assignedTo: flow[0] === 'inspection' ? (i % 3 === 0 ? 'u_free' : 'u_insp') : null,
      stepRef: STEP_REF[kind],
      history: flow.slice(0, doneCount).map((s, j) => ({ dept: s, decision: 'approved', at: created + (j + 1) * 1.5 * DAY, by: DEPT_ROLE[s][0] })),
    });
  }
  // owner's construction project is waiting on final license
  CONSTRUCTION_STEPS.forEach((st, i) => owned[2].construction[st] = i < 3 ? { status: 'done', records: [sealedSeed(owned[2], now - (40 - i * 10) * DAY, i, r)] } : { status: 'awaiting', records: [] });
  // owner's own requests (one per showcase project)
  const ownReq = [
    { p: owned[4], kind: 'new_project', stages: { inspection: 'pending', planning: 'waiting', licensing: 'waiting' } },
    { p: owned[2], kind: 'final_license', stages: { inspection: 'approved', vet: 'pending', planning: 'waiting', licensing: 'waiting' } },
    { p: owned[0], kind: 'chick_intake', stages: { vet: 'approved' } },
  ];
  ownReq.forEach((o, i) => {
    rq += 3;
    requests.push({ id: `SLM-2026-${String(rq).padStart(4, '0')}`, projectId: o.p.id, kind: o.kind, createdAt: now - (i + 1) * 2.3 * DAY, stages: o.stages, assignedTo: 'u_insp', history: o.stages.inspection === 'approved' ? [{ dept: 'inspection', decision: 'approved', at: now - 2 * DAY, by: 'u_insp' }] : [], stepRef: STEP_REF[o.kind] });
  });
  // make sure every ministry desk has work waiting in the demo
  const forceAt = (req, dept) => {
    const flow = REQUEST_FLOW[req.kind]; const k = flow.indexOf(dept);
    flow.forEach((s, j) => req.stages[s] = j < k ? 'approved' : j === k ? 'pending' : 'waiting');
    req.history = flow.slice(0, k).map((s, j) => ({ dept: s, decision: 'approved', at: req.createdAt + (j + 1) * 1.2 * DAY, by: DEPT_ROLE[s][0] }));
  };
  const open = requests.slice(9).filter(q => !owned.some(o => o.id === q.projectId));
  let lic = 0, plan = 0;
  for (const q of open) {
    const flow = REQUEST_FLOW[q.kind];
    if (flow.includes('planning') && plan < 3 && plan <= lic) { forceAt(q, 'planning'); plan++; }
    else if (flow.includes('licensing') && lic < 3) { forceAt(q, 'licensing'); lic++; }
  }
  requests.sort((a, b) => b.createdAt - a.createdAt);

  const notifications = [
    { id: 'n1', to: 'u_owner', at: now - 2 * 3600000, key: 'n_approved', ref: L3('داخڵکردنی جوجکە — کێڵگەی گۆشتی تانجەرۆ ١', 'إدخال الأفراخ — مزرعة لحم تانجرو ١', 'Chick intake — Tanjaro Broiler Farm 1'), read: false, sms: true },
    { id: 'n2', to: 'u_owner', at: now - 26 * 3600000, key: 'n_step', ref: L3('لیستی ڤاکسینی یەکەم ڕۆژ', 'قائمة لقاحات اليوم الأول', 'Day-one vaccine list'), read: false, sms: true },
    { id: 'n3', to: 'u_owner', at: now - 3 * DAY, key: 'n_approved', ref: L3('کەشفی دروستکردن', 'كشف الإنشاء', 'Construction inspection'), read: true, sms: true },
    { id: 'n4', to: 'u_insp', at: now - 5 * 3600000, key: 'n_assigned', ref: L3('کارگەی ئالیکی بازیان', 'معمل أعلاف بازيان', 'Bazyan Feed Mill'), read: false },
    { id: 'n5', to: 'u_vet', at: now - 1 * 3600000, key: 'n_newRequest', ref: L3('داخڵکردنی جوجکە', 'إدخال الأفراخ', 'Chick intake'), read: false },
    { id: 'n6', to: 'u_lic', at: now - 4 * 3600000, key: 'n_newRequest', ref: L3('مۆڵەتی کۆتایی', 'الترخيص النهائي', 'Final license'), read: false },
    { id: 'n7', to: 'u_plan', at: now - 7 * 3600000, key: 'n_newRequest', ref: L3('تۆمارکردنی پڕۆژەی نوێ', 'تسجيل مشروع جديد', 'New project registration'), read: false },
  ];

  const audit = [];
  const acts = ['a_approve', 'a_inspect', 'a_record_step', 'a_request', 'a_create_project', 'a_login'];
  for (let i = 0; i < 40; i++) {
    const u = pick(USERS);
    const p = pick(projects);
    audit.push({ at: now - i * int(1, 7) * 3600000, user: u.id, role: u.role, action: pick(acts), target: p.name });
  }

  const training = {
    u_insp: { watched: LESSONS.map(l => l.id), cert: { no: 'SP-CERT-2026-0114', at: now - 140 * DAY, score: 88 } },
    u_free: { watched: ['l1', 'l2', 'l3'], cert: null },
  };

  return { v: 4, projects, requests, notifications, audit, training, seq: rq };
}

function num3(n, lang) { return lang === 'en' ? String(n) : String(n).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]); }

function genFields(type, r, int, pick) {
  switch (type) {
    case 'broiler': return { capacity: int(8, 60) * 1000, cycles: int(4, 7), chicks: int(6, 50) * 1000, mortality: +(1 + r() * 4).toFixed(1), area: int(8, 40) * 100 };
    case 'layer': return { hens: int(10, 80) * 1000, dailyEggs: int(8, 70) * 1000, birdAge: int(20, 70), area: int(10, 40) * 100 };
    case 'pullet': return { chicks: int(10, 50) * 1000, rearingDays: int(110, 126), destination: '', area: int(8, 30) * 100 };
    case 'breeder': return { mothers: int(5, 30) * 1000, productType: r() < 0.6 ? 'meat' : 'egg', hatchingEggs: int(20, 140) * 1000 };
    case 'hatchery': return { incubator: int(100, 600) * 1000, eggsSet: int(80, 400) * 1000, chicksOut: int(60, 340) * 1000 };
    case 'feed': return { tph: int(4, 20), formula: pick(['Starter 23%', 'Grower 21%', 'Finisher 19%', 'Layer 17%']) };
    case 'grandparent': return { grandparents: int(3, 12) * 1000, breed: pick(BREEDS.slice(0, 4)), source: pick(['Aviagen UK', 'Cobb-Vantress', 'Hubbard FR']) };
    case 'import': return { goods: pick(['جوجکە / الأفراخ / Chicks', 'هێلکە / البيض / Eggs', 'ئالیک / العلف / Feed', 'دەرمان / الأدوية / Medicine']), quantity: int(50, 900) * 100, country: pick(COUNTRIES).ku };
    case 'lab': return { tests: pick(['PCR, ELISA, Salmonella', 'Aflatoxin, Protein, Moisture', 'ND / AI serology']), devices: int(6, 30) };
    case 'slaughter': return { dailySlaughter: int(5, 40) * 1000, source: '' };
  }
  return {};
}

function sealedSeed(p, at, i, r) {
  const kinds = ['barn', 'site', 'inside', 'chicks', 'vaccine', 'feed', 'truck'];
  return {
    id: 'R' + p.id + '-' + i, at, by: i < 4 ? 'u_insp' : 'u_staff', role: i < 4 ? 'inspector' : 'staff',
    gps: [+(p.lat + (r() - 0.5) * 0.001).toFixed(5), +(p.lng + (r() - 0.5) * 0.001).toFixed(5)],
    data: {}, media: [`gen:${kinds[i % kinds.length]}:${Math.floor(r() * 9)}`], note: '',
    hash: Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0') + Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0'),
  };
}
