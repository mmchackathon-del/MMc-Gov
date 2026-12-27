import type { CityAlert, CivicIssue, QuickActionItem } from '../types/civic';

/**
 * All records in this file are Phase 1 DEMONSTRATION data.
 * No personal contact information is stored or exposed in public issue records.
 */
export const DEMO_CITY_ALERTS: CityAlert[] = [
  {
    id: 'alert-siddhababa',
    type: 'highway',
    title: { en: 'Siddhababa Highway', ne: 'सिद्धबाबा राजमार्ग' },
    statusText: { en: 'Clear (Demo Status)', ne: 'खुला (नमुना विवरण)' },
    tone: 'ok',
  },
  {
    id: 'alert-waste',
    type: 'waste',
    title: { en: 'Ward 1–19 Waste Collection', ne: 'वडा १–१९ फोहोर संकलन' },
    statusText: { en: 'On Schedule (Demo)', ne: 'नियमित (नमुना)' },
    tone: 'info',
  },
  {
    id: 'alert-emergency',
    type: 'emergency',
    title: { en: 'Emergency', ne: 'आपतकालीन सेवा' },
    statusText: { en: 'Police 100 / Ambulance 102', ne: 'प्रहरी १०० / एम्बुलेन्स १०२' },
    tone: 'urgent',
  },
];

