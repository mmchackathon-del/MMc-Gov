import type { ReferenceLandmark, Ward } from '../types/civic';

/**
 * Approximate reference center coordinates around Butwal Sub-Metropolitan City.
 * Official GIS ward boundary polygons and exact ward office building coordinates are NOT invented here;
 * these points are general visual orientation anchors only.
 *
 * Ward Chairperson names included below are ONLY those returned from official butwalmun.gov.np
 * records during verification (2026-12-26). Wards 15, 17, 18, and 19 are left blank until directly
 * verified from official municipal sources.
 */
export const BUTWAL_MAP_CENTER: [number, number] = [27.7006, 83.4484];

export const REFERENCE_LANDMARKS: ReferenceLandmark[] = [
  {
    id: 'golpark',
    name: { en: 'Golpark', ne: 'गोलपार्क' },
    coordinates: [27.7115, 83.4658],
    wardHint: 'Ward 3 / 4 area (approx.)',
  },
  {
    id: 'traffic-chowk',
    name: { en: 'Traffic Chowk', ne: 'ट्राफिक चोक' },
    coordinates: [27.7034, 83.4607],
    wardHint: 'Ward 4 / 6 area (approx.)',
  },
  {
    id: 'milanchowk',
    name: { en: 'Milanchowk', ne: 'मिलनचोक' },
    coordinates: [27.6948, 83.4602],
    wardHint: 'Ward 8 / 9 area (approx.)',
  },
  {
    id: 'kalikanagar',
    name: { en: 'Kalikanagar', ne: 'कालिकानगर' },
    coordinates: [27.6845, 83.4582],
    wardHint: 'Ward 10 / 11 area (approx.)',
  },
  {
    id: 'yogikuti',
    name: { en: 'Yogikuti', ne: 'योगीकुटी' },
    coordinates: [27.6745, 83.4648],
    wardHint: 'Ward 11 area (approx.)',
  },
];

