import type {
  BudgetRecord,
  CivicUpdate,
  Department,
  DevelopmentProject,
  MapLocation,
  NewsArticle,
  PublicFacility,
  ServiceItem,
} from '../types/civic';
import {
  OFFICIAL_BUTWAL_ESERVICE_URL,
  OFFICIAL_BUTWAL_PORTAL_URL,
  OFFICIAL_DAO_RUPANDEHI_URL,
  OFFICIAL_LUMBINI_OCMCM_URL,
  OFFICIAL_LUMBINI_PPC_URL,
  OFFICIAL_NEPAL_PORTAL_URL,
} from './demoData';

/**
 * Verified public facts about Butwal Sub-Metropolitan City.
 * Cross-checked against official government portals on 2026-12-26:
 * - https://butwalmun.gov.np
 * - https://daorupandehi.moha.gov.np
 * - https://ocmcm.lumbini.gov.np
 * - https://ppc.lumbini.gov.np
 */
export const VERIFIED_CITY_FACTS = {
  officialName: {
    en: 'Butwal Sub-Metropolitan City',
    ne: 'बुटवल उपमहानगरपालिका',
  },
  provinceDistrict: {
    en: 'Rupandehi District, Lumbini Province, Nepal',
    ne: 'रूपन्देही जिल्ला, लुम्बिनी प्रदेश, नेपाल',
  },
  officeAddress: {
    en: 'Office of the Municipal Executive, Butwal, Rupandehi',
    ne: 'नगर कार्यपालिकाको कार्यालय, बुटवल, रूपन्देही',
  },
  phone: '+977-71-540035',
  email: 'info@butwalmun.gov.np',
  itoEmail: 'ito.butwalmun@gmail.com',
  website: OFFICIAL_BUTWAL_PORTAL_URL,
  eserviceUrl: OFFICIAL_BUTWAL_ESERVICE_URL,
  daoUrl: OFFICIAL_DAO_RUPANDEHI_URL,
  lumbiniOcmcmUrl: OFFICIAL_LUMBINI_OCMCM_URL,
  lumbiniPpcUrl: OFFICIAL_LUMBINI_PPC_URL,
  nepalPortalUrl: OFFICIAL_NEPAL_PORTAL_URL,
  lastVerified: '2026-12-26',
  population: {
    en: '194,335 (2021 Census: 94,849 M / 99,486 F)',
    ne: '१,९४,३३५ (२०७८ जनगणना: पुरुष ९४,८४९ / महिला ९९,४८६)',
  },
  area: { en: '101.61 sq km', ne: '१०१.६१ वर्ग कि.मि.' },
  elevation: { en: '~150 m above sea level', ne: 'समुन्द्री सतहबाट करिब १५० मि.' },
  wardsCount: 19,
  upgradedDate: { en: '2 Dec 2014 (16 Mangsir 2071 BS)', ne: '१६ मंसिर २०७१ (२ डिसेम्बर २०१४)' },
  historicalName: { en: 'Khasyauli / Batauli Bazaar', ne: 'खस्यौली / बटौली बजार' },
  majorRiver: { en: 'Tinau River', ne: 'तिनाउ नदी' },
  boundaries: {
    east: { en: 'Devdaha Municipality', ne: 'देवदह नगरपालिका' },
    west: { en: 'Sainamaina Municipality', ne: 'सैनामैना नगरपालिका' },
    north: { en: 'Tinau Rural Municipality (Palpa)', ne: 'तिनाउ गाउँपालिका (पाल्पा)' },
    south: { en: 'Tilottama & Suddhodhan', ne: 'तिलोत्तमा र शुद्धोधन' },
  },
} as const;

export const MUNICIPAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-executive',
    name: {
      en: 'Office of the Municipal Executive — Butwal Sub-Metropolitan City',
      ne: 'नगर कार्यपालिकाको कार्यालय — बुटवल उपमहानगरपालिका',
    },
    description: {
      en: 'Central municipal administration, Citizen Charter (नागरिक वडापत्र), official notices, tenders, and public correspondence. IT desk email: ito.butwalmun@gmail.com.',
      ne: 'केन्द्रीय नगर प्रशासन, नागरिक वडापत्र, आधिकारिक सूचना, बोलपत्र तथा सार्वजनिक पत्राचार। सूचना प्रविधि इमेल: ito.butwalmun@gmail.com।',
    },
    locationNote: { en: 'Butwal, Rupandehi, Lumbini Province', ne: 'बुटवल, रूपन्देही, लुम्बिनी प्रदेश' },
    verifiedPhone: '+977-71-540035',
    verifiedEmail: 'info@butwalmun.gov.np',
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    isVerified: true,
  },
  {
    id: 'dept-dao-rupandehi',
    name: {
      en: 'District Administration Office, Rupandehi',
      ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही',
    },
    description: {
      en: 'Citizenship certificates & copies (desk: +977-071-572658), National ID (NID), e-Passport issuance/renewal, NGO registration, law & order, and disaster relief coordination. Toll-free: 1618071521053.',
      ne: 'नागरिकता प्रमाणपत्र तथा प्रतिलिपि (+९७७-०७१-५७२६५८), राष्ट्रिय परिचयपत्र, राहदानी, संघ-संस्था दर्ता, शान्ति सुरक्षा तथा विपद समन्वय। टोल-फ्री: १६१८०७१५२१०५३।',
    },
    locationNote: { en: 'Siddharthanagar (Bhairahawa), Rupandehi', ne: 'सिद्धार्थनगर (भैरहवा), रूपन्देही' },
    verifiedPhone: '+977-071-570159',
    verifiedEmail: 'daorupandehi@gmail.com',
    officialUrl: OFFICIAL_DAO_RUPANDEHI_URL,
    officeHours: {
      en: 'Mon–Fri 9:00 AM – 5:00 PM (closed Saturdays & public holidays)',
      ne: 'सोम–शुक्र बिहान ९:०० – बेलुका ५:०० (शनिबार र सार्वजनिक बिदा बन्द)',
    },
    isVerified: true,
  },
  {
    id: 'dept-lumbini-ocmcm',
    name: {
      en: 'Office of the Chief Minister & Council of Ministers, Lumbini Province',
      ne: 'मुख्यमन्त्री तथा मन्त्रिपरिषद्को कार्यालय, लुम्बिनी प्रदेश',
    },
    description: {
      en: 'Provincial executive office publishing provincial policies, cabinet decisions, and official announcements for Lumbini Province.',
      ne: 'लुम्बिनी प्रदेशका नीति, मन्त्रिपरिषद् निर्णय तथा आधिकारिक प्रदेश सूचना प्रकाशित गर्ने निकाय।',
    },
    locationNote: { en: 'Lumbini Province (Official Portal)', ne: 'लुम्बिनी प्रदेश (आधिकारिक पोर्टल)' },
    verifiedPhone: null,
    verifiedEmail: null,
    officialUrl: OFFICIAL_LUMBINI_OCMCM_URL,
    isVerified: true,
  },
  {
    id: 'dept-lumbini-ppc',
    name: {
      en: 'Lumbini Province Planning Commission',
      ne: 'प्रदेश योजना आयोग, लुम्बिनी प्रदेश',
    },
    description: {
      en: 'Official provincial planning body publishing development plans, periodic planning frameworks, and provincial policy documents.',
      ne: 'आवधिक विकास योजना, नीति दस्तावेज र प्रदेशस्तरीय योजना समन्वय प्रकाशित गर्ने आधिकारिक निकाय।',
    },
    locationNote: { en: 'Lumbini Province (Official Portal)', ne: 'लुम्बिनी प्रदेश (आधिकारिक पोर्टल)' },
    verifiedPhone: null,
    verifiedEmail: null,
    officialUrl: OFFICIAL_LUMBINI_PPC_URL,
    isVerified: true,
  },
];

