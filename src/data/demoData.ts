import type { CityAlert, CivicIssue, QuickActionItem } from '../types/civic';

/**
 * Verified official portal URLs (checked 2026-12-26).
 */
export const OFFICIAL_BUTWAL_PORTAL_URL = 'https://butwalmun.gov.np';
export const OFFICIAL_BUTWAL_ESERVICE_URL = 'https://eservice.butwalmun.gov.np';
export const OFFICIAL_DAO_RUPANDEHI_URL = 'https://daorupandehi.moha.gov.np';
export const OFFICIAL_LUMBINI_OCMCM_URL = 'https://ocmcm.lumbini.gov.np';
export const OFFICIAL_LUMBINI_PPC_URL = 'https://ppc.lumbini.gov.np';
export const OFFICIAL_NEPAL_PORTAL_URL = 'https://nepal.gov.np';

/**
 * Live status strip alerts.
 * Highway & waste schedules intentionally do NOT claim fabricated live statuses;
 * only verified Nepal emergency shortcodes are presented as active contact info.
 */
export const DEMO_CITY_ALERTS: CityAlert[] = [
  {
    id: 'alert-siddhababa',
    type: 'highway',
    title: { en: 'Siddhababa Highway', ne: 'सिद्धबाबा राजमार्ग' },
    statusText: { en: 'No live feed — call Traffic 103', ne: 'प्रत्यक्ष फिड छैन — ट्राफिक १०३' },
    tone: 'info',
  },
  {
    id: 'alert-waste',
    type: 'waste',
    title: { en: 'Ward 1–19 Waste Collection', ne: 'वडा १–१९ फोहोर संकलन' },
    statusText: { en: 'Confirm at Ward Office', ne: 'वडा कार्यालयमा पुष्टि गर्नुहोस्' },
    tone: 'info',
  },
  {
    id: 'alert-emergency',
    type: 'emergency',
    title: { en: 'Emergency', ne: 'आपतकालीन सेवा' },
    statusText: { en: 'Police 100 / Fire 101 / Ambulance 102', ne: 'प्रहरी १०० / दमकल १०१ / एम्बुलेन्स १०२' },
    tone: 'urgent',
  },
];

export const DEMO_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'siddhababa',
    title: { en: 'Road & Siddhababa Alert', ne: 'सडक र सिद्धबाबा सूचना' },
    summary: {
      en: 'Check travel safety guidance and report potholes or road obstructions.',
      ne: 'यात्रा सुरक्षा मार्गदर्शन हेर्नुहोस् र खाल्डाखुल्डी वा अवरोध रिपोर्ट गर्नुहोस्।',
    },
    actionLabel: { en: 'View road advisory', ne: 'सडक सूचना हेर्नुहोस्' },
    relatedCategory: 'roads',
  },
  {
    id: 'waste_drainage',
    title: { en: 'Garbage & Drainage', ne: 'फोहोर र ढल निकास' },
    summary: {
      en: 'Report missed collection points, dumping spots, or blocked drains.',
      ne: 'छुटेको फोहोर संकलन, थुप्रिएको फोहोर वा बन्द ढल रिपोर्ट गर्नुहोस्।',
    },
    actionLabel: { en: 'Open waste guide', ne: 'फोहोर गाइड खोल्नुहोस्' },
    relatedCategory: 'waste',
  },
  {
    id: 'streetlights_water',
    title: { en: 'Streetlights & Water', ne: 'सडक बत्ती र खानेपानी' },
    summary: {
      en: 'Flag dark intersections, water pipeline leaks, or supply interruptions.',
      ne: 'अँध्यारो चोक, पानीको पाइप चुहावट वा आपूर्ति समस्या जानकारी दिनुहोस्।',
    },
    actionLabel: { en: 'View utility guide', ne: 'सुविधा गाइड खोल्नुहोस्' },
    relatedCategory: 'water',
  },
  {
    id: 'ward_services',
    title: { en: 'Civic & Ward Services', ne: 'नागरिक र वडा सेवाहरू' },
    summary: {
      en: 'Browse Wards 1–19 directory and verified municipal portal links.',
      ne: 'वडा १–१९ सूची र प्रमाणित नगर पोर्टल लिङ्कहरू हेर्नुहोस्।',
    },
    actionLabel: { en: 'Open ward directory', ne: 'वडा सूची खोल्नुहोस्' },
  },
  {
    id: 'health_emergency',
    title: { en: 'Health & Emergency', ne: 'स्वास्थ्य र आपतकालीन सेवा' },
    summary: {
      en: 'Verified shortcodes: Police 100, Fire 101, Ambulance 102, Traffic 103, Disaster 1234.',
      ne: 'प्रमाणित नम्बर: प्रहरी १००, दमकल १०१, एम्बुलेन्स १०२, ट्राफिक १०३, विपद १२३४।',
    },
    actionLabel: { en: 'View emergency numbers', ne: 'आपतकालीन नम्बर हेर्नुहोस्' },
  },
  {
    id: 'transit',
    title: { en: 'Lumbini–Butwal Transit', ne: 'लुम्बिनी–बुटवल यातायात' },
    summary: {
      en: 'Report traffic bottlenecks, damaged bus bays, or pedestrian crossing hazards.',
      ne: 'ट्राफिक जाम, बिग्रिएको बस बिसौनी वा पैदल यात्रु जोखिम रिपोर्ट गर्नुहोस्।',
    },
    actionLabel: { en: 'Open transit info', ne: 'यातायात जानकारी खोल्नुहोस्' },
    relatedCategory: 'traffic',
  },
];

/**
 * Production default is intentionally empty — fabricated demo complaints have been removed.
 * Live complaints are served from Supabase once database credentials are configured.
 */
export const INITIAL_DEMO_ISSUES: CivicIssue[] = [];

/**
 * Verified Government of Nepal emergency & public helpline shortcodes.
 */
export const EMERGENCY_CONTACTS = [
  { id: 'police', number: '100', label: { en: 'Nepal Police', ne: 'नेपाल प्रहरी' } },
  { id: 'fire', number: '101', label: { en: 'Fire Brigade', ne: 'दमकल सेवा' } },
  { id: 'ambulance', number: '102', label: { en: 'Ambulance', ne: 'एम्बुलेन्स' } },
  { id: 'traffic', number: '103', label: { en: 'Traffic Police', ne: 'ट्राफिक प्रहरी' } },
  { id: 'child', number: '1098', label: { en: 'Child Helpline', ne: 'बाल हेल्पलाइन' } },
  { id: 'hello_sarkar', number: '1111', label: { en: 'Hello Sarkar', ne: 'हेलो सरकार' } },
  { id: 'women', number: '1145', label: { en: 'Women Helpline', ne: 'महिला हेल्पलाइन' } },
  { id: 'disaster', number: '1234', label: { en: 'Disaster Helpline', ne: 'विपद हेल्पलाइन' } },
] as const;