export const DEMO_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'siddhababa',
    title: { en: 'Road & Siddhababa Alert', ne: 'सडक र सिद्धबाबा सूचना' },
    summary: {
      en: 'Check sample road advisories and report potholes or obstructions.',
      ne: 'नमुना सडक सूचना हेर्नुहोस् र खाल्डाखुल्डी वा अवरोध रिपोर्ट गर्नुहोस्।',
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
      en: 'Browse Wards 1–19 directory placeholder and official municipal portal.',
      ne: 'वडा १–१९ सूची र आधिकारिक नगरपालिका पोर्टल लिङ्क हेर्नुहोस्।',
    },
    actionLabel: { en: 'Open ward directory', ne: 'वडा सूची खोल्नुहोस्' },
  },
  {
    id: 'health_emergency',
    title: { en: 'Health & Emergency', ne: 'स्वास्थ्य र आपतकालीन सेवा' },
    summary: {
      en: 'Direct dial shortcuts for Police 100, Fire 101, Ambulance 102, Traffic 103.',
      ne: 'प्रहरी १००, दमकल १०१, एम्बुलेन्स १०२ र ट्राफिक १०३ मा छिटो सम्पर्क।',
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

export const INITIAL_DEMO_ISSUES: CivicIssue[] = [
  {
    id: 'BTW-1042',
    title: {
      en: 'Drainage overflow near inner market lane',
      ne: 'भित्री बजार गल्ली नजिक ढल निकास अवरुद्ध',
    },
    category: 'waste',
    ward: 4,
    landmark: { en: 'Near Traffic Chowk', ne: 'ट्राफिक चोक नजिक' },
    description: {
      en: 'Surface drain grate is obstructed by mixed waste and silt after morning rain, causing water pooling along the pedestrian sidewalk.',
      ne: 'बिहानको वर्षापछि फोहोर र माटोले ढलको जाली बन्द हुँदा पैदल यात्रु मार्गमा पानी जमेको छ।',
    },
    status: 'in_progress',
    reportedAt: { en: 'Sample · 2 days ago', ne: 'नमुना · २ दिन अघि' },
    updatedAt: { en: 'Sample · 5 hours ago', ne: 'नमुना · ५ घण्टा अघि' },
    latestUpdate: {
      en: 'Field sanitation team assigned in demonstration workflow; clearing scheduled before evening.',
      ne: 'नमुना कार्यप्रवाह अनुसार सरसफाइ टोली खटाइएको छ; बेलुकीसम्म सफा गर्ने तालिका छ।',
    },
    approximateCoordinates: [27.7031, 83.4614],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Blocked drain photo placeholder', ne: 'अवरुद्ध ढलको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Day 1 · 09:15', ne: 'नमुना दिन १ · ०९:१५' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Demonstration complaint registered and assigned tracking ID BTW-1042.',
          ne: 'नमुना गुनासो दर्ता भई ट्र्याकिङ आईडी BTW-1042 प्रदान गरियो।',
        },
      },
      {
        id: 't2',
        date: { en: 'Sample Day 1 · 16:40', ne: 'नमुना दिन १ · १६:४०' },
        status: 'in_progress',
        department: { en: 'Sanitation & Drainage Unit', ne: 'सरसफाइ तथा ढल व्यवस्थापन शाखा' },
        note: {
          en: 'Location reviewed and routed to Ward 4 field crew for grate clearing.',
          ne: 'स्थान समीक्षा गरी वडा ४ को फिल्ड टोलीलाई सरसफाइका लागि पठाइएको छ।',
        },
      },
    ],
  },
  {
    id: 'BTW-1089',
    title: {
      en: 'Deep pothole forming on service lane junction',
      ne: 'सहायक सडकको चोकमा गहिरो खाल्डो',
    },
    category: 'roads',
    ward: 9,
    landmark: { en: 'Near Milanchowk', ne: 'मिलनचोक नजिक' },
    description: {
      en: 'Asphalt edge has deteriorated beside the turning apron, creating a hazard for two-wheelers and cyclists during low-light hours.',
      ne: 'घुम्ती नजिक कालोपत्रे उप्किएर खाल्डो पर्दा मोटरसाइकल र साइकल यात्रीलाई साँझको समयमा जोखिम भएको छ।',
    },
    status: 'resolved',
    reportedAt: { en: 'Sample · 6 days ago', ne: 'नमुना · ६ दिन अघि' },
    updatedAt: { en: 'Sample · 1 day ago', ne: 'नमुना · १ दिन अघि' },
    latestUpdate: {
      en: 'Temporary cold-mix patch completed and marked resolved in this demonstration record.',
      ne: 'अस्थायी मर्मत सम्पन्न भई यो नमुना अभिलेखमा समाधान भएको जनाइएको छ।',
    },
    approximateCoordinates: [27.6946, 83.4596],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Road surface patch photo placeholder', ne: 'सडक मर्मतको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Day 1 · 08:20', ne: 'नमुना दिन १ · ०८:२०' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Demonstration report logged with approximate landmark reference near Milanchowk.',
          ne: 'मिलनचोक नजिकको अनुमानित स्थान सहित नमुना गुनासो दर्ता गरियो।',
        },
      },
      {
        id: 't2',
        date: { en: 'Sample Day 2 · 11:00', ne: 'नमुना दिन २ · ११:००' },
        status: 'in_progress',
        department: { en: 'Road Maintenance Unit', ne: 'सडक मर्मत शाखा' },
        note: {
          en: 'Inspection verified surface wear; safety marker placed and patch queued.',
          ne: 'निरीक्षणबाट सडक क्षति पुष्टि; सुरक्षा संकेत राखेर मर्मत तालिका तयार गरियो।',
        },
      },
      {
        id: 't3',
        date: { en: 'Sample Day 5 · 15:30', ne: 'नमुना दिन ५ · १५:३०' },
        status: 'resolved',
        department: { en: 'Road Maintenance Unit', ne: 'सडक मर्मत शाखा' },
        note: {
          en: 'Cold-mix patching completed and lane reopened cleanly.',
          ne: 'मर्मत कार्य सम्पन्न भई सडक सुरक्षित रूपमा सञ्चालनमा ल्याइयो।',
        },
      },
    ],
  },
  {
    id: 'BTW-1104',
    title: {
      en: 'Water supply pipeline seepage on roadside',
      ne: 'सडक किनारमा खानेपानी पाइप चुहावट',
    },
    category: 'water',
    ward: 3,
    landmark: { en: 'Near Golpark', ne: 'गोलपार्क नजिक' },
    description: {
      en: 'Continuous clean water trickle emerging from a joint beside the footpath curb during morning supply hours.',
      ne: 'बिहानको पानी वितरण समयमा पैदलमार्ग छेउको पाइप जोर्नीबाट लगातार पानी चुहिरहेको छ।',
    },
    status: 'pending',
    reportedAt: { en: 'Sample · 4 hours ago', ne: 'नमुना · ४ घण्टा अघि' },
    updatedAt: { en: 'Sample · 4 hours ago', ne: 'नमुना · ४ घण्टा अघि' },
    latestUpdate: {
      en: 'Awaiting initial ward verification and plumbing crew routing (sample record).',
      ne: 'वडा प्रमाणीकरण र प्राविधिक टोली खटिने प्रतीक्षामा (नमुना अभिलेख)।',
    },
    approximateCoordinates: [27.7112, 83.4651],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Water leak photo placeholder', ne: 'पाइप चुहावटको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Today · 07:45', ne: 'नमुना आज · ०७:४५' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Logged for review under Water Supply category.',
          ne: 'खानेपानी श्रेणी अन्तर्गत समीक्षाका लागि दर्ता गरियो।',
        },
      },
    ],
  },
  {
    id: 'BTW-1112',
    title: {
      en: 'Faded pedestrian zebra crossing near school zone',
      ne: 'विद्यालय क्षेत्र नजिक मेटिएको जेब्रा क्रसिङ',
    },
    category: 'traffic',
    ward: 10,
    landmark: { en: 'Near Kalikanagar', ne: 'कालिकानगर नजिक' },
    description: {
      en: 'White crossing stripes are barely visible during dusk, slowing safe crossing for students and elders.',
      ne: 'साँझको समयमा जेब्रा क्रसिङका धर्काहरू स्पष्ट नदेखिँदा विद्यार्थी र ज्येष्ठ नागरिकलाई बाटो काट्न कठिन भएको छ।',
    },
    status: 'in_progress',
    reportedAt: { en: 'Sample · 3 days ago', ne: 'नमुना · ३ दिन अघि' },
    updatedAt: { en: 'Sample · Yesterday', ne: 'नमुना · हिजो' },
    latestUpdate: {
      en: 'Traffic coordination review completed in demo workflow; repainting queued.',
      ne: 'नमुना कार्यप्रवाहमा ट्राफिक समन्वय सम्पन्न; पुनः रङरोगनको पालोमा छ।',
    },
    approximateCoordinates: [27.6848, 83.4589],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Crossing visibility photo placeholder', ne: 'जेब्रा क्रसिङको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Day 1 · 10:10', ne: 'नमुना दिन १ · १०:१०' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Issue logged under Traffic & Road Safety.',
          ne: 'ट्राफिक तथा सडक सुरक्षा अन्तर्गत दर्ता गरियो।',
        },
      },
      {
        id: 't2',
        date: { en: 'Sample Day 2 · 14:20', ne: 'नमुना दिन २ · १४:२०' },
        status: 'in_progress',
        department: { en: 'Traffic Coordination Desk', ne: 'ट्राफिक समन्वय डेस्क' },
        note: {
          en: 'Site included in repainting queue (demonstration status).',
          ne: 'रङरोगनको सूचीमा समावेश गरिएको छ (नमुना स्थिति)।',
        },
      },
    ],
  },
  {
    id: 'BTW-1126',
    title: {
      en: 'Uncollected roadside waste pile after market day',
      ne: 'हाटबजारपछि सडक छेउमा थुप्रिएको फोहोर',
    },
    category: 'waste',
    ward: 11,
    landmark: { en: 'Near Yogikuti', ne: 'योगीकुटी नजिक' },
    description: {
      en: 'Overflowing temporary collection corner needs clearing and a signage reminder on pickup days.',
      ne: 'अस्थायी संकलन स्थलमा फोहोर भरिएकाले उठाउन र संकलन दिनको सूचना राख्न आवश्यक छ।',
    },
    status: 'pending',
    reportedAt: { en: 'Sample · 1 day ago', ne: 'नमुना · १ दिन अघि' },
    updatedAt: { en: 'Sample · 1 day ago', ne: 'नमुना · १ दिन अघि' },
    latestUpdate: {
      en: 'Queued for morning pickup route verification (demonstration record).',
      ne: 'बिहानी संकलन रुट प्रमाणीकरणको प्रतीक्षामा (नमुना अभिलेख)।',
    },
    approximateCoordinates: [27.6752, 83.4641],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Collection point photo placeholder', ne: 'फोहोर संकलन स्थलको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Yesterday · 18:05', ne: 'नमुना हिजो · १८:०५' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Reported via public map preview demonstration.',
          ne: 'सार्वजनिक नक्सा नमुना मार्फत रिपोर्ट गरिएको।',
        },
      },
    ],
  },
  {
    id: 'BTW-1131',
    title: {
      en: 'Loose median barrier panel adjusted at intersection',
      ne: 'चोकमा ढल्केको डिभाइडर मर्मत सम्पन्न',
    },
    category: 'traffic',
    ward: 4,
    landmark: { en: 'Near Traffic Chowk', ne: 'ट्राफिक चोक नजिक' },
    description: {
      en: 'One reflective divider panel tilted slightly into the inner lane and has been secured back upright.',
      ne: 'भित्री लेनतर्फ ढल्केको रिफ्लेक्टिभ डिभाइडर पुनः सीधा गरी सुरक्षित गरिएको छ।',
    },
    status: 'resolved',
    reportedAt: { en: 'Sample · 5 days ago', ne: 'नमुना · ५ दिन अघि' },
    updatedAt: { en: 'Sample · 3 days ago', ne: 'नमुना · ३ दिन अघि' },
    latestUpdate: {
      en: 'Panel realigned and verified clear in demonstration log.',
      ne: 'नमुना अभिलेख अनुसार डिभाइडर मिलाई सुरक्षित गरिएको छ।',
    },
    approximateCoordinates: [27.7042, 83.4601],
    isApproximateLocation: true,
    isDemoSample: true,
    photoLabel: { en: 'Traffic divider photo placeholder', ne: 'ट्राफिक डिभाइडरको नमुना तस्वीर स्थान' },
    timeline: [
      {
        id: 't1',
        date: { en: 'Sample Day 1 · 13:00', ne: 'नमुना दिन १ · १३:००' },
        status: 'pending',
        department: { en: 'Resident Desk', ne: 'नागरिक डेस्क' },
        note: {
          en: 'Safety observation submitted near Traffic Chowk.',
          ne: 'ट्राफिक चोक नजिक सुरक्षा अवलोकन दर्ता गरियो।',
        },
      },
      {
        id: 't2',
        date: { en: 'Sample Day 2 · 09:30', ne: 'नमुना दिन २ · ०९:३०' },
        status: 'resolved',
        department: { en: 'Traffic Coordination Desk', ne: 'ट्राफिक समन्वय डेस्क' },
        note: {
          en: 'Barrier secured and verified by field note.',
          ne: 'डिभाइडर सुरक्षित गरी फिल्ड नोटमार्फत पुष्टि गरियो।',
        },
      },
    ],
  },
];

export const EMERGENCY_CONTACTS = [
  { id: 'police', number: '100', label: { en: 'Nepal Police', ne: 'नेपाल प्रहरी' } },
  { id: 'fire', number: '101', label: { en: 'Fire Brigade', ne: 'दमकल सेवा' } },
  { id: 'ambulance', number: '102', label: { en: 'Ambulance', ne: 'एम्बुलेन्स' } },
  { id: 'traffic', number: '103', label: { en: 'Traffic Police', ne: 'ट्राफिक प्रहरी' } },
] as const;

export const OFFICIAL_BUTWAL_PORTAL_URL = 'https://butwalmun.gov.np';