export const PUBLIC_SERVICES: ServiceItem[] = [
  {
    id: 'srv-vital-reg',
    title: { en: 'Civil Registration & Vital Records', ne: 'घटना दर्ता तथा नागरिक सिफारिस' },
    category: 'government_ward',
    description: {
      en: 'Birth, death, marriage, migration, and relationship verification guidance processed through respective Ward Offices (Wards 1–19).',
      ne: 'जन्म, मृत्यु, विवाह, बसाइँसराइ तथा नाता प्रमाणित सम्बन्धी वडा कार्यालय (वडा १–१९) बाट प्रदान हुने सेवा जानकारी।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Butwal Ward Offices (Wards 1–19)', ne: 'बुटवल वडा कार्यालयहरू (वडा १–१९)' },
    eligibility: {
      en: 'Residents registered within the relevant ward of Butwal Sub-Metropolitan City.',
      ne: 'बुटवल उपमहानगरपालिकाको सम्बन्धित वडामा बसोबास गर्ने नागरिकहरू।',
    },
    requiredDocuments: [
      { en: 'Nepali citizenship copy (confirm exact checklist in the official Citizen Charter)', ne: 'नागरिकताको प्रतिलिपि (आधिकारिक नागरिक वडापत्रमा यकिन सूची हेर्नुहोस्)' },
      { en: 'Supporting hospital or family records where applicable', ne: 'आवश्यक अनुसार अस्पताल वा पारिवारिक प्रमाण कागजात' },
    ],
    feesNote: {
      en: 'Verify current official fee schedule in the municipal Citizen Charter at butwalmun.gov.np or eservice.butwalmun.gov.np.',
      ne: 'आधिकारिक शुल्क दरका लागि butwalmun.gov.np वा eservice.butwalmun.gov.np मा रहेको नागरिक वडापत्र हेर्नुहोस्।',
    },
    procedure: {
      en: 'Check official checklists online or visit your Ward Office with original documents. Hamro Butwal does not process ward applications.',
      ne: 'आधिकारिक सूची अनलाइन हेर्नुहोस् वा सक्कल कागजात सहित वडा कार्यालयमा जानुहोस्। यो पोर्टलबाट आवेदन दर्ता हुँदैन।',
    },
    officialUrl: OFFICIAL_BUTWAL_ESERVICE_URL,
    verifiedContact: '+977-71-540035',
    mapLocationId: 'loc-municipal-hq',
    isDemonstration: false,
  },
  {
    id: 'srv-citizenship-nid',
    title: { en: 'Citizenship Certificates & National ID (NID)', ne: 'नागरिकता प्रमाणपत्र तथा राष्ट्रिय परिचयपत्र' },
    category: 'government_ward',
    description: {
      en: 'Citizenship issuance, copies (प्रतिलिपि), and National Identity Card enrollment through District Administration Office, Rupandehi.',
      ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही मार्फत नागरिकता प्रमाणपत्र, प्रतिलिपि तथा राष्ट्रिय परिचयपत्र (NID) दर्ता सेवा।',
    },
    departmentId: 'dept-dao-rupandehi',
    departmentName: { en: 'District Administration Office, Rupandehi', ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही' },
    feesNote: {
      en: 'Confirm official revenue stamp/fee requirements directly at daorupandehi.moha.gov.np before visiting.',
      ne: 'जानुअघि आधिकारिक शुल्क/राजस्व विवरण daorupandehi.moha.gov.np मा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Visit DAO Rupandehi (Siddharthanagar/Bhairahawa) Mon–Fri 9:00 AM–5:00 PM (closed Saturdays & public holidays). Citizenship records desk: +977-071-572658.',
      ne: 'सोम–शुक्र बिहान ९:००–बेलुका ५:०० बजेसम्म जिल्ला प्रशासन कार्यालय रूपन्देही (भैरहवा) मा सम्पर्क गर्नुहोस्। नागरिकता शाखा: +९७७-०७१-५७२६५८।',
    },
    officialUrl: OFFICIAL_DAO_RUPANDEHI_URL,
    verifiedContact: '+977-071-570159',
    isDemonstration: false,
  },
  {
    id: 'srv-epassport',
    title: { en: 'e-Passport Issuance & Renewal', ne: 'विद्युतीय राहदानी (e-Passport) सेवा' },
    category: 'government_ward',
    description: {
      en: 'Official e-Passport enrollment and renewal coordination via District Administration Office, Rupandehi.',
      ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही मार्फत विद्युतीय राहदानी आवेदन तथा नवीकरण समन्वय।',
    },
    departmentId: 'dept-dao-rupandehi',
    departmentName: { en: 'District Administration Office, Rupandehi', ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही' },
    feesNote: {
      en: 'Passport fees are set by the Government of Nepal — verify directly on daorupandehi.moha.gov.np.',
      ne: 'राहदानी शुल्क नेपाल सरकारद्वारा निर्धारित हुन्छ — daorupandehi.moha.gov.np मा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Check appointment rules and required original documents directly with DAO Rupandehi (+977-071-570159) before visiting.',
      ne: 'जानुअघि आवश्यक सक्कल कागजात र मिति प्रणाली बारे जिल्ला प्रशासन कार्यालय (+९७७-०७१-५७०१५९) मा बुझ्नुहोस्।',
    },
    officialUrl: OFFICIAL_DAO_RUPANDEHI_URL,
    verifiedContact: '+977-071-570159',
    isDemonstration: false,
  },
  {
    id: 'srv-business-reg',
    title: { en: 'Local Business Registration & Renewal', ne: 'स्थानीय व्यवसाय दर्ता तथा नवीकरण' },
    category: 'employment_business',
    description: {
      en: 'Guidance for registering, renewing, or updating local shops and enterprises operating inside Butwal Sub-Metropolitan City.',
      ne: 'बुटवल उपमहानगरपालिका भित्र सञ्चालित पसल तथा व्यवसाय दर्ता, नवीकरण र अद्यावधिक सम्बन्धी जानकारी।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Butwal Municipal Executive / Ward Desk', ne: 'बुटवल नगर कार्यपालिका / वडा डेस्क' },
    feesNote: {
      en: 'Fee rates depend on business category — verify directly with the municipality before payment.',
      ne: 'व्यवसायको प्रकार अनुसार शुल्क फरक हुन्छ — भुक्तानी अघि नगरपालिकामा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Check official requirements on butwalmun.gov.np or visit the municipal office directly. Hamro Butwal does not process payments or registrations.',
      ne: 'butwalmun.gov.np मा आधिकारिक विवरण हेर्नुहोस् वा नगर कार्यालयमा सम्पर्क गर्नुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '+977-71-540035',
    mapLocationId: 'loc-municipal-hq',
    isDemonstration: false,
  },
  {
    id: 'srv-public-health',
    title: { en: 'Public Health & Emergency Medical Access', ne: 'जनस्वास्थ्य तथा आपतकालीन स्वास्थ्य सेवा' },
    category: 'health',
    description: {
      en: 'Access verified national emergency medical numbers (Ambulance 102) and official municipal health notice links.',
      ne: 'प्रमाणित राष्ट्रिय आपतकालीन स्वास्थ्य नम्बर (एम्बुलेन्स १०२) तथा नगरपालिकाको स्वास्थ्य सूचना पोर्टल।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Butwal Sub-Metropolitan City / Emergency 102', ne: 'बुटवल उपमहानगरपालिका / आपतकालीन १०२' },
    feesNote: {
      en: 'Confirm any program fees directly at authorized government health facilities.',
      ne: 'आधिकारिक स्वास्थ्य संस्थामा सिधै शुल्क वा नि:शुल्क सेवा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'For medical emergencies, dial Ambulance 102 immediately. Check butwalmun.gov.np for official public immunization notices.',
      ne: 'आपतकालीन स्वास्थ्य सेवाका लागि तुरुन्त एम्बुलेन्स १०२ मा फोन गर्नुहोस्। खोप सूचनाका लागि butwalmun.gov.np हेर्नुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '102',
    mapLocationId: 'loc-health-ref',
    isDemonstration: false,
  },
  {
    id: 'srv-education',
    title: { en: 'Education & Official Scholarship Notices', ne: 'शिक्षा तथा आधिकारिक छात्रवृत्ति सूचना' },
    category: 'education',
    description: {
      en: 'Direct link to official Butwal Sub-Metropolitan City notices for schools, academic updates, and scholarship deadlines.',
      ne: 'विद्यालय, शैक्षिक अद्यावधिक र छात्रवृत्ति सूचनाका लागि बुटवल उपमहानगरपालिकाको आधिकारिक पोर्टल।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Butwal Sub-Metropolitan City (Official Notices)', ne: 'बुटवल उपमहानगरपालिका (आधिकारिक सूचना)' },
    feesNote: {
      en: 'Eligibility and fee waivers are published solely in official notices at butwalmun.gov.np.',
      ne: 'योग्यता र शुल्क छुट आधिकारिक सूचनामा मात्र प्रकाशित हुन्छ — butwalmun.gov.np हेर्नुहोस्।',
    },
    procedure: {
      en: 'Check Information Center (सूचना केन्द्र) on butwalmun.gov.np and submit applications through your school or the municipal office.',
      ne: 'butwalmun.gov.np को सूचना केन्द्र हेर्नुहोस् र विद्यालय वा नगर कार्यालयमा आवेदन दिनुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '+977-71-540035',
    isDemonstration: false,
  },
  {
    id: 'srv-waste-mgmt',
    title: { en: 'Solid Waste Pickup & Drainage Coordination', ne: 'फोहोर संकलन तथा ढल निकास समन्वय' },
    category: 'environment_waste',
    description: {
      en: 'How to contact your Ward Office or log a civic complaint about missed waste collection points, dumping spots, or blocked drains.',
      ne: 'छुटेको फोहोर संकलन, जथाभावी फोहोर वा बन्द ढल निकास बारे वडा कार्यालयमा समन्वय वा गुनासो दर्ता गर्ने जानकारी।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Respective Ward Office (Wards 1–19)', ne: 'सम्बन्धित वडा कार्यालय (वडा १–१९)' },
    feesNote: {
      en: 'Confirm household collection schedules and any official charges directly with your Ward Office.',
      ne: 'घरेलु फोहोर संकलन तालिका र आधिकारिक शुल्क सम्बन्धित वडा कार्यालयमा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Sign in to submit a tracked complaint (when database is connected) or contact Butwal Sub-Metropolitan City directly at +977-71-540035.',
      ne: 'ट्र्याक गर्न मिल्ने गुनासो दर्ता गर्न साइन इन गर्नुहोस् वा सिधै +९७७-७१-५४००३५ मा सम्पर्क गर्नुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '+977-71-540035',
    isDemonstration: false,
  },
  {
    id: 'srv-disaster',
    title: { en: 'Disaster Response & Emergency Helplines', ne: 'विपद व्यवस्थापन तथा आपतकालीन हेल्पलाइन' },
    category: 'disaster',
    description: {
      en: 'Verified Government of Nepal emergency shortcodes for flooding, landslides, fire, traffic emergencies, child safety, and women support.',
      ne: 'बाढी, पहिरो, आगलागी, ट्राफिक जोखिम, बालबालिका र महिला सहायताका लागि नेपाल सरकारका प्रमाणित आपतकालीन नम्बरहरू।',
    },
    departmentId: 'dept-dao-rupandehi',
    departmentName: { en: 'Emergency Services & DAO Rupandehi', ne: 'आपतकालीन सेवा तथा जिल्ला प्रशासन कार्यालय रूपन्देही' },
    feesNote: {
      en: 'Police (100), Fire (101), Ambulance (102), Traffic (103), Child (1098), Hello Sarkar (1111), Women (1145), Disaster (1234).',
      ne: 'प्रहरी (१००), दमकल (१०१), एम्बुलेन्स (१०२), ट्राफिक (१०३), बाल (१०९८), हेलो सरकार (११११), महिला (११४५), विपद (१२३४)।',
    },
    procedure: {
      en: 'In active flooding, landslide, or fire emergencies, dial the appropriate emergency shortcode immediately. Do not rely on web forms.',
      ne: 'बाढी, पहिरो वा आगलागी जस्ता आपतकालमा वेब फारमको सट्टा तुरुन्त फोन गर्नुहोस्।',
    },
    officialUrl: OFFICIAL_NEPAL_PORTAL_URL,
    verifiedContact: '1234',
    mapLocationId: 'loc-emergency-ref',
    isDemonstration: false,
  },
  {
    id: 'srv-agriculture',
    title: { en: 'Agriculture & Livestock Support Information', ne: 'कृषि तथा पशुपन्छी सेवा जानकारी' },
    category: 'agriculture',
    description: {
      en: 'Official municipal portal reference for farmers across Butwal wards seeking verified subsidy or technical extension notices.',
      ne: 'प्रमाणित अनुदान तथा कृषि प्राविधिक सूचना खोज्ने किसानका लागि आधिकारिक नगर पोर्टल सन्दर्भ।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Butwal Sub-Metropolitan City', ne: 'बुटवल उपमहानगरपालिका' },
    feesNote: {
      en: 'Confirm subsidy terms and eligibility strictly via official municipal announcements at butwalmun.gov.np.',
      ne: 'अनुदान र योग्यता आधिकारिक नगर सूचना (butwalmun.gov.np) मार्फत मात्र पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Review official notices published on butwalmun.gov.np or contact your Ward Office directly.',
      ne: 'butwalmun.gov.np मा प्रकाशित सूचना हेर्नुहोस् वा वडा कार्यालयमा सम्पर्क गर्नुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '+977-71-540035',
    isDemonstration: false,
  },
  {
    id: 'srv-water-utilities',
    title: { en: 'Drinking Water & Streetlight Issues', ne: 'खानेपानी तथा सडक बत्ती मर्मत जानकारी' },
    category: 'utilities',
    description: {
      en: 'Guidance for documenting roadside pipeline leaks, interrupted supply lines, or non-functional streetlights at intersections.',
      ne: 'पाइप चुहावट, खानेपानी अवरोध वा चोकका अँध्यारा सडक बत्ती रिपोर्ट गर्ने जानकारी।',
    },
    departmentId: 'dept-executive',
    departmentName: { en: 'Municipal Office / Utility Provider', ne: 'नगर कार्यालय / सेवा प्रदायक निकाय' },
    feesNote: {
      en: 'Utility connection fees vary by provider — confirm directly with the authorized water or electricity office.',
      ne: 'नयाँ जडान शुल्क आधिकारिक सेवा प्रदायक कार्यालयमा पुष्टि गर्नुहोस्।',
    },
    procedure: {
      en: 'Note the nearest landmark or pole area (do not post private meter numbers publicly) and contact the municipality at +977-71-540035.',
      ne: 'नजिकको चोक वा पहिचान लेख्नुहोस् (निजी मिटर नम्बर सार्वजनिक नगर्नुहोस्) र +९७७-७१-५४००३५ मा सम्पर्क गर्नुहोस्।',
    },
    officialUrl: OFFICIAL_BUTWAL_PORTAL_URL,
    verifiedContact: '+977-71-540035',
    isDemonstration: false,
  },
];

/**
 * Unverified placeholder entries (demo waste transfer site, unverified library/toilet slots) removed.
 * Only core verified institutions and real geographic features are listed; exact GIS pins await import.
 */
export const PUBLIC_FACILITIES: PublicFacility[] = [
  {
    id: 'fac-municipal-hq',
    name: { en: 'Butwal Sub-Metropolitan Executive Office', ne: 'बुटवल उपमहानगरपालिका कार्यालय' },
    type: 'municipal_office',
    ward: 6,
    areaLabel: { en: 'Butwal-6, Rupandehi (approx. orientation marker)', ne: 'बुटवल-६, रूपन्देही (अनुमानित चिन्ह)' },
    description: {
      en: 'Central municipal office. Phone: +977-71-540035 · Email: info@butwalmun.gov.np · Portal: butwalmun.gov.np.',
      ne: 'नगर कार्यपालिकाको मुख्य कार्यालय। फोन: +९७७-७१-५४००३५ · इमेल: info@butwalmun.gov.np।',
    },
    approximateCoordinates: [27.7009, 83.4622],
    isVerifiedLocation: false,
    isDemonstration: false,
  },
  {
    id: 'fac-dao-rupandehi',
    name: { en: 'District Administration Office, Rupandehi', ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही' },
    type: 'municipal_office',
    ward: null,
    areaLabel: { en: 'Siddharthanagar (Bhairahawa), Rupandehi', ne: 'सिद्धार्थनगर (भैरहवा), रूपन्देही' },
    description: {
      en: 'District office for Citizenship, National ID, and e-Passport services. Phone: +977-071-570159. Hours: Mon–Fri 9:00 AM–5:00 PM.',
      ne: 'नागरिकता, राष्ट्रिय परिचयपत्र र राहदानी सेवाका लागि जिल्ला कार्यालय। फोन: +९७७-०७१-५७०१५९। सोम–शुक्र बिहान ९–बेलुका ५।',
    },
    isVerifiedLocation: false,
    isDemonstration: false,
  },
  {
    id: 'fac-tinau-env',
    name: { en: 'Tinau River Corridor (Environment Focus)', ne: 'तिनाउ नदी क्षेत्र (वातावरण ध्यान)' },
    type: 'environment',
    ward: 2,
    areaLabel: { en: 'Runs north–south through Butwal', ne: 'बुटवल हुँदै उत्तर–दक्षिण बग्ने' },
    description: {
      en: 'Major waterway shaping Butwal’s drainage, riverside green buffers, and seasonal monsoon flood preparedness.',
      ne: 'बुटवलको ढल निकास, हरियाली र मनसुन बाढी पूर्वतयारीसँग जोडिएको प्रमुख नदी।',
    },
    approximateCoordinates: [27.7055, 83.4552],
    isVerifiedLocation: false,
    isDemonstration: false,
  },
  {
    id: 'fac-park-ref',
    name: { en: 'Golpark Foothill Green Area (Orientation)', ne: 'गोलपार्क हरित क्षेत्र (सन्दर्भ)' },
    type: 'park',
    ward: 3,
    areaLabel: { en: 'Golpark, northern Butwal (approx.)', ne: 'गोलपार्क, उत्तरी बुटवल (अनुमानित)' },
    description: {
      en: 'General orientation reference for northern foothill green space near Golpark.',
      ne: 'गोलपार्क नजिकको उत्तरी पहाडी प्रवेशद्वार हरित क्षेत्रको सामान्य सन्दर्भ।',
    },
    approximateCoordinates: [27.7131, 83.4642],
    isVerifiedLocation: false,
    isDemonstration: false,
  },
];

/**
 * Verified official portal notices and public reference guidance only.
 * Fabricated citizen reports, department demo updates, and fake events have been removed.
 */
export const INITIAL_CIVIC_UPDATES: CivicUpdate[] = [
  {
    id: 'REF-BUTWAL-PORTAL',
    title: {
      en: 'Official notices & Citizen Charter: butwalmun.gov.np',
      ne: 'आधिकारिक सूचना र नागरिक वडापत्र: butwalmun.gov.np',
    },
    shortDescription: {
      en: 'Check FY 2082/83 municipal notices, procurement tenders, executive decisions, and the Citizen Charter directly on the official website.',
      ne: 'आ.व. २०८२/८३ का नगर सूचना, बोलपत्र, निर्णय तथा नागरिक वडापत्र आधिकारिक वेबसाइटमा सिधै हेर्नुहोस्।',
    },
    fullDescription: {
      en: 'Source: Butwal Sub-Metropolitan City (https://butwalmun.gov.np) · Verified 2026-12-26. Hamro Butwal does not republish unverified breaking news. For legally binding notices, tenders, tax deadlines, and official ward decisions, consult the Information Center (सूचना केन्द्र) at butwalmun.gov.np or call +977-71-540035.',
      ne: 'स्रोत: बुटवल उपमहानगरपालिका (https://butwalmun.gov.np) · प्रमाणित मिति २०२६-१२-२६। आधिकारिक सूचना, बोलपत्र र निर्णयका लागि वेबसाइटको सूचना केन्द्र हेर्नुहोस् वा +९७७-७१-५४००३५ मा सम्पर्क गर्नुहोस्।',
    },
    category: 'notice',
    ward: null,
    location: { en: 'Citywide (Wards 1–19)', ne: 'नगरव्यापी (वडा १–१९)' },
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified · Dec 26, 2026', ne: 'प्रमाणित · २६ डिसेम्बर २०२६' },
    status: 'active',
    sourceType: 'municipal_announcement',
    sourceLabel: { en: 'Official Portal Reference', ne: 'आधिकारिक पोर्टल सन्दर्भ' },
    departmentOrIssuer: { en: 'Butwal Sub-Metropolitan City', ne: 'बुटवल उपमहानगरपालिका' },
    isFeatured: true,
    isDemonstration: false,
  },
  {
    id: 'REF-ESERVICE',
    title: {
      en: 'Digital Citizen Charter & e-Services: eservice.butwalmun.gov.np',
      ne: 'डिजिटल नागरिक वडापत्र र ई-सेवा: eservice.butwalmun.gov.np',
    },
    shortDescription: {
      en: 'Reference link to Butwal Sub-Metropolitan City’s e-service and digital charter portal for document checklists and fees.',
      ne: 'आवश्यक कागजात र शुल्क विवरणका लागि बुटवल उपमहानगरपालिकाको ई-सेवा तथा डिजिटल वडापत्र पोर्टल।',
    },
    fullDescription: {
      en: 'Source: Butwal Sub-Metropolitan City e-Service Portal (https://eservice.butwalmun.gov.np) · Verified 2026-12-26. Always confirm current required documents and applicable fees via the official portal or your Ward Office before submitting applications.',
      ne: 'स्रोत: बुटवल उपमहानगरपालिका ई-सेवा पोर्टल (https://eservice.butwalmun.gov.np) · प्रमाणित मिति २०२६-१२-२६। आवेदन अघि आधिकारिक शुल्क र कागजात वडा कार्यालय वा पोर्टलमा पुष्टि गर्नुहोस्।',
    },
    category: 'public_service',
    ward: null,
    location: { en: 'Online Portal (Wards 1–19)', ne: 'अनलाइन पोर्टल (वडा १–१९)' },
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified · Dec 26, 2026', ne: 'प्रमाणित · २६ डिसेम्बर २०२६' },
    status: 'active',
    sourceType: 'municipal_announcement',
    sourceLabel: { en: 'Official Portal Reference', ne: 'आधिकारिक पोर्टल सन्दर्भ' },
    departmentOrIssuer: { en: 'Butwal Sub-Metropolitan City', ne: 'बुटवल उपमहानगरपालिका' },
    isDemonstration: false,
  },
  {
    id: 'REF-DAO-RUPANDEHI',
    title: {
      en: 'Citizenship, NID & e-Passport desk: DAO Rupandehi',
      ne: 'नागरिकता, राष्ट्रिय परिचयपत्र र राहदानी: जिल्ला प्रशासन रूपन्देही',
    },
    shortDescription: {
      en: 'Office hours Mon–Fri 9:00 AM–5:00 PM. Main phone: +977-071-570159 · Citizenship desk: +977-071-572658.',
      ne: 'सोम–शुक्र बिहान ९:००–बेलुका ५:००। मुख्य फोन: +९७७-०७१-५७०१५९ · नागरिकता शाखा: +९७७-०७१-५७२६५८।',
    },
    fullDescription: {
      en: 'Source: District Administration Office, Rupandehi (https://daorupandehi.moha.gov.np) · Verified 2026-12-26. Located in Siddharthanagar (Bhairahawa). Handles citizenship certificates & copies, National ID enrollment, e-Passport issuance/renewal, NGO registration, and disaster relief coordination. Closed Saturdays and public holidays.',
      ne: 'स्रोत: जिल्ला प्रशासन कार्यालय, रूपन्देही (https://daorupandehi.moha.gov.np) · प्रमाणित मिति २०२६-१२-२६। सिद्धार्थनगर (भैरहवा) स्थित। नागरिकता, परिचयपत्र, राहदानी र विपद समन्वय सेवा उपलब्ध।',
    },
    category: 'public_service',
    ward: null,
    location: { en: 'Siddharthanagar, Rupandehi', ne: 'सिद्धार्थनगर, रूपन्देही' },
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified · Dec 26, 2026', ne: 'प्रमाणित · २६ डिसेम्बर २०२६' },
    status: 'active',
    sourceType: 'municipal_announcement',
    sourceLabel: { en: 'Official Government Office', ne: 'आधिकारिक सरकारी कार्यालय' },
    departmentOrIssuer: { en: 'DAO Rupandehi (MoHA)', ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही' },
    isDemonstration: false,
  },
  {
    id: 'REF-EMERGENCY-CODES',
    title: {
      en: 'Verified emergency shortcodes for Nepal & Butwal',
      ne: 'नेपाल तथा बुटवलका प्रमाणित आपतकालीन नम्बरहरू',
    },
    shortDescription: {
      en: 'Police 100 · Fire 101 · Ambulance 102 · Traffic 103 · Child 1098 · Hello Sarkar 1111 · Women 1145 · Disaster 1234.',
      ne: 'प्रहरी १०० · दमकल १०१ · एम्बुलेन्स १०२ · ट्राफिक १०३ · बाल १०९८ · हेलो सरकार ११११ · महिला ११४५ · विपद १२३४।',
    },
    fullDescription: {
      en: 'Source: Government of Nepal public emergency shortcodes · Verified 2026-12-26. Hamro Butwal does not carry a live highway, flood, or dispatch feed. Always call emergency numbers directly in urgent situations.',
      ne: 'स्रोत: नेपाल सरकारका सार्वजनिक आपतकालीन नम्बरहरू · प्रमाणित मिति २०२६-१२-२६। तत्काल जोखिम वा आपतकालमा सिधै फोन गर्नुहोस्।',
    },
    category: 'notice',
    ward: null,
    location: { en: 'Citywide & National', ne: 'नगरव्यापी तथा राष्ट्रिय' },
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified · Dec 26, 2026', ne: 'प्रमाणित · २६ डिसेम्बर २०२६' },
    status: 'active',
    sourceType: 'municipal_announcement',
    sourceLabel: { en: 'Verified Public Safety Reference', ne: 'प्रमाणित जनसुरक्षा सन्दर्भ' },
    departmentOrIssuer: { en: 'Government of Nepal', ne: 'नेपाल सरकार' },
    isDemonstration: false,
  },
];

/**
 * Concise verified official government portal directory entries.
 * All fabricated news articles and demo event placeholders have been removed.
 */
export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'dir-butwalmun',
    title: {
      en: 'Butwal Sub-Metropolitan City — Official Notices & Information Center',
      ne: 'बुटवल उपमहानगरपालिका — आधिकारिक सूचना तथा जानकारी केन्द्र',
    },
    summary: {
      en: 'Direct portal link for FY 2082/83 municipal notices, procurement tenders, executive decisions, and the Citizen Charter.',
      ne: 'आ.व. २०८२/८३ का नगर सूचना, बोलपत्र, निर्णय तथा नागरिक वडापत्रका लागि आधिकारिक पोर्टल।',
    },
    body: [
      {
        en: 'For legally binding municipal notices, executive decisions, procurement tenders, and tax announcements, always consult the official website of Butwal Sub-Metropolitan City at https://butwalmun.gov.np.',
        ne: 'आधिकारिक निर्णय, बोलपत्र, कर सूचना र सार्वजनिक जानकारीका लागि सधैं बुटवल उपमहानगरपालिकाको वेबसाइट https://butwalmun.gov.np हेर्नुहोस्।',
      },
      {
        en: 'Verified office contact: +977-71-540035 · Email: info@butwalmun.gov.np · IT desk: ito.butwalmun@gmail.com. Last verified: 2026-12-26.',
        ne: 'प्रमाणित सम्पर्क: +९७७-७१-५४००३५ · इमेल: info@butwalmun.gov.np · सूचना प्रविधि: ito.butwalmun@gmail.com। अन्तिम प्रमाणीकरण: २०२६-१२-२६।',
      },
    ],
    category: 'municipal',
    ward: null,
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified Portal · Dec 26, 2026', ne: 'प्रमाणित पोर्टल · २६ डिसेम्बर २०२६' },
    publisher: { en: 'Butwal Sub-Metropolitan City', ne: 'बुटवल उपमहानगरपालिका' },
    isOfficialMunicipalNotice: true,
    isDemonstration: false,
    isFeatured: true,
    externalUrl: OFFICIAL_BUTWAL_PORTAL_URL,
  },
  {
    id: 'dir-dao-rupandehi',
    title: {
      en: 'District Administration Office, Rupandehi — Official Portal',
      ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही — आधिकारिक पोर्टल',
    },
    summary: {
      en: 'Official district portal covering citizenship, National ID (NID), e-Passport, NGO registration, and disaster coordination.',
      ne: 'नागरिकता, राष्ट्रिय परिचयपत्र, राहदानी, संस्था दर्ता तथा विपद समन्वयका लागि आधिकारिक जिल्ला पोर्टल।',
    },
    body: [
      {
        en: 'Located in Siddharthanagar (Bhairahawa), District Administration Office, Rupandehi provides citizenship certificates & copies, National ID enrollment, e-Passport issuance/renewal, and law & order coordination.',
        ne: 'सिद्धार्थनगर (भैरहवा) स्थित जिल्ला प्रशासन कार्यालय, रूपन्देहीले नागरिकता, राष्ट्रिय परिचयपत्र, राहदानी तथा शान्ति सुरक्षा समन्वय सेवा प्रदान गर्दछ।',
      },
      {
        en: 'Office hours: Mon–Fri 9:00 AM–5:00 PM (closed Saturdays & public holidays). Phone: +977-071-570159 · Citizenship desk: +977-071-572658 · Toll-free: 1618071521053. Last verified: 2026-12-26.',
        ne: 'कार्यालय समय: सोम–शुक्र बिहान ९–बेलुका ५। फोन: +९७७-०७१-५७०१५९ · नागरिकता शाखा: +९७७-०७१-५७२६५८। अन्तिम प्रमाणीकरण: २०२६-१२-२६।',
      },
    ],
    category: 'municipal',
    ward: null,
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified Portal · Dec 26, 2026', ne: 'प्रमाणित पोर्टल · २६ डिसेम्बर २०२६' },
    publisher: { en: 'DAO Rupandehi (MoHA)', ne: 'जिल्ला प्रशासन कार्यालय, रूपन्देही' },
    isOfficialMunicipalNotice: true,
    isDemonstration: false,
    externalUrl: OFFICIAL_DAO_RUPANDEHI_URL,
  },
  {
    id: 'dir-lumbini-ocmcm',
    title: {
      en: 'Office of the Chief Minister & Council of Ministers — Lumbini Province',
      ne: 'मुख्यमन्त्री तथा मन्त्रिपरिषद्को कार्यालय — लुम्बिनी प्रदेश',
    },
    summary: {
      en: 'Official executive portal of Lumbini Province for cabinet decisions, provincial notices, and governance updates.',
      ne: 'मन्त्रिपरिषद् निर्णय, प्रदेश सूचना तथा शासन अद्यावधिकका लागि लुम्बिनी प्रदेशको आधिकारिक पोर्टल।',
    },
    body: [
      {
        en: 'Consult https://ocmcm.lumbini.gov.np for verified executive announcements, policies, and official decisions of Lumbini Province. Last verified: 2026-12-26.',
        ne: 'लुम्बिनी प्रदेश सरकारका प्रमाणित घोषणा, नीति तथा निर्णयहरूका लागि https://ocmcm.lumbini.gov.np हेर्नुहोस्। अन्तिम प्रमाणीकरण: २०२६-१२-२६।',
      },
    ],
    category: 'awareness',
    ward: null,
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified Portal · Dec 26, 2026', ne: 'प्रमाणित पोर्टल · २६ डिसेम्बर २०२६' },
    publisher: { en: 'OCMCM, Lumbini Province', ne: 'मुख्यमन्त्री कार्यालय, लुम्बिनी प्रदेश' },
    isOfficialMunicipalNotice: true,
    isDemonstration: false,
    externalUrl: OFFICIAL_LUMBINI_OCMCM_URL,
  },
  {
    id: 'dir-lumbini-ppc',
    title: {
      en: 'Lumbini Province Planning Commission — Plans & Policy Disclosures',
      ne: 'प्रदेश योजना आयोग, लुम्बिनी प्रदेश — योजना तथा नीति प्रकाशन',
    },
    summary: {
      en: 'Official provincial planning portal for periodic development plans and policy frameworks (distinct from OCMCM).',
      ne: 'आवधिक विकास योजना तथा नीति ढाँचाका लागि आधिकारिक प्रदेश योजना आयोगको पोर्टल।',
    },
    body: [
      {
        en: 'The Lumbini Province Planning Commission (https://ppc.lumbini.gov.np) publishes provincial planning documents and policy studies. Note: It is separate from the Office of the Chief Minister (ocmcm.lumbini.gov.np). Last verified: 2026-12-26.',
        ne: 'प्रदेश योजना आयोग (https://ppc.lumbini.gov.np) ले प्रदेशस्तरीय योजना र नीति अध्ययन प्रकाशित गर्दछ। अन्तिम प्रमाणीकरण: २०२६-१२-२६।',
      },
    ],
    category: 'infrastructure',
    ward: null,
    dateIso: '2026-12-26',
    displayDate: { en: 'Verified Portal · Dec 26, 2026', ne: 'प्रमाणित पोर्टल · २६ डिसेम्बर २०२६' },
    publisher: { en: 'Lumbini Province Planning Commission', ne: 'प्रदेश योजना आयोग, लुम्बिनी प्रदेश' },
    isOfficialMunicipalNotice: true,
    isDemonstration: false,
    externalUrl: OFFICIAL_LUMBINI_PPC_URL,
  },
];

/**
 * Fabricated demo projects (PRJ-01..PRJ-04) have been removed.
 * Verified municipal development projects will appear here once imported from official sources.
 */
export const DEVELOPMENT_PROJECTS: DevelopmentProject[] = [];

export const BUDGET_TRANSPARENCY_RECORDS: BudgetRecord[] = [
  {
    id: 'bud-annual',
    scope: 'annual',
    title: { en: 'Annual Municipal Budget', ne: 'वार्षिक नगर बजेट' },
    fiscalPeriod: { en: 'Official fiscal year documents', ne: 'आधिकारिक आर्थिक वर्षका दस्तावेज' },
    summary: {
      en: 'No fabricated budget totals are displayed here. Consult verified annual budget documents directly from Butwal Sub-Metropolitan City.',
      ne: 'यहाँ कुनै काल्पनिक बजेट रकम राखिएको छैन। प्रमाणित वार्षिक बजेट butwalmun.gov.np बाट हेर्नुहोस्।',
    },
    amountLabel: { en: 'Pending official import', ne: 'आधिकारिक डेटा प्रतीक्षित' },
    verificationStatus: 'pending_official_source',
    officialPortalUrl: OFFICIAL_BUTWAL_PORTAL_URL,
  },
  {
    id: 'bud-ward',
    scope: 'ward',
    title: { en: 'Ward-Level Allocations (1–19)', ne: 'वडास्तरीय विनियोजन (१–१९)' },
    fiscalPeriod: { en: 'By ward number', ne: 'वडा नम्बर अनुसार' },
    summary: {
      en: 'Reserved for verified per-ward allocation disclosures once machine-readable municipal data is published and imported.',
      ne: 'प्रमाणित वडागत बजेट विवरण उपलब्ध भएपछि देखाइने स्थान।',
    },
    amountLabel: { en: 'Pending official import', ne: 'आधिकारिक डेटा प्रतीक्षित' },
    verificationStatus: 'pending_official_source',
    officialPortalUrl: OFFICIAL_BUTWAL_PORTAL_URL,
  },
  {
    id: 'bud-provincial',
    scope: 'department',
    title: { en: 'Provincial Planning Frameworks', ne: 'प्रदेशस्तरीय योजना ढाँचा' },
    fiscalPeriod: { en: 'Lumbini Province Planning Commission', ne: 'प्रदेश योजना आयोग, लुम्बिनी प्रदेश' },
    summary: {
      en: 'Access official Lumbini Province periodic development plans and policy publications directly at ppc.lumbini.gov.np.',
      ne: 'लुम्बिनी प्रदेशका आवधिक विकास योजना तथा नीति प्रकाशन ppc.lumbini.gov.np मा हेर्नुहोस्।',
    },
    amountLabel: { en: 'View official portal', ne: 'आधिकारिक पोर्टल हेर्नुहोस्' },
    verificationStatus: 'pending_official_source',
    officialPortalUrl: OFFICIAL_LUMBINI_PPC_URL,
  },
  {
    id: 'bud-proc',
    scope: 'procurement',
    title: { en: 'Public Procurement & Audits', ne: 'सार्वजनिक खरिद तथा लेखापरीक्षण' },
    fiscalPeriod: { en: 'Official notices & reports', ne: 'आधिकारिक सूचना र प्रतिवेदन' },
    summary: {
      en: 'Consult butwalmun.gov.np for verified tender announcements, contract awards, and public audit reports.',
      ne: 'प्रमाणित बोलपत्र, ठेक्का र लेखापरीक्षण प्रतिवेदनका लागि butwalmun.gov.np हेर्नुहोस्।',
    },
    amountLabel: { en: 'View official portal', ne: 'आधिकारिक पोर्टल हेर्नुहोस्' },
    verificationStatus: 'pending_official_source',
    officialPortalUrl: OFFICIAL_BUTWAL_PORTAL_URL,
  },
];

/**
 * Unverified demo map markers (fake waste transfer pin, unverified ward building pins, school placeholder) removed.
 * Retained items are orientation anchors explicitly labelled approximate pending official GIS coordinates.
 */
export const EXPLORE_MAP_LOCATIONS: MapLocation[] = [
  {
    id: 'loc-municipal-hq',
    title: { en: 'Butwal Sub-Metropolitan Office (Approx.)', ne: 'बुटवल उपमहानगर कार्यालय (अनुमानित)' },
    layer: 'municipal_offices',
    ward: 6,
    description: {
      en: 'Central executive office. Phone: +977-71-540035 · Email: info@butwalmun.gov.np · Portal: butwalmun.gov.np.',
      ne: 'मुख्य कार्यपालिका कार्यालय। फोन: +९७७-७१-५४००३५ · इमेल: info@butwalmun.gov.np।',
    },
    areaLabel: { en: 'Central Butwal (approx. orientation marker)', ne: 'मध्य बुटवल (अनुमानित चिन्ह)' },
    coordinates: [27.7009, 83.4622],
    isApproximate: true,
    isVerified: false,
    relatedRoute: 'services',
    relatedRouteLabel: { en: 'Browse municipal services', ne: 'नगर सेवा हेर्नुहोस्' },
  },
  {
    id: 'loc-health-ref',
    title: { en: 'Hospital Line Area (Orientation)', ne: 'अस्पताल लाइन क्षेत्र (सन्दर्भ)' },
    layer: 'hospitals',
    ward: 6,
    description: {
      en: 'General orientation marker for Hospital Line area. For medical emergencies dial Ambulance 102.',
      ne: 'अस्पताल लाइन क्षेत्रको सामान्य सन्दर्भ चिन्ह। आपतकालमा एम्बुलेन्स १०२ मा फोन गर्नुहोस्।',
    },
    areaLabel: { en: 'Hospital Line (approx.)', ne: 'अस्पताल लाइन (अनुमानित)' },
    coordinates: [27.6989, 83.4638],
    isApproximate: true,
    isVerified: false,
    relatedRoute: 'services',
    relatedRouteLabel: { en: 'View health services', ne: 'स्वास्थ्य सेवा हेर्नुहोस्' },
  },
  {
    id: 'loc-park-ref',
    title: { en: 'Golpark Foothill Green Area (Orientation)', ne: 'गोलपार्क हरित क्षेत्र (सन्दर्भ)' },
    layer: 'parks',
    ward: 3,
    description: {
      en: 'Orientation marker for northern foothill green space near Golpark.',
      ne: 'गोलपार्क पहाडी प्रवेशद्वार नजिकको हरित क्षेत्रको सामान्य सन्दर्भ।',
    },
    areaLabel: { en: 'Golpark (approx.)', ne: 'गोलपार्क (अनुमानित)' },
    coordinates: [27.7131, 83.4642],
    isApproximate: true,
    isVerified: false,
    relatedRoute: 'city',
    relatedRouteLabel: { en: 'Explore city environment', ne: 'नगर वातावरण हेर्नुहोस्' },
  },
  {
    id: 'loc-emergency-ref',
    title: { en: 'Emergency Helplines (100/101/102/103/1234)', ne: 'आपतकालीन नम्बर (१००/१०१/१०२/१०३/१२३४)' },
    layer: 'emergency',
    ward: null,
    description: {
      en: 'Police 100 · Fire 101 · Ambulance 102 · Traffic 103 · Disaster 1234. Call directly in urgent emergencies.',
      ne: 'प्रहरी १०० · दमकल १०१ · एम्बुलेन्स १०२ · ट्राफिक १०३ · विपद १२३४। आपतकालमा तुरुन्त फोन गर्नुहोस्।',
    },
    areaLabel: { en: 'Citywide hotlines (approx. pin)', ne: 'नगरव्यापी हटलाइन (अनुमानित चिन्ह)' },
    coordinates: [27.7052, 83.4596],
    isApproximate: true,
    isVerified: false,
    relatedRoute: 'about',
    relatedRouteLabel: { en: 'Emergency & official contacts', ne: 'आपतकालीन र आधिकारिक सम्पर्क' },
  },
  {
    id: 'loc-infra-ref',
    title: { en: 'Tinau Riverside Public Corridor (Orientation)', ne: 'तिनाउ नदी किनार सार्वजनिक क्षेत्र (सन्दर्भ)' },
    layer: 'facilities',
    ward: 2,
    description: {
      en: 'Public corridor along the Tinau River — relevant for drainage, bridges, and seasonal monsoon preparedness.',
      ne: 'तिनाउ नदी किनारको सार्वजनिक क्षेत्र — ढल निकास, पुल र मनसुन पूर्वतयारीसँग जोडिएको।',
    },
    areaLabel: { en: 'Tinau corridor (approx.)', ne: 'तिनाउ किनार (अनुमानित)' },
    coordinates: [27.7055, 83.4552],
    isApproximate: true,
    isVerified: false,
    relatedRoute: 'city',
    relatedRouteLabel: { en: 'View City Overview', ne: 'नगर परिचय हेर्नुहोस्' },
  },
];
