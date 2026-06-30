// All UI strings in Bangla (default) and English, keyed by name.
// Components must read from here — no hard-coded user-facing text.

export type Lang = 'bn' | 'en';

export const LANGS: Lang[] = ['bn', 'en'];
export const DEFAULT_LANG: Lang = 'bn';

// Each string is a tuple-ish object { bn, en }.
type Str = { bn: string; en: string };

export const strings = {
  // --- App / brand ---
  appName: { bn: 'রেল সেফটি ওয়াচ', en: 'Rail Safety Watch' },
  tagline: {
    bn: 'ঢাকা–কক্সবাজার রুটে ট্রেনে পাথর নিক্ষেপের রিপোর্ট',
    en: 'Reporting stone-throwing on the Dhaka–Cox’s Bazar route',
  },

  // --- Navigation ---
  navMap: { bn: 'ম্যাপ', en: 'Map' },
  navReport: { bn: 'রিপোর্ট করুন', en: 'Report' },
  navStats: { bn: 'পরিসংখ্যান', en: 'Statistics' },
  navAdmin: { bn: 'অ্যাডমিন', en: 'Admin' },
  navPoster: { bn: 'পোস্টার', en: 'Poster' },

  // --- Language toggle ---
  langToggle: { bn: 'English', en: 'বাংলা' },
  langLabel: { bn: 'ভাষা পরিবর্তন করুন', en: 'Switch language' },

  // --- Severity labels (Section 6.1) ---
  sev_near_miss: { bn: 'নিকটমিস', en: 'Near miss' },
  sev_minor_injury: { bn: 'সামান্য আহত', en: 'Minor injury' },
  sev_serious_injury: { bn: 'গুরুতর আহত', en: 'Serious injury' },
  sev_death: { bn: 'মৃত্যু', en: 'Death' },
  sev_near_miss_desc: { bn: 'কেউ আহত হয়নি', en: 'No one was hurt' },
  sev_minor_injury_desc: { bn: 'ছোটখাটো আঘাত', en: 'Small injuries' },
  sev_serious_injury_desc: { bn: 'হাসপাতালে ভর্তি', en: 'Hospitalisation' },
  sev_death_desc: { bn: 'প্রাণহানি', en: 'Loss of life' },

  // --- Train direction ---
  dir_to_cox: { bn: 'কক্সবাজারের দিকে', en: 'Towards Cox’s Bazar' },
  dir_to_dhaka: { bn: 'ঢাকার দিকে', en: 'Towards Dhaka' },
  dir_unknown: { bn: 'জানা নেই', en: 'Unknown' },

  // --- Report form (Section 6.1) ---
  reportTitle: { bn: 'একটি ঘটনা রিপোর্ট করুন', en: 'Report an incident' },
  reportIntro: {
    bn: 'লগইন লাগবে না। ৩০ সেকেন্ডে রিপোর্ট করুন। আপনার পরিচয় কখনো প্রকাশ করা হবে না।',
    en: 'No login needed. Report in 30 seconds. Your identity is never shown.',
  },
  fieldLocation: { bn: 'অবস্থান', en: 'Location' },
  gpsAuto: { bn: 'GPS দিয়ে স্বয়ংক্রিয়ভাবে অবস্থান নেওয়া হয়েছে', en: 'Location captured automatically via GPS' },
  gpsWaiting: { bn: 'অবস্থান নেওয়া হচ্ছে…', en: 'Getting your location…' },
  gpsDenied: {
    bn: 'GPS পাওয়া যায়নি। দয়া করে ম্যাপে অবস্থান চিহ্নিত করুন।',
    en: 'GPS unavailable. Please pin the location on the map.',
  },
  pinManually: { bn: 'ম্যাপে অবস্থান চিহ্নিত করুন', en: 'Manually pin location' },
  pinHint: { bn: 'মার্কার টেনে সঠিক স্থানে রাখুন', en: 'Drag the marker to the exact spot' },
  fieldWhen: { bn: 'কখন ঘটেছে', en: 'When did it happen' },
  fieldSeverity: { bn: 'কতটা গুরুতর', en: 'How severe' },
  fieldTrainName: { bn: 'ট্রেনের নাম (ঐচ্ছিক)', en: 'Train name (optional)' },
  fieldDirection: { bn: 'ট্রেন কোন দিকে যাচ্ছিল (ঐচ্ছিক)', en: 'Train direction (optional)' },
  fieldInjuryDesc: { bn: 'আঘাতের সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)', en: 'Short injury description (optional)' },
  fieldPhoto: { bn: 'ছবি (ঐচ্ছিক)', en: 'Photo (optional)' },
  fieldContact: { bn: 'আপনার যোগাযোগ (ঐচ্ছিক)', en: 'Your contact (optional)' },
  contactPrivate: {
    bn: 'ব্যক্তিগত — কখনো প্রকাশ করা হবে না',
    en: 'Private — never shown publicly',
  },
  locationTextPlaceholder: { bn: 'যেমন: দোহাজারী স্টেশনের কাছে', en: 'e.g. near Dohazari station' },
  submit: { bn: 'রিপোর্ট জমা দিন', en: 'Submit report' },
  submitting: { bn: 'জমা হচ্ছে…', en: 'Submitting…' },

  // --- Submit results ---
  thankYouTitle: { bn: 'ধন্যবাদ', en: 'Thank you' },
  thankYouBody: {
    bn: 'আপনার রিপোর্ট একটি দ্রুত পর্যালোচনার পর ম্যাপে দেখা যাবে।',
    en: 'Your report will appear on the map after a quick review.',
  },
  reportAnother: { bn: 'আরেকটি রিপোর্ট করুন', en: 'Report another' },
  viewMap: { bn: 'ম্যাপ দেখুন', en: 'View the map' },
  errSeverityRequired: { bn: 'অনুগ্রহ করে গুরুতরতা নির্বাচন করুন', en: 'Please select a severity' },
  errLocationRequired: { bn: 'অবস্থান প্রয়োজন', en: 'A location is required' },
  errSubmitFailed: { bn: 'জমা ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', en: 'Submission failed. Please try again.' },
  errRateLimited: {
    bn: 'অনেকবার রিপোর্ট করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
    en: 'Too many reports. Please try again later.',
  },

  // --- Public map (Section 6.2) ---
  mapTitle: { bn: 'ঘটনার ম্যাপ', en: 'Incident map' },
  mapIntro: {
    bn: 'অনুমোদিত পাথর নিক্ষেপের ঘটনাগুলো এখানে দেখানো হয়েছে।',
    en: 'Approved stone-throwing incidents are shown here.',
  },
  viewHeat: { bn: 'হিট ভিউ', en: 'Heat view' },
  viewMarkers: { bn: 'মার্কার', en: 'Markers' },
  legendTitle: { bn: 'সূচক', en: 'Legend' },
  legendHeat: { bn: 'গাঢ় রঙ = বেশি ও গুরুতর ঘটনা', en: 'Hotter colour = more / more severe incidents' },
  reportCta: { bn: 'একটি ঘটনা রিপোর্ট করুন', en: 'Report an incident' },
  noIncidents: { bn: 'এখনো কোনো অনুমোদিত ঘটনা নেই।', en: 'No approved incidents yet.' },
  popupSeverity: { bn: 'গুরুতরতা', en: 'Severity' },
  popupTrain: { bn: 'ট্রেন', en: 'Train' },
  popupDirection: { bn: 'দিক', en: 'Direction' },
  popupWhen: { bn: 'সময়', en: 'When' },

  // --- Stats (Section 6.3) ---
  statsTitle: { bn: 'পরিসংখ্যান', en: 'Statistics' },
  statsIntro: {
    bn: 'এই তথ্য সাংবাদিক ও কর্তৃপক্ষের জন্য — স্ক্রিনশট নিয়ে শেয়ার করুন।',
    en: 'This data is for journalists and officials — screenshot and share it.',
  },
  shareHint: { bn: 'এই পাতাটি স্ক্রিনশট নিয়ে শেয়ার করুন', en: 'Share / screenshot this page' },
  statTotal: { bn: 'মোট ঘটনা', en: 'Total incidents' },
  statSerious: { bn: 'গুরুতর আহত', en: 'Serious injuries' },
  statDeaths: { bn: 'মৃত্যু', en: 'Deaths' },
  statLast30: { bn: 'গত ৩০ দিন', en: 'Last 30 days' },
  chartPerWeek: { bn: 'সাপ্তাহিক ঘটনা', en: 'Incidents per week' },
  chartByHour: { bn: 'দিনের সময় অনুযায়ী ঘটনা', en: 'Incidents by hour of day' },
  tableHotspots: { bn: 'শীর্ষ ১০ হটস্পট', en: 'Top 10 hotspots' },
  colLocation: { bn: 'অবস্থান', en: 'Location' },
  colCount: { bn: 'সংখ্যা', en: 'Count' },
  unknownLocation: { bn: 'অজানা অবস্থান', en: 'Unknown location' },

  // --- Admin (Section 6.4) ---
  adminTitle: { bn: 'মডারেশন সারি', en: 'Moderation queue' },
  adminPasswordLabel: { bn: 'অ্যাডমিন পাসওয়ার্ড', en: 'Admin password' },
  adminLogin: { bn: 'প্রবেশ করুন', en: 'Log in' },
  adminWrongPassword: { bn: 'ভুল পাসওয়ার্ড', en: 'Wrong password' },
  adminLogout: { bn: 'লগ আউট', en: 'Log out' },
  adminNoPending: { bn: 'অপেক্ষমাণ কোনো রিপোর্ট নেই।', en: 'No pending reports.' },
  adminApprove: { bn: 'অনুমোদন', en: 'Approve' },
  adminSpam: { bn: 'স্প্যাম', en: 'Mark spam' },
  adminContact: { bn: 'যোগাযোগ', en: 'Contact' },
  adminReportedAt: { bn: 'রিপোর্টের সময়', en: 'Reported at' },
  adminRefresh: { bn: 'রিফ্রেশ', en: 'Refresh' },

  // --- Poster (Section 6.5) ---
  posterHeadingBn: { bn: 'পাথর নিক্ষেপ রিপোর্ট করুন', en: 'পাথর নিক্ষেপ রিপোর্ট করুন' },
  posterHeadingEn: { bn: 'Report stone-throwing', en: 'Report stone-throwing' },
  posterInstruction: {
    bn: 'ফোন দিয়ে QR কোড স্ক্যান করুন এবং ৩০ সেকেন্ডে রিপোর্ট করুন।',
    en: 'Scan the QR code with your phone and report in 30 seconds.',
  },
  posterPrint: { bn: 'পোস্টার প্রিন্ট করুন', en: 'Print poster' },
  posterUrlLabel: { bn: 'অথবা সরাসরি যান', en: 'Or go directly to' },

  // --- Generic ---
  loading: { bn: 'লোড হচ্ছে…', en: 'Loading…' },
  optional: { bn: 'ঐচ্ছিক', en: 'optional' },
  backToMap: { bn: 'ম্যাপে ফিরুন', en: 'Back to map' },
} satisfies Record<string, Str>;

export type StringKey = keyof typeof strings;

/** Resolve a string key for the given language. */
export function t(key: StringKey, lang: Lang): string {
  const entry = strings[key];
  return entry ? entry[lang] : key;
}