export const BUTWAL_WARDS: Ward[] = [
  { number: 1, label: { en: 'Ward 1', ne: 'वडा १' }, chairperson: 'Narendra Basnet', areaHint: { en: 'Historic Butwal core (approx.)', ne: 'पुरानो बुटवल क्षेत्र (अनुमानित)' }, approximateCenter: [27.7072, 83.4612] },
  { number: 2, label: { en: 'Ward 2', ne: 'वडा २' }, chairperson: 'Sunil Shakya', areaHint: { en: 'Tinau riverside west (approx.)', ne: 'तिनाउ नदी किनार (अनुमानित)' }, approximateCenter: [27.7048, 83.4545] },
  { number: 3, label: { en: 'Ward 3', ne: 'वडा ३' }, chairperson: 'Bishnu Dhakal', areaHint: { en: 'Golpark / Jyotinagar side (approx.)', ne: 'गोलपार्क / ज्योतिनगर क्षेत्र (अनुमानित)' }, approximateCenter: [27.7122, 83.4652] },
  { number: 4, label: { en: 'Ward 4', ne: 'वडा ४' }, chairperson: 'Narishwor Sharma', areaHint: { en: 'Traffic Chowk / Amarpath side (approx.)', ne: 'ट्राफिक चोक / अमरपथ क्षेत्र (अनुमानित)' }, approximateCenter: [27.7038, 83.4628] },
  { number: 5, label: { en: 'Ward 5', ne: 'वडा ५' }, chairperson: 'Hari Prasad Shrestha', areaHint: { en: 'Central bazaar corridor (approx.)', ne: 'मध्य बजार क्षेत्र (अनुमानित)' }, approximateCenter: [27.7016, 83.4578] },
  { number: 6, label: { en: 'Ward 6', ne: 'वडा ६' }, chairperson: 'Lok Nath Nyaupane', areaHint: { en: 'Haat Bazaar / Hospital side (approx.)', ne: 'हाटबजार / अस्पताल क्षेत्र (अनुमानित)' }, approximateCenter: [27.6998, 83.4631] },
  { number: 7, label: { en: 'Ward 7', ne: 'वडा ७' }, chairperson: 'Padam Raj Gaha', areaHint: { en: 'Deepnagar east corridor (approx.)', ne: 'दीपनगर पूर्वी क्षेत्र (अनुमानित)' }, approximateCenter: [27.6995, 83.4702] },
  { number: 8, label: { en: 'Ward 8', ne: 'वडा ८' }, chairperson: 'Yagya Prasad Pangeni', areaHint: { en: 'Sukkhanagar area (approx.)', ne: 'सुक्खानगर क्षेत्र (अनुमानित)' }, approximateCenter: [27.6954, 83.4656] },
  { number: 9, label: { en: 'Ward 9', ne: 'वडा ९' }, chairperson: 'Pradip Kumar Shrestha', areaHint: { en: 'Milanchowk commercial hub (approx.)', ne: 'मिलनचोक क्षेत्र (अनुमानित)' }, approximateCenter: [27.6939, 83.4589] },
  { number: 10, label: { en: 'Ward 10', ne: 'वडा १०' }, chairperson: 'Bal Bahadur Pun', areaHint: { en: 'Kalikanagar / Ramnagar side (approx.)', ne: 'कालिकानगर / रामनगर क्षेत्र (अनुमानित)' }, approximateCenter: [27.6881, 83.4622] },
  { number: 11, label: { en: 'Ward 11', ne: 'वडा ११' }, chairperson: 'Ramchandra Chhetri', areaHint: { en: 'Kalikanagar / Yogikuti corridor (approx.)', ne: 'कालिकानगर / योगीकुटी क्षेत्र (अनुमानित)' }, approximateCenter: [27.6795, 83.4605] },
  { number: 12, label: { en: 'Ward 12', ne: 'वडा १२' }, chairperson: 'Dilli Prasad Sharma Upadhyaya', areaHint: { en: 'Tamnagar / western corridor (approx.)', ne: 'तामनगर / पश्चिमी क्षेत्र (अनुमानित)' }, approximateCenter: [27.6932, 83.4285] },
  { number: 13, label: { en: 'Ward 13', ne: 'वडा १३' }, chairperson: 'Narayan Prasad Pun', areaHint: { en: 'Belbas area (approx.)', ne: 'बेलबास क्षेत्र (अनुमानित)' }, approximateCenter: [27.6978, 83.4408] },
  { number: 14, label: { en: 'Ward 14', ne: 'वडा १४' }, chairperson: 'Dadhiram Nyaupane', areaHint: { en: 'Tamnagar south (approx.)', ne: 'तामनगर दक्षिण क्षेत्र (अनुमानित)' }, approximateCenter: [27.6852, 83.4184] },
  { number: 15, label: { en: 'Ward 15', ne: 'वडा १५' }, areaHint: { en: 'Semlar north-west (approx.)', ne: 'सेमलार क्षेत्र (अनुमानित)' }, approximateCenter: [27.6768, 83.4046] },
  { number: 16, label: { en: 'Ward 16', ne: 'वडा १६' }, chairperson: 'Krishna Prasad Paudel', areaHint: { en: 'Semlar south-west (approx.)', ne: 'सेमलार दक्षिण क्षेत्र (अनुमानित)' }, approximateCenter: [27.6695, 83.4125] },
  { number: 17, label: { en: 'Ward 17', ne: 'वडा १७' }, areaHint: { en: 'Motipur north (approx.)', ne: 'मोतीपुर उत्तर क्षेत्र (अनुमानित)' }, approximateCenter: [27.6712, 83.4315] },
  { number: 18, label: { en: 'Ward 18', ne: 'वडा १८' }, areaHint: { en: 'Motipur east (approx.)', ne: 'मोतीपुर पूर्व क्षेत्र (अनुमानित)' }, approximateCenter: [27.6648, 83.4465] },
  { number: 19, label: { en: 'Ward 19', ne: 'वडा १९' }, areaHint: { en: 'Southern highway approach (approx.)', ne: 'दक्षिणी राजमार्ग क्षेत्र (अनुमानित)' }, approximateCenter: [27.6584, 83.4352] },
];
