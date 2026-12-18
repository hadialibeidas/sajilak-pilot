/* SAJILAK demo data. Every person, clinic, doctor, pharmacy, result and prescription
   below is FICTIONAL and exists only to demonstrate the product. Dates are generated
   relative to the viewer's today so the demo always feels current. */
window.SJ_DATA = (() => {
  const D = (days, hm = '09:00') => { const d = new Date(); d.setHours(...hm.split(':').map(Number), 0, 0); d.setDate(d.getDate() + days); return d.getTime(); };

  const people = [
    { id: 'me', name: { ar: 'ليلى حداد', en: 'Layla Haddad' }, short: { ar: 'ليلى', en: 'Layla' }, age: 42, color: '#1F3A5F', rel: { ar: 'أنا', en: 'Me' },
      blood: 'A+', height: 164, sex: { ar: 'أنثى', en: 'Female' },
      allergies: [{ ar: 'البنسلين (طفح جلدي، 2009)', en: 'Penicillin (rash, 2009)' }],
      conditions: [{ ar: 'سكري من النوع الثاني', en: 'Type 2 diabetes', since: 2021, by: 'd2' }, { ar: 'ارتفاع الكوليسترول', en: 'High cholesterol', since: 2023, by: 'd1' }],
      surgeries: [{ ar: 'استئصال الزائدة الدودية', en: 'Appendectomy', year: 2004 }],
      vaccines: [{ ar: 'الإنفلونزا الموسمية', en: 'Seasonal influenza', when: D(-62) }, { ar: 'الكزاز (معزز)', en: 'Tetanus booster', when: D(-900) }],
      emergency: { name: { ar: 'عمر حداد', en: 'Omar Haddad' }, rel: { ar: 'الزوج', en: 'Husband' }, phone: '+962 7 9555 0142' },
      notes: [{ ar: 'مصابة بالسكري من النوع الثاني: عند التشوش أو التعرّق افحصوا سكر الدم.', en: 'Type 2 diabetes: if confused or sweating, check blood glucose.' }, { ar: 'حساسية من البنسلين: لا تُعطى أي مضاد من عائلة البنسلين.', en: 'Penicillin allergy: do not give any penicillin-class antibiotic.' }] },
    { id: 'f2', name: { ar: 'يوسف حداد', en: 'Yousef Haddad' }, short: { ar: 'يوسف', en: 'Yousef' }, age: 9, color: '#2E5378', rel: { ar: 'ابني', en: 'Son' },
      role: 'guardian', scopes: ['records', 'meds', 'appts', 'labs', 'docs'], blood: 'O+', sex: { ar: 'ذكر', en: 'Male' },
      allergies: [{ ar: 'الفول السوداني', en: 'Peanuts' }], conditions: [{ ar: 'ربو خفيف', en: 'Mild asthma', since: 2022, by: 'd3' }], surgeries: [], vaccines: [] },
    { id: 'f3', name: { ar: 'سلمى خوري', en: 'Salma Khoury' }, short: { ar: 'سلمى', en: 'Salma' }, age: 74, color: '#4A5E7A', rel: { ar: 'أمي', en: 'Mother' },
      role: 'caregiver', scopes: ['meds', 'appts'], blood: 'B+', sex: { ar: 'أنثى', en: 'Female' },
      allergies: [], conditions: [{ ar: 'ارتفاع ضغط الدم', en: 'Hypertension', since: 2015, by: 'd4' }, { ar: 'قصور الغدة الدرقية', en: 'Hypothyroidism', since: 2019, by: 'd1' }], surgeries: [], vaccines: [] },
    { id: 'f4', name: { ar: 'عمر حداد', en: 'Omar Haddad' }, short: { ar: 'عمر', en: 'Omar' }, age: 45, color: '#6B6258', rel: { ar: 'زوجي', en: 'Husband' },
      role: 'shared', scopes: ['appts'], blood: 'O-', sex: { ar: 'ذكر', en: 'Male' }, allergies: [], conditions: [], surgeries: [], vaccines: [] }
  ];

  const doctors = [
    { id: 'd1', name: { ar: 'د. رانيا خوري', en: 'Dr. Rania Khoury' }, spec: 'internal', clinic: { ar: 'عيادة الأرز الصحية', en: 'Cedar Health Clinic' }, city: { ar: 'عمّان', en: 'Amman' }, years: 16, langs: ['ar', 'en'], hue: 205, fee: 30,
      about: { ar: 'طبيبة باطنية تهتم بالرعاية المستمرة للأمراض المزمنة لدى البالغين وكبار السن.', en: 'Internist focused on continuous care for adults and older adults living with long-term conditions.' } },
    { id: 'd2', name: { ar: 'د. سامي ناصر', en: 'Dr. Sami Nasser' }, spec: 'endo', clinic: { ar: 'مركز الواحة للسكري', en: 'Oasis Diabetes Centre' }, city: { ar: 'عمّان', en: 'Amman' }, years: 21, langs: ['ar', 'en', 'fr'], hue: 150, fee: 40,
      about: { ar: 'استشاري غدد صماء وسكري، يعمل مع فريق تثقيف صحي وصيدلي سريري.', en: 'Consultant in endocrinology and diabetes, working with a health-education team and a clinical pharmacist.' } },
    { id: 'd3', name: { ar: 'د. هدى المصري', en: 'Dr. Huda Al-Masri' }, spec: 'peds', clinic: { ar: 'عيادة براعم للأطفال', en: 'Buds Children’s Clinic' }, city: { ar: 'عمّان', en: 'Amman' }, years: 12, langs: ['ar', 'en'], hue: 30, fee: 25,
      about: { ar: 'طبيبة أطفال، تهتم بالربو والحساسية لدى الأطفال.', en: 'Paediatrician with a special interest in childhood asthma and allergy.' } },
    { id: 'd4', name: { ar: 'د. كريم عودة', en: 'Dr. Karim Odeh' }, spec: 'cardio', clinic: { ar: 'مستشفى الضياء', en: 'Al-Diyaa Hospital' }, city: { ar: 'إربد', en: 'Irbid' }, years: 19, langs: ['ar', 'en'], hue: 350, fee: 45,
      about: { ar: 'استشاري قلب، يتابع ارتفاع ضغط الدم وأمراض القلب لدى كبار السن.', en: 'Consultant cardiologist following hypertension and heart conditions in older adults.' } },
    { id: 'd5', name: { ar: 'د. لينا بركات', en: 'Dr. Lina Barakat' }, spec: 'family', clinic: { ar: 'عيادة الحيّ العائلية', en: 'Neighbourhood Family Practice' }, city: { ar: 'الزرقاء', en: 'Zarqa' }, years: 9, langs: ['ar'], hue: 265, fee: 20,
      about: { ar: 'طبيبة أسرة، رعاية أولية لجميع أفراد العائلة.', en: 'Family physician providing primary care for every age in the household.' } },
    { id: 'd6', name: { ar: 'د. باسل حمدان', en: 'Dr. Basel Hamdan' }, spec: 'derm', clinic: { ar: 'عيادة الجلد الحديثة', en: 'Modern Skin Clinic' }, city: { ar: 'عمّان', en: 'Amman' }, years: 14, langs: ['ar', 'en'], hue: 95, fee: 35,
      about: { ar: 'أخصائي أمراض جلدية للبالغين والأطفال.', en: 'Dermatologist for adults and children.' } }
  ];
  const specs = { internal: { ar: 'باطنية', en: 'Internal medicine' }, endo: { ar: 'غدد صماء وسكري', en: 'Endocrinology' }, peds: { ar: 'طب الأطفال', en: 'Paediatrics' }, cardio: { ar: 'قلب', en: 'Cardiology' }, family: { ar: 'طب الأسرة', en: 'Family medicine' }, derm: { ar: 'جلدية', en: 'Dermatology' } };

  const pharmacist = { id: 'ph1', name: { ar: 'الصيدلانية نور صالح', en: 'Noor Saleh, PharmD' }, title: { ar: 'صيدلانية سريرية', en: 'Clinical pharmacist' }, clinic: { ar: 'مركز الواحة للسكري', en: 'Oasis Diabetes Centre' } };

  // instructions are copied from the (fictional) prescription record; the app never writes its own.
  const meds = [
    { id: 'm1', who: 'me', name: 'Metformin', brand: 'Glucophage', strength: '500 mg', form: { ar: 'قرص', en: 'tablet' }, color: '#E4E8EE', ink: '#1F3A5F',
      instr: { ar: 'قرص واحد مرتين يومياً مع الطعام', en: '1 tablet twice daily with food' }, times: ['08:00', '20:00'], by: 'd2', start: D(-420), end: null, left: 38, rx: 'rx1', ingredient: 'metformin hydrochloride', verified: true },
    { id: 'm2', who: 'me', name: 'Atorvastatin', brand: 'Lipitor', strength: '20 mg', form: { ar: 'قرص', en: 'tablet' }, color: '#E3ECE5', ink: '#3D6A9E',
      instr: { ar: 'قرص واحد مساءً', en: '1 tablet in the evening' }, times: ['21:00'], by: 'd1', start: D(-180), end: null, left: 11, rx: 'rx2', ingredient: 'atorvastatin calcium', verified: true },
    { id: 'm3', who: 'me', name: 'Vitamin D3', brand: '', strength: '1000 IU', form: { ar: 'كبسولة', en: 'capsule' }, color: '#F3EEE4', ink: '#4A5E7A',
      instr: { ar: 'كبسولة واحدة صباحاً (أدخلتها بنفسك)', en: '1 capsule in the morning (entered by you)' }, times: ['08:00'], by: null, start: D(-60), end: D(30), left: null, rx: null, ingredient: 'cholecalciferol', verified: false, userEntered: true },
    { id: 'm4', who: 'f3', name: 'Amlodipine', brand: 'Norvasc', strength: '5 mg', form: { ar: 'قرص', en: 'tablet' }, color: '#E4E8EE', ink: '#1F3A5F',
      instr: { ar: 'قرص واحد صباحاً', en: '1 tablet in the morning' }, times: ['09:00'], by: 'd4', start: D(-700), end: null, left: 6, rx: 'rx3', ingredient: 'amlodipine besylate', verified: true },
    { id: 'm5', who: 'f3', name: 'Levothyroxine', brand: 'Euthyrox', strength: '50 mcg', form: { ar: 'قرص', en: 'tablet' }, color: '#E3ECE5', ink: '#3D6A9E',
      instr: { ar: 'قرص واحد على معدة فارغة صباحاً', en: '1 tablet on an empty stomach in the morning' }, times: ['07:00'], by: 'd1', start: D(-1200), end: null, left: 24, rx: 'rx4', ingredient: 'levothyroxine sodium', verified: true },
    { id: 'm6', who: 'f2', name: 'Salbutamol', brand: 'Ventolin', strength: '100 mcg/dose', form: { ar: 'بخاخ', en: 'inhaler' }, color: '#F3EEE4', ink: '#4A5E7A',
      instr: { ar: 'عند الحاجة حسب خطة الربو من الطبيبة', en: 'As needed, per the asthma plan from his doctor' }, times: [], prn: true, by: 'd3', start: D(-300), end: null, left: 140, rx: 'rx5', ingredient: 'salbutamol sulfate', verified: true },
    { id: 'm7', who: 'me', name: 'Azithromycin', brand: 'Zithromax', strength: '250 mg', form: { ar: 'قرص', en: 'tablet' }, color: '#E4E8EE', ink: '#1F3A5F',
      instr: { ar: 'قرص واحد يومياً لمدة 5 أيام', en: '1 tablet daily for 5 days' }, times: ['09:00'], by: 'd5', start: D(-48), end: D(-44), left: 0, rx: null, ingredient: 'azithromycin', verified: true, course: { ar: 'التهاب الجيوب الأنفية', en: 'Sinus infection' } },
    { id: 'm8', who: 'me', name: 'Prednisolone', brand: '', strength: '5 mg', form: { ar: 'قرص', en: 'tablet' }, color: '#F3EEE4', ink: '#4A5E7A',
      instr: { ar: 'حسب الجدول المتناقص من الطبيبة', en: 'Tapering schedule from the doctor' }, times: ['08:00'], by: 'd6', start: D(-160), end: D(-146), left: 0, rx: null, ingredient: 'prednisolone', verified: true, course: { ar: 'التهاب جلدي تحسسي', en: 'Allergic skin reaction' } },
  ];

  const labs = [
    { id: 'l1', who: 'me', name: { ar: 'السكر التراكمي (HbA1c)', en: 'HbA1c' }, value: 6.4, unit: '%', lo: 4.0, hi: 5.6, when: D(-9), lab: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, order: 'd2',
      hist: [[-280, 7.1], [-190, 6.8], [-100, 6.6], [-9, 6.4]] },
    { id: 'l2', who: 'me', name: { ar: 'الكوليسترول الضار (LDL)', en: 'LDL cholesterol' }, value: 118, unit: 'mg/dL', lo: 0, hi: 100, when: D(-9), lab: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, order: 'd1',
      hist: [[-280, 146], [-100, 131], [-9, 118]] },
    { id: 'l3', who: 'me', name: { ar: 'فيتامين د', en: 'Vitamin D (25-OH)' }, value: 24, unit: 'ng/mL', lo: 30, hi: 100, when: D(-9), lab: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, order: 'd1',
      hist: [[-100, 17], [-9, 24]] },
    { id: 'l4', who: 'me', name: { ar: 'الهيموغلوبين', en: 'Haemoglobin' }, value: 13.1, unit: 'g/dL', lo: 12.0, hi: 15.5, when: D(-9), lab: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, order: 'd1',
      hist: [[-280, 12.8], [-9, 13.1]] },
    { id: 'l5', who: 'f3', name: { ar: 'هرمون الغدة الدرقية (TSH)', en: 'TSH' }, value: 2.1, unit: 'mIU/L', lo: 0.4, hi: 4.0, when: D(-30), lab: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, order: 'd1', hist: [[-200, 3.2], [-30, 2.1]] }
  ];
  const pendingLabs = [{ id: 'pl1', who: 'me', name: { ar: 'وظائف الكلى (الكرياتينين)', en: 'Kidney function (creatinine)' }, ordered: D(-2), by: 'd2' }];

  // record types: visit, lab, rx, imaging, doc
  const records = [
    { id: 'r1', who: 'me', type: 'lab', when: D(-9), title: { ar: 'نتائج تحاليل الدم الدورية', en: 'Routine blood panel' }, src: 'provider', from: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, labs: ['l1', 'l2', 'l3', 'l4'], isNew: true },
    { id: 'r2', who: 'me', type: 'visit', when: D(-12), title: { ar: 'زيارة متابعة — باطنية', en: 'Follow-up visit — internal medicine' }, src: 'provider', from: { ar: 'د. رانيا خوري', en: 'Dr. Rania Khoury' }, doctor: 'd1',
      note: { ar: 'متابعة الكوليسترول. طُلبت تحاليل دم دورية. لا تغيير على الأدوية حتى ظهور النتائج.', en: 'Cholesterol follow-up. Routine blood tests ordered. No medication change until results are back.' } },
    { id: 'r3', who: 'me', type: 'rx', when: D(-180), title: { ar: 'وصفة: أتورفاستاتين 20 ملغ', en: 'Prescription: Atorvastatin 20 mg' }, src: 'provider', from: { ar: 'د. رانيا خوري', en: 'Dr. Rania Khoury' }, doctor: 'd1', med: 'm2', rxNo: 'RX-2026-0458' },
    { id: 'r4', who: 'me', type: 'imaging', when: D(-240), title: { ar: 'تقرير أشعة الصدر', en: 'Chest X-ray report' }, src: 'provider', from: { ar: 'مستشفى الضياء — الأشعة', en: 'Al-Diyaa Hospital — Radiology' },
      note: { ar: 'تقرير أخصائي الأشعة: لم تُلاحظ نتائج حادة. (نص تجريبي)', en: 'Radiologist report: no acute findings noted. (demo text)' } },
    { id: 'r5', who: 'me', type: 'visit', when: D(-100), title: { ar: 'زيارة — غدد صماء وسكري', en: 'Visit — endocrinology' }, src: 'provider', from: { ar: 'د. سامي ناصر', en: 'Dr. Sami Nasser' }, doctor: 'd2',
      note: { ar: 'مراجعة السكر. استمرار الميتفورمين بنفس الجرعة. متابعة بعد 3 أشهر.', en: 'Diabetes review. Continue metformin at the same dose. Follow up in 3 months.' } },
    { id: 'r6', who: 'me', type: 'rx', when: D(-420), title: { ar: 'وصفة: ميتفورمين 500 ملغ', en: 'Prescription: Metformin 500 mg' }, src: 'provider', from: { ar: 'د. سامي ناصر', en: 'Dr. Sami Nasser' }, doctor: 'd2', med: 'm1', rxNo: 'RX-2025-1190' },
    { id: 'r7', who: 'me', type: 'doc', when: D(-62), title: { ar: 'بطاقة التطعيم (صورة)', en: 'Vaccination card (photo)' }, src: 'user', from: { ar: 'رفعتها أنت', en: 'Uploaded by you' } },
    { id: 'r8', who: 'me', type: 'doc', when: D(-400), title: { ar: 'تقرير خروج من المستشفى 2025', en: 'Hospital discharge summary 2025' }, src: 'user', from: { ar: 'رفعتها أنت', en: 'Uploaded by you' } },
    { id: 'r9', who: 'f2', type: 'visit', when: D(-40), title: { ar: 'زيارة — طب الأطفال', en: 'Visit — paediatrics' }, src: 'provider', from: { ar: 'د. هدى المصري', en: 'Dr. Huda Al-Masri' }, doctor: 'd3',
      note: { ar: 'مراجعة خطة الربو. تجديد البخاخ.', en: 'Asthma plan reviewed. Inhaler renewed.' } },
    { id: 'r10', who: 'f3', type: 'lab', when: D(-30), title: { ar: 'تحليل الغدة الدرقية', en: 'Thyroid test' }, src: 'provider', from: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, labs: ['l5'] }
  ];

  const appts = [
    { id: 'a1', who: 'me', doctor: 'd2', when: D(3, '10:30'), kind: { ar: 'متابعة السكري', en: 'Diabetes follow-up' }, status: 'upcoming', mode: 'clinic' },
    { id: 'a2', who: 'f3', doctor: 'd4', when: D(8, '12:00'), kind: { ar: 'متابعة ضغط الدم', en: 'Blood pressure follow-up' }, status: 'upcoming', mode: 'clinic' },
    { id: 'a3', who: 'me', doctor: 'd1', when: D(-12, '16:00'), kind: { ar: 'متابعة الكوليسترول', en: 'Cholesterol follow-up' }, status: 'done', mode: 'clinic' },
    { id: 'a4', who: 'f2', doctor: 'd3', when: D(-40, '17:00'), kind: { ar: 'مراجعة الربو', en: 'Asthma review' }, status: 'done', mode: 'clinic' }
  ];

  // seeded measurement series (demo). bp: [sys, dia]
  const seed = n => { let s = n; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  const r = seed(7);
  const series = (days, f) => Array.from({ length: days }, (_, i) => [D(i - days + 1, '08:10'), f(i)]);
  const vitals = {
    bp: { unit: 'mmHg', src: { ar: 'جهاز ضغط منزلي (إدخال يدوي)', en: 'Home cuff (entered manually)' }, data: series(14, () => [Math.round(122 + r() * 12), Math.round(76 + r() * 9)]) },
    hr: { unit: 'bpm', src: { ar: 'ساعة ذكية تجريبية', en: 'Demo smartwatch' }, data: series(14, () => Math.round(66 + r() * 12)) },
    spo2: { unit: '%', src: { ar: 'ساعة ذكية تجريبية', en: 'Demo smartwatch' }, data: series(14, () => Math.round(96 + r() * 3)) },
    weight: { unit: 'kg', src: { ar: 'إدخال يدوي', en: 'Entered manually' }, data: series(14, i => +(69.4 - i * 0.06 + r() * 0.3).toFixed(1)) },
    steps: { unit: { ar: 'خطوة', en: 'steps' }, src: { ar: 'ساعة ذكية تجريبية', en: 'Demo smartwatch' }, data: series(14, () => Math.round(4200 + r() * 5200)) }
  };


  const notifs = [
    { id: 'n1', kind: 'record', when: D(-9, '13:20'), t: { ar: 'وصلت نتائج تحاليل جديدة من مختبرات المدينة', en: 'New lab results arrived from City Laboratories' }, go: 'rec-r1' },
    { id: 'n2', kind: 'appt', when: D(-1, '18:00'), t: { ar: 'تذكير: موعدك مع د. سامي ناصر بعد 3 أيام', en: 'Reminder: appointment with Dr. Sami Nasser in 3 days' }, go: 'appt-a1' },
    { id: 'n3', kind: 'refill', when: D(-1, '09:00'), t: { ar: 'أمّك سلمى: بقي 6 أقراص من أملوديبين', en: 'Your mother Salma: 6 Amlodipine tablets left' }, go: 'med-m4' },
    { id: 'n4', kind: 'access', when: D(-2, '11:42'), t: { ar: 'د. رانيا خوري فتحت ملخّص سجلك (بإذن منك)', en: 'Dr. Rania Khoury opened your summary (you allowed this)' }, go: 'privacy' }
  ];

  const accessLog = [
    { who: { ar: 'د. رانيا خوري', en: 'Dr. Rania Khoury' }, what: { ar: 'فتحت ملخّص السجل', en: 'Opened record summary' }, when: D(-2, '11:42') },
    { who: { ar: 'مختبرات المدينة', en: 'City Laboratories' }, what: { ar: 'أضافت نتائج تحاليل', en: 'Added lab results' }, when: D(-9, '13:20') },
    { who: { ar: 'أنت', en: 'You' }, what: { ar: 'سمحت لعمر برؤية المواعيد', en: 'Let Omar see appointments' }, when: D(-30, '20:05') }
  ];

  /* ---- Location layer (FICTIONAL). Positions are kilometres on an illustrative map of Amman
     (x east, y south of the centre); Irbid and Zarqa sit outside the map. Ratings and reviews
     are demo values, not real patient feedback. */
  specs.ortho = { ar: 'عظام ومفاصل', en: 'Orthopaedics' };
  specs.ophth = { ar: 'عيون', en: 'Ophthalmology' };
  specs.gyn = { ar: 'نسائية وتوليد', en: 'Obstetrics & gynaecology' };
  doctors.push(
    { id: 'd7', name: { ar: 'د. طارق الزعبي', en: 'Dr. Tariq Al-Zoubi' }, spec: 'ortho', clinic: { ar: 'مستشفى النخيل التخصصي', en: 'Palm Specialty Hospital' }, city: { ar: 'عمّان', en: 'Amman' }, years: 18, langs: ['ar', 'en'], hue: 120, fee: 40,
      about: { ar: 'استشاري جراحة عظام، يهتم بإصابات الركبة والكتف وآلام الظهر.', en: 'Consultant orthopaedic surgeon focused on knee and shoulder injuries and back pain.' } },
    { id: 'd8', name: { ar: 'د. ريم السعدي', en: 'Dr. Reem Al-Saadi' }, spec: 'ophth', clinic: { ar: 'مستشفى النخيل التخصصي', en: 'Palm Specialty Hospital' }, city: { ar: 'عمّان', en: 'Amman' }, years: 11, langs: ['ar', 'en'], hue: 230, fee: 30,
      about: { ar: 'أخصائية عيون، فحص النظر ومتابعة شبكية العين لمرضى السكري.', en: 'Ophthalmologist: eye exams and retina follow-up for people with diabetes.' } },
    { id: 'd9', name: { ar: 'د. نادين حجازي', en: 'Dr. Nadine Hijazi' }, spec: 'gyn', clinic: { ar: 'مركز الياسمين لصحة المرأة', en: 'Jasmine Women’s Health Centre' }, city: { ar: 'عمّان', en: 'Amman' }, years: 15, langs: ['ar', 'en', 'fr'], hue: 310, fee: 35,
      about: { ar: 'استشارية نسائية وتوليد، متابعة الحمل وصحة المرأة في كل الأعمار.', en: 'Consultant obstetrician-gynaecologist: pregnancy care and women’s health at every age.' } },
    { id: 'd10', name: { ar: 'د. فادي قاسم', en: 'Dr. Fadi Qasem' }, spec: 'family', clinic: { ar: 'عيادة التلال', en: 'Hills Clinic' }, city: { ar: 'عمّان', en: 'Amman' }, years: 7, langs: ['ar', 'en'], hue: 40, fee: 18,
      about: { ar: 'طبيب أسرة، رعاية أولية ولقاحات ومتابعة الأمراض المزمنة.', en: 'Family doctor: primary care, vaccinations and long-term condition follow-up.' } }
  );
  const clinics = {
    c1: { name: doctors[0].clinic, kind: 'clinic', x: 1.6, y: -1.3, area: { ar: 'الشميساني', en: 'Shmeisani' }, addr: { ar: 'شارع عبد الحميد شرف، مبنى 14، الطابق 3', en: '14 Abdul Hamid Sharaf St, 3rd floor' } },
    c2: { name: doctors[1].clinic, kind: 'clinic', x: 2.9, y: 0.7, area: { ar: 'جبل عمّان', en: 'Jabal Amman' }, addr: { ar: 'الدوار الثالث، شارع الأمير محمد، مبنى 7', en: '7 Prince Mohammad St, 3rd Circle' } },
    c3: { name: doctors[2].clinic, kind: 'clinic', x: -2.5, y: 2.1, area: { ar: 'الصويفية', en: 'Sweifieh' }, addr: { ar: 'شارع الوكالات، مجمع 22، الطابق الأول', en: 'Wakalat St, Complex 22, 1st floor' } },
    c4: { name: doctors[3].clinic, kind: 'hospital', x: 0, y: -70, far: true, area: { ar: 'إربد', en: 'Irbid' }, addr: { ar: 'شارع الجامعة، إربد', en: 'University St, Irbid' } },
    c5: { name: doctors[4].clinic, kind: 'clinic', x: 22, y: -12, far: true, area: { ar: 'الزرقاء', en: 'Zarqa' }, addr: { ar: 'شارع الملك حسين، الزرقاء', en: 'King Hussein St, Zarqa' } },
    c6: { name: doctors[5].clinic, kind: 'clinic', x: -0.7, y: 2.7, area: { ar: 'عبدون', en: 'Abdoun' }, addr: { ar: 'شارع القاهرة، مبنى 31', en: '31 Cairo St, Abdoun' } },
    c7: { name: { ar: 'مستشفى النخيل التخصصي', en: 'Palm Specialty Hospital' }, kind: 'hospital', x: -4.3, y: -1.4, area: { ar: 'خلدا', en: 'Khalda' }, addr: { ar: 'شارع وصفي التل، خلدا', en: 'Wasfi Al-Tal St, Khalda' } },
    c9: { name: { ar: 'مركز الياسمين لصحة المرأة', en: 'Jasmine Women’s Health Centre' }, kind: 'clinic', x: 2.1, y: -0.3, area: { ar: 'العبدلي', en: 'Abdali' }, addr: { ar: 'بوليفارد العبدلي، برج 5، الطابق 6', en: 'Abdali Boulevard, Tower 5, 6th floor' } },
    c10: { name: { ar: 'عيادة التلال', en: 'Hills Clinic' }, kind: 'clinic', x: -2.1, y: -2.7, area: { ar: 'تلاع العلي', en: 'Tla’a Al-Ali' }, addr: { ar: 'شارع الملكة رانيا، مبنى 88', en: '88 Queen Rania St' } }
  };
  const HRS = { std: { ar: 'السبت – الخميس · 9:00 – 17:00', en: 'Sat – Thu · 9:00 – 17:00' }, late: { ar: 'الأحد – الخميس · 12:00 – 20:00', en: 'Sun – Thu · 12:00 – 20:00' }, hosp: { ar: 'يومياً · 8:00 – 18:00', en: 'Daily · 8:00 – 18:00' } };
  const DX = { d1: ['c1', 4.8, 212, 'f', 1, 'std'], d2: ['c2', 4.9, 341, 'm', 1, 'std'], d3: ['c3', 4.7, 158, 'f', 1, 'late'], d4: ['c4', 4.6, 97, 'm', 0, 'hosp'], d5: ['c5', 4.5, 64, 'f', 1, 'std'], d6: ['c6', 4.4, 120, 'm', 0, 'late'], d7: ['c7', 4.7, 189, 'm', 0, 'hosp'], d8: ['c7', 4.8, 143, 'f', 1, 'hosp'], d9: ['c9', 4.9, 276, 'f', 1, 'std'], d10: ['c10', 4.3, 41, 'm', 1, 'late'] };
  doctors.forEach(d => { const x = DX[d.id]; Object.assign(d, { clinicId: x[0], rating: x[1], reviews: x[2], gender: x[3], video: !!x[4], hours: HRS[x[5]] }); });
  const areas = [
    { id: 'abdoun', ar: 'عبدون', en: 'Abdoun', x: -0.2, y: 3.3 }, { id: 'sweifieh', ar: 'الصويفية', en: 'Sweifieh', x: -2.9, y: 2.7 },
    { id: 'jabal', ar: 'جبل عمّان', en: 'Jabal Amman', x: 2.3, y: 1.3 }, { id: 'shmeisani', ar: 'الشميساني', en: 'Shmeisani', x: 0.9, y: -1.8 },
    { id: 'khalda', ar: 'خلدا', en: 'Khalda', x: -4.8, y: -0.9 }, { id: 'tlaa', ar: 'تلاع العلي', en: 'Tla’a Al-Ali', x: -2.7, y: -3.2 }
  ];
  const reviews = [
    { d: 'd2', stars: 5, who: { ar: 'مريض موثّق · كانون الأول', en: 'Verified patient · December' }, t: { ar: 'شرح نتائجي بهدوء وأعطاني خطة واضحة.', en: 'Explained my results calmly and gave me a clear plan.' } },
    { d: 'd2', stars: 5, who: { ar: 'مريضة موثّقة · تشرين الثاني', en: 'Verified patient · November' }, t: { ar: 'الموعد بدأ في وقته تقريباً، والعيادة منظمة.', en: 'Started almost on time; a well-organised clinic.' } },
    { d: 'd2', stars: 4, who: { ar: 'مريض موثّق · تشرين الأول', en: 'Verified patient · October' }, t: { ar: 'طبيب ممتاز، لكن موقف السيارات صعب.', en: 'Excellent doctor, but parking is hard.' } }
  ];
  return { D, people, doctors, specs, clinics, areas, reviews, pharmacist, meds, labs, pendingLabs, records, appts, vitals, notifs, accessLog };
})();
