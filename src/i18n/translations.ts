import type { IssueCategory, IssueStatus, Language, MapFilterCategory } from '../types/civic';

export interface Translations {
  brand: string;
  nav: {
    reportIssue: string;
    highwayTraffic: string;
    wasteWater: string;
    civicServices: string;
    reportCta: string;
    openMenu: string;
    closeMenu: string;
    switchToNepali: string;
    switchToEnglish: string;
    langLabel: string;
  };
  statusStrip: {
    ariaLabel: string;
    demoTag: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtext: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    reportCta: string;
    trackCta: string;
    searchNoResults: string;
    searchIssuesHeading: string;
    searchServicesHeading: string;
    searchWardsHeading: string;
    searchReportPrompt: string;
    imageAlt: string;
    imageCaption: string;
  };
  quickActions: {
    sectionTitle: string;
    sectionSubtitle: string;
  };
  map: {
    sectionTitle: string;
    sectionSubtitle: string;
    approxNotice: string;
    filterGroupLabel: string;
    filters: Record<MapFilterCategory, string>;
    viewMap: string;
    viewList: string;
    loadingMap: string;
    tileFallbackTitle: string;
    tileFallbackDesc: string;
    legendTitle: string;
    selectedEmpty: string;
    selectIssuePrompt: string;
    showingCount: string;
    photoPlaceholderTitle: string;
    approxBadge: string;
    trackThisId: string;
    noFilteredIssues: string;
    resetFilter: string;
    demoRecordLabel: string;
    sessionRecordLabel: string;
    wardLabel: string;
    complaintIdLabel: string;
    categoryLabel: string;
    reportedLabel: string;
    statusLabel: string;
    latestUpdateLabel: string;
    schematicTitle: string;
    schematicHint: string;
  };
  statusLabels: Record<IssueStatus, string>;
  categories: Record<IssueCategory, string>;
  transparency: {
    sectionTitle: string;
    sectionSubtitle: string;
    illustrativeNotice: string;
    metrics: {
      resolvedValue: string;
      resolvedLabel: string;
      resolvedNote: string;
      responseValue: string;
      responseLabel: string;
      responseNote: string;
      wardsValue: string;
      wardsLabel: string;
      wardsNote: string;
    };
    workflowTitle: string;
    steps: Array<{ number: string; title: string; desc: string }>;
  };
  reportModal: {
    title: string;
    subtitle: string;
    demoDisclaimer: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    wardLabel: string;
    wardPlaceholder: string;
    landmarkLabel: string;
    landmarkPlaceholder: string;
    quickLandmarksLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    photoLabel: string;
    photoHint: string;
    removePhoto: string;
    cancel: string;
    submit: string;
    errors: {
      titleRequired: string;
      titleTooShort: string;
      wardInvalid: string;
      landmarkRequired: string;
      descriptionRequired: string;
      descriptionTooShort: string;
      photoInvalidType: string;
      photoTooLarge: string;
    };
    successTitle: string;
    successSubtitle: string;
    generatedIdLabel: string;
    successDemoNote: string;
    trackNewBtn: string;
    viewOnMapBtn: string;
    reportAnotherBtn: string;
  };
  trackModal: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    lookupBtn: string;
    sampleLabel: string;
    sessionIdsLabel: string;
    emptyPrompt: string;
    invalidError: string;
    demoRecordBadge: string;
    timelineTitle: string;
    latestUpdateTitle: string;
    wardField: string;
    submittedField: string;
    categoryField: string;
    statusField: string;
    closeBtn: string;
    privacyNote: string;
  };
  serviceDrawer: {
    closeBtn: string;
    demoNotice: string;
    reportRelatedBtn: string;
    filterMapBtn: string;
    visitOfficialPortal: string;
    directCallLabel: string;
    siddhababa: {
      title: string;
      intro: string;
      statusTitle: string;
      statusText: string;
      guidanceTitle: string;
      guidancePoints: string[];
    };
    waste_drainage: {
      title: string;
      intro: string;
      statusTitle: string;
      statusText: string;
      guidanceTitle: string;
      guidancePoints: string[];
    };
    streetlights_water: {
      title: string;
      intro: string;
      statusTitle: string;
      statusText: string;
      guidanceTitle: string;
      guidancePoints: string[];
    };
    ward_services: {
      title: string;
      intro: string;
      note: string;
    };
    health_emergency: {
      title: string;
      intro: string;
      note: string;
    };
    transit: {
      title: string;
      intro: string;
      note: string;
      guidancePoints: string[];
    };
    about: {
      title: string;
      intro: string;
      points: string[];
      contactHeading: string;
      contactBody: string;
    };
  };
  footer: {
    brandDesc: string;
    emergencyHeading: string;
    directoryHeading: string;
    wardDirectoryBtn: string;
    officialPortalLink: string;
    aboutBtn: string;
    contactBtn: string;
    reportIssueLink: string;
    trackComplaintLink: string;
    disclaimerTitle: string;
    disclaimerText: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'Hamro Butwal',
    nav: {
      reportIssue: 'Report Issue',
      highwayTraffic: 'Highway & Traffic',
      wasteWater: 'Waste & Water',
      civicServices: 'Civic Services',
      reportCta: '+ Report Problem',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      switchToNepali: 'नेपाली',
      switchToEnglish: 'English',
      langLabel: 'Language',
    },
    statusStrip: {
      ariaLabel: 'Demonstration city status alerts',
      demoTag: 'Sample status — not live municipal feed',
    },
    hero: {
      eyebrow: 'Butwal Sub-Metropolitan City · Wards 1–19',
      headline: 'Fixing Butwal, Together.',
      subtext:
        'Report local problems, track municipal responses, and help make every ward of Butwal a better place to live.',
      searchLabel: 'Search services, ward offices, or problems',
      searchPlaceholder: 'Search a service, ward office, or describe a problem...',
      clearSearch: 'Clear search',
      reportCta: 'Report an Issue',
      trackCta: 'Track My Complaint ID',
      searchNoResults: 'No matching sample records found.',
      searchIssuesHeading: 'Matching Sample Issues',
      searchServicesHeading: 'Civic Actions & Guides',
      searchWardsHeading: 'Wards',
      searchReportPrompt: 'Report this problem instead',
      imageAlt: 'Tree-lined boulevard in a foothill city like Butwal beneath green Churia hills in morning daylight',
      imageCaption: 'Butwal Sub-Metropolitan City · Rupandehi, Nepal',
    },
    quickActions: {
      sectionTitle: 'Resident Quick Actions',
      sectionSubtitle: 'Jump straight to common local issues, emergency numbers, or ward reference guides.',
    },
    map: {
      sectionTitle: 'Civic Issue Map Preview',
      sectionSubtitle: 'Explore sample reports across Golpark, Traffic Chowk, Milanchowk, Kalikanagar, and Yogikuti.',
      approxNotice:
        'Map markers use approximate demonstration locations and sample timestamps. No verified live ward boundaries or official dispatch data are shown.',
      filterGroupLabel: 'Filter issues by category',
      filters: {
        all: 'All',
        roads: 'Roads',
        waste: 'Waste',
        water: 'Water',
        traffic: 'Traffic',
        streetlights: 'Streetlights',
        infrastructure: 'Infrastructure',
      },
      viewMap: 'Map view',
      viewList: 'List view',
      loadingMap: 'Loading Butwal map preview...',
      tileFallbackTitle: 'OpenStreetMap tiles unavailable',
      tileFallbackDesc:
        'Showing an offline schematic reference grid so you can still inspect and select issues without an external map tile connection.',
      legendTitle: 'Marker Status',
      selectedEmpty: 'No issue selected',
      selectIssuePrompt: 'Select any marker on the map or item in the list to inspect its demonstration details.',
      showingCount: 'Showing',
      photoPlaceholderTitle: 'Photo placeholder (public preview)',
      approxBadge: 'Approx. location',
      trackThisId: 'Track full timeline',
      noFilteredIssues: 'No issues match the selected filter right now.',
      resetFilter: 'Show all issues',
      demoRecordLabel: 'Demonstration record',
      sessionRecordLabel: 'Submitted in this session',
      wardLabel: 'Ward',
      complaintIdLabel: 'Complaint ID',
      categoryLabel: 'Category',
      reportedLabel: 'Timestamp',
      statusLabel: 'Status',
      latestUpdateLabel: 'Latest update',
      schematicTitle: 'Butwal Reference Grid (Offline Fallback)',
      schematicHint: 'Approximate north–south corridor orientation only — not to scale.',
    },
    statusLabels: {
      pending: 'Pending',
      reported: 'Reported',
      under_review: 'Under Review',
      in_progress: 'In Progress',
      resolved: 'Resolved',
    },
    categories: {
      roads: 'Roads',
      waste: 'Waste',
      water: 'Water',
      traffic: 'Traffic',
      streetlights: 'Streetlights',
      drainage: 'Drainage',
      infrastructure: 'Infrastructure',
    },
    transparency: {
      sectionTitle: 'Transparency & Response Snapshot',
      sectionSubtitle:
        'A transparent view of how civic complaints move from submission to resolution across Butwal’s 19 wards.',
      illustrativeNotice:
        'No fabricated performance figures are displayed. Complaint resolution metrics appear automatically once the live database is connected.',
      metrics: {
        resolvedValue: '—',
        resolvedLabel: 'Issues Resolved',
        resolvedNote: 'Pending live database connection',
        responseValue: '—',
        responseLabel: 'Average First Response Time',
        responseNote: 'Pending live database connection',
        wardsValue: '19 / 19',
        wardsLabel: 'Wards Covered',
        wardsNote: 'Verified Butwal Sub-Metropolitan City scope',
      },
      workflowTitle: 'How grievance tracking is structured',
      steps: [
        {
          number: '01',
          title: 'Report with Landmark',
          desc: 'Residents log an issue with category, ward number, and a clear landmark—no personal details shown publicly.',
        },
        {
          number: '02',
          title: 'Verify & Route',
          desc: 'Reports are intended to group nearby duplicates and route directly to the relevant municipal or ward unit.',
        },
        {
          number: '03',
          title: 'Track to Resolution',
          desc: 'Every issue carries a BTW-XXXX ID with a public timestamped timeline so progress stays accountable.',
        },
      ],
    },
    reportModal: {
      title: 'Report a Local Problem',
      subtitle: 'Log an issue to preview how Hamro Butwal adds it to the map and generates a tracking ID.',
      demoDisclaimer:
        'Local Demonstration Only: Submitting this form stores the report in your current browser session and does NOT submit an official complaint to Butwal Sub-Metropolitan City.',
      titleLabel: 'Issue title',
      titlePlaceholder: 'e.g., Broken streetlight near pedestrian crossing',
      categoryLabel: 'Category',
      wardLabel: 'Ward (1–19)',
      wardPlaceholder: 'Select a ward',
      landmarkLabel: 'Landmark or location',
      landmarkPlaceholder: 'e.g., Near Milanchowk east corner',
      quickLandmarksLabel: 'Quick landmarks:',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Describe what you observed and any immediate safety concern (avoid personal phone numbers or names).',
      photoLabel: 'Optional photo preview (kept locally only)',
      photoHint: 'JPEG, PNG, or WebP up to 5 MB. Live uploads require authenticated Supabase submission.',
      removePhoto: 'Remove photo',
      cancel: 'Cancel',
      submit: 'Submit Demo Report',
      errors: {
        titleRequired: 'Please enter a short title for the issue.',
        titleTooShort: 'Please write at least 6 characters for the title.',
        wardInvalid: 'Please select a valid ward between 1 and 19.',
        landmarkRequired: 'Please enter a nearby landmark or road name.',
        descriptionRequired: 'Please describe the problem so it can be understood.',
        descriptionTooShort: 'Please provide at least 15 characters describing the issue.',
        photoInvalidType: 'Only JPEG, PNG, or WebP image files are allowed.',
        photoTooLarge: 'Image must be 5 MB or smaller.',
      },
      successTitle: 'Demonstration Report Logged',
      successSubtitle: 'Your report has been added to the civic map preview for this session.',
      generatedIdLabel: 'Session Tracking ID',
      successDemoNote:
        'This is a local demonstration record only and has not been sent to any government office. Use the ID above inside Track My Complaint ID during this session.',
      trackNewBtn: 'Track This Complaint',
      viewOnMapBtn: 'View on Map',
      reportAnotherBtn: 'Report Another',
    },
    trackModal: {
      title: 'Track My Complaint ID',
      subtitle: 'Enter a complaint tracking ID to inspect its status and progress timeline.',
      inputLabel: 'Complaint ID',
      inputPlaceholder: 'Enter tracking ID (e.g., BTW-XXXX)',
      lookupBtn: 'Check Status',
      sampleLabel: 'Format:',
      sessionIdsLabel: 'Your session IDs:',
      emptyPrompt: 'Enter a valid tracking ID above to view its status timeline.',
      invalidError: 'No complaint found for that ID. Check your tracking ID or sign in to view live Supabase complaints.',
      demoRecordBadge: 'Demonstration Record — Sample data, not an official municipal filing.',
      timelineTitle: 'Progress Timeline',
      latestUpdateTitle: 'Latest Update',
      wardField: 'Ward',
      submittedField: 'Reported',
      categoryField: 'Category',
      statusField: 'Status',
      closeBtn: 'Close',
      privacyNote: 'Public tracking records omit personal contact information.',
    },
    serviceDrawer: {
      closeBtn: 'Close',
      demoNotice: 'Reference guide only. Live highway, waste, and dispatch feeds are not currently connected.',
      reportRelatedBtn: 'Report a Related Issue',
      filterMapBtn: 'Show Related Issues on Map',
      visitOfficialPortal: 'Visit Official Portal (butwalmun.gov.np)',
      directCallLabel: 'Tap to call',
      siddhababa: {
        title: 'Road & Siddhababa Highway Alert',
        intro:
          'Guidance for checking real road conditions and flagging road surface damage or landslide hazards along approach corridors.',
        statusTitle: 'Highway Status',
        statusText: 'No live Siddhababa highway feed connected. Verify real conditions with local Traffic Police 103 or Police 100 before travel.',
        guidanceTitle: 'What you can report here',
        guidancePoints: [
          'Deep potholes, broken asphalt edges, or uneven road repairs.',
          'Debris, mudslides, or fallen branches blocking sidewalks or lanes.',
          'Missing safety barriers or damaged reflective road dividers.',
        ],
      },
      waste_drainage: {
        title: 'Garbage & Drainage Guide',
        intro:
          'Coordinate local cleanliness concerns across Wards 1–19 by pinpointing missed pickups and blocked surface drains.',
        statusTitle: 'Collection Schedule',
        statusText: 'No live collection schedule feed connected. Confirm ward-level pickup timetables with your Ward Office or call +977-71-540035.',
        guidanceTitle: 'Common reports',
        guidancePoints: [
          'Uncollected roadside waste piles or overflowing corner bins.',
          'Blocked storm drain grates causing rainwater pooling on footpaths.',
          'Open dumping complaints near market lanes or riverbanks.',
        ],
      },
      streetlights_water: {
        title: 'Streetlights & Water Supply',
        intro:
          'Flag dark crossings, faulty street lamps, or clean-water pipeline leaks so maintenance teams can locate them quickly.',
        statusTitle: 'Utility Guidance',
        statusText: 'Do not enter exact meter numbers or private phone numbers in public issue descriptions.',
        guidanceTitle: 'Helpful details to include',
        guidancePoints: [
          'Nearest chowk, school, temple, or shop landmark.',
          'Approximate number of poles out (for streetlight issues).',
          'Whether water seepage is continuous or only during morning supply hours.',
        ],
      },
      ward_services: {
        title: 'Civic & Ward Services (Wards 1–19)',
        intro:
          'Reference index covering all 19 wards of Butwal Sub-Metropolitan City. Exact official office street addresses and ward phone numbers remain pending verification.',
        note: 'For verified notices, citizen charter, and official municipal applications, visit the official Butwal Sub-Metropolitan City portal below.',
      },
      health_emergency: {
        title: 'Health & Emergency Contacts',
        intro:
          'Verified Nepal national emergency shortcodes for urgent assistance. For life-threatening emergencies, call immediately rather than filing an online issue.',
        note: 'Unverified private hospital listings and ambulance schedules are intentionally omitted.',
      },
      transit: {
        title: 'Lumbini–Butwal Transit',
        intro:
          'Share local transit infrastructure concerns such as damaged bus bays, faded zebra crossings, or traffic congestion points. Live route schedules and fares are not published here.',
        note: 'No live bus timing, fare charts, or official operator schedules are invented.',
        guidancePoints: [
          'Faded pedestrian crossings near schools, clinics, and major chowks.',
          'Damaged passenger shelters or inaccessible curb ramps.',
          'Recurring junction congestion or obstructed turning lanes.',
        ],
      },
      about: {
        title: 'About Hamro Butwal & Contact',
        intro:
          'Hamro Butwal is an independent civic platform designed to support resident-first problem reporting and transparent complaint tracking for Butwal Sub-Metropolitan City.',
        points: [
          'Independent platform — NOT an official website of Butwal Sub-Metropolitan City.',
          'No fabricated demo complaints, budgets, performance stats, or live alerts are published.',
          'Verified government links connect directly to butwalmun.gov.np, daorupandehi.moha.gov.np, ocmcm.lumbini.gov.np, and ppc.lumbini.gov.np.',
        ],
        contactHeading: 'Project Contact & Official Channels',
        contactBody:
          'For official municipal grievances or urgent public notices, please contact Butwal Sub-Metropolitan City directly via butwalmun.gov.np (+977-71-540035) or dial emergency numbers 100 / 101 / 102 / 103.',
      },
    },
    footer: {
      brandDesc:
        'An independent civic problem-solving platform helping residents access verified public service links, emergency numbers, and complaint tracking across Butwal’s 19 wards.',
      emergencyHeading: 'Emergency Contacts',
      directoryHeading: 'Civic Links',
      wardDirectoryBtn: 'Ward Office Directory (1–19)',
      officialPortalLink: 'Official Butwal Municipality Portal',
      aboutBtn: 'About Hamro Butwal',
      contactBtn: 'Contact & Project Info',
      reportIssueLink: 'Report a Problem',
      trackComplaintLink: 'Track My Complaint ID',
      disclaimerTitle: 'Independent Platform Disclaimer',
      disclaimerText:
        'Hamro Butwal is an independent civic platform and is NOT an official website of Butwal Sub-Metropolitan City. Official portal links and emergency numbers are verified; live complaint tracking requires Supabase configuration.',
      copyright: '© 2026 Hamro Butwal · Independent Civic Platform',
    },
  },
  ne: {
    brand: 'हाम्रो बुटवल',
    nav: {
      reportIssue: 'समस्या रिपोर्ट',
      highwayTraffic: 'राजमार्ग र ट्राफिक',
      wasteWater: 'फोहोर र खानेपानी',
      civicServices: 'नागरिक सेवा',
      reportCta: '+ समस्या रिपोर्ट गर्नुहोस्',
      openMenu: 'मेनु खोल्नुहोस्',
      closeMenu: 'मेनु बन्द गर्नुहोस्',
      switchToNepali: 'नेपाली',
      switchToEnglish: 'English',
      langLabel: 'भाषा',
    },
    statusStrip: {
      ariaLabel: 'नमुना नगर स्थिति सूचनाहरू',
      demoTag: 'नमुना स्थिति — प्रत्यक्ष सरकारी डेटा होइन',
    },
    hero: {
      eyebrow: 'बुटवल उपमहानगरपालिका · वडा १–१९',
      headline: 'मिलिजुली बुटवल सुधारौं।',
      subtext:
        'स्थानीय समस्या रिपोर्ट गर्नुहोस्, नगरपालिकाको प्रगति ट्र्याक गर्नुहोस्, र बुटवलका हरेक वडालाई अझ राम्रो बसोबासयोग्य बनाउन सघाउनुहोस्।',
      searchLabel: 'सेवा, वडा कार्यालय वा समस्या खोज्नुहोस्',
      searchPlaceholder: 'सेवा, वडा कार्यालय वा समस्या लेखेर खोज्नुहोस्...',
      clearSearch: 'खोज हटाउनुहोस्',
      reportCta: 'समस्या रिपोर्ट गर्नुहोस्',
      trackCta: 'मेरो गुनासो आईडी ट्र्याक गर्नुहोस्',
      searchNoResults: 'मिल्दो नमुना विवरण फेला परेन।',
      searchIssuesHeading: 'मिल्दा नमुना समस्याहरू',
      searchServicesHeading: 'नागरिक सेवा र गाइड',
      searchWardsHeading: 'वडाहरू',
      searchReportPrompt: 'यो समस्या रिपोर्ट गर्नुहोस्',
      imageAlt: 'बिहानी घाममा हरियाली चुरे पहाड मुनि बुटवल जस्तै स्वच्छ रुखले भरिएको सडक',
      imageCaption: 'नागरिक नमुना पोर्टल · रूपन्देही, नेपाल',
    },
    quickActions: {
      sectionTitle: 'छिटो नागरिक सेवाहरू',
      sectionSubtitle: 'प्रमुख स्थानीय समस्या, आपतकालीन नम्बर वा वडा जानकारीमा तुरुन्त जानुहोस्।',
    },
    map: {
      sectionTitle: 'नागरिक समस्या नक्सा पूर्वदृश्य',
      sectionSubtitle: 'गोलपार्क, ट्राफिक चोक, मिलनचोक, कालिकानगर र योगीकुटी वरपरका नमुना समस्याहरू हेर्नुहोस्।',
      approxNotice:
        'नक्साका चिन्हहरूले अनुमानित नमुना स्थान र समय मात्र देखाउँछन्। यसमा प्रमाणित वडा सिमाना वा प्रत्यक्ष सरकारी डेटा समावेश छैन।',
      filterGroupLabel: 'श्रेणी अनुसार समस्या छान्नुहोस्',
      filters: {
        all: 'सबै',
        roads: 'सडक',
        waste: 'फोहोर',
        water: 'खानेपानी',
        traffic: 'ट्राफिक',
        streetlights: 'सडक बत्ती',
        infrastructure: 'पूर्वाधार',
      },
      viewMap: 'नक्सा दृश्य',
      viewList: 'सूची दृश्य',
      loadingMap: 'बुटवल नक्सा खुल्दैछ...',
      tileFallbackTitle: 'OpenStreetMap नक्सा उपलब्ध भएन',
      tileFallbackDesc:
        'बाहिरी नक्सा बिना नै समस्याहरू हेर्न र छान्न सकियोस् भनी अफलाइन सन्दर्भ ग्रिड देखाइएको छ।',
      legendTitle: 'स्थिति संकेत',
      selectedEmpty: 'कुनै समस्या छानिएको छैन',
      selectIssuePrompt: 'विस्तृत नमुना जानकारी हेर्न नक्साको चिन्ह वा सूचीको कुनै समस्या छान्नुहोस्।',
      showingCount: 'देखाइएको',
      photoPlaceholderTitle: 'तस्वीर स्थान (सार्वजनिक पूर्वदृश्य)',
      approxBadge: 'अनुमानित स्थान',
      trackThisId: 'पूरा समयरेखा हेर्नुहोस्',
      noFilteredIssues: 'छानिएको श्रेणीमा हाल कुनै समस्या छैन।',
      resetFilter: 'सबै समस्या देखाउनुहोस्',
      demoRecordLabel: 'नमुना अभिलेख',
      sessionRecordLabel: 'यो सत्रमा थपिएको',
      wardLabel: 'वडा',
      complaintIdLabel: 'गुनासो आईडी',
      categoryLabel: 'श्रेणी',
      reportedLabel: 'समय',
      statusLabel: 'स्थिति',
      latestUpdateLabel: 'पछिल्लो जानकारी',
      schematicTitle: 'बुटवल सन्दर्भ ग्रिड (अफलाइन विकल्प)',
      schematicHint: 'अनुमानित उत्तर–दक्षिण दिशा मात्र — वास्तविक नाप होइन।',
    },
    statusLabels: {
      pending: 'बाँकी',
      reported: 'रिपोर्ट गरियो',
      under_review: 'समीक्षाधीन',
      in_progress: 'प्रगतिमा',
      resolved: 'समाधान भयो',
    },
    categories: {
      roads: 'सडक',
      waste: 'फोहोर',
      water: 'खानेपानी',
      traffic: 'ट्राफिक',
      streetlights: 'सडक बत्ती',
      drainage: 'ढल निकास',
      infrastructure: 'पूर्वाधार',
    },
    transparency: {
      sectionTitle: 'पारदर्शिता र प्रगति झलक',
      sectionSubtitle:
        'बुटवलका १९ वटै वडामा नागरिक गुनासो दर्तादेखि समाधानसम्म कसरी अगाडि बढ्छ भन्ने स्पष्ट रूपरेखा।',
      illustrativeNotice:
        'यहाँ कुनै काल्पनिक तथ्याङ्क राखिएको छैन। प्रत्यक्ष डेटाबेस जोडिएपछि मात्र वास्तविक समाधान विवरण देखाइन्छ।',
      metrics: {
        resolvedValue: '—',
        resolvedLabel: 'समाधान भएका समस्या',
        resolvedNote: 'प्रत्यक्ष डेटाबेस जडान प्रतीक्षित',
        responseValue: '—',
        responseLabel: 'औसत पहिलो प्रतिक्रिया समय',
        responseNote: 'प्रत्यक्ष डेटाबेस जडान प्रतीक्षित',
        wardsValue: '१९ / १९',
        wardsLabel: 'समेटिएका वडाहरू',
        wardsNote: 'बुटवल उपमहानगरपालिकाको प्रमाणित क्षेत्र',
      },
      workflowTitle: 'गुनासो ट्र्याकिङ कसरी व्यवस्थित हुन्छ',
      steps: [
        {
          number: '०१',
          title: 'स्थान पहिचान सहित रिपोर्ट',
          desc: 'नागरिकले श्रेणी, वडा नम्बर र चिनिने ठाउँ उल्लेख गरी रिपोर्ट गर्छन् — व्यक्तिगत विवरण सार्वजनिक गरिँदैन।',
        },
        {
          number: '०२',
          title: 'प्रमाणीकरण र पठाउने',
          desc: 'नजिकका उस्तै समस्या मिलाएर सम्बन्धित नगर वा वडा शाखामा पठाउने संरचना बनाइएको छ।',
        },
        {
          number: '०३',
          title: 'समाधानसम्म ट्र्याक',
          desc: 'प्रत्येक समस्याले BTW-XXXX आईडी र समयरेखा पाउँछ जसले जवाफदेहिता बढाउँछ।',
        },
      ],
    },
    reportModal: {
      title: 'स्थानीय समस्या रिपोर्ट गर्नुहोस्',
      subtitle: 'समस्या कसरी नक्सामा थपिन्छ र ट्र्याकिङ आईडी बन्छ भन्ने नमुना अनुभव गर्नुहोस्।',
      demoDisclaimer:
        'स्थानीय नमुना मात्र: यो फारम पेश गर्दा विवरण तपाईंको ब्राउजर सत्रमा मात्र सुरक्षित हुन्छ र बुटवल उपमहानगरपालिकामा आधिकारिक रूपमा दर्ता हुँदैन।',
      titleLabel: 'समस्याको शीर्षक',
      titlePlaceholder: 'जस्तै: जेब्रा क्रसिङ नजिक सडक बत्ती बिग्रियो',
      categoryLabel: 'श्रेणी',
      wardLabel: 'वडा (१–१९)',
      wardPlaceholder: 'वडा छान्नुहोस्',
      landmarkLabel: 'नजिकको चोक वा स्थान',
      landmarkPlaceholder: 'जस्तै: मिलनचोक पूर्व कुना नजिक',
      quickLandmarksLabel: 'प्रमुख स्थानहरू:',
      descriptionLabel: 'विवरण',
      descriptionPlaceholder: 'देखिएको समस्या र सुरक्षा जोखिम स्पष्ट लेख्नुहोस् (व्यक्तिगत फोन वा नाम नलेख्नुहोस्)।',
      photoLabel: 'ऐच्छिक तस्वीर पूर्वदृश्य (स्थानीय मात्र)',
      photoHint: 'JPEG, PNG, वा WebP अधिकतम 5 MB। प्रत्यक्ष अपलोडका लागि लगइन र Supabase आवश्यक छ।',
      removePhoto: 'तस्वीर हटाउनुहोस्',
      cancel: 'रद्द गर्नुहोस्',
      submit: 'नमुना रिपोर्ट पेश गर्नुहोस्',
      errors: {
        titleRequired: 'कृपया समस्याको छोटो शीर्षक लेख्नुहोस्।',
        titleTooShort: 'कृपया कम्तिमा ६ अक्षरको शीर्षक लेख्नुहोस्।',
        wardInvalid: 'कृपया १ देखि १९ भित्रको मान्य वडा छान्नुहोस्।',
        landmarkRequired: 'कृपया नजिकको चोक वा सडकको नाम लेख्नुहोस्।',
        descriptionRequired: 'कृपया समस्याको विवरण लेख्नुहोस्।',
        descriptionTooShort: 'कृपया कम्तिमा १५ अक्षरको विवरण लेख्नुहोस्।',
        photoInvalidType: 'JPEG, PNG, वा WebP तस्वीर मात्र स्वीकार्य छ।',
        photoTooLarge: 'तस्वीर ५ MB वा सो भन्दा सानो हुनुपर्छ।',
      },
      successTitle: 'नमुना रिपोर्ट दर्ता भयो',
      successSubtitle: 'तपाईंको रिपोर्ट यो सत्रको लागि नक्सा पूर्वदृश्यमा थपिएको छ।',
      generatedIdLabel: 'सत्र ट्र्याकिङ आईडी',
      successDemoNote:
        'यो स्थानीय नमुना अभिलेख मात्र हो र कुनै सरकारी कार्यालयमा पठाइएको छैन। यो सत्रभर माथिको आईडीबाट स्थिति ट्र्याक गर्न सकिन्छ।',
      trackNewBtn: 'यो गुनासो ट्र्याक गर्नुहोस्',
      viewOnMapBtn: 'नक्सामा हेर्नुहोस्',
      reportAnotherBtn: 'अर्को रिपोर्ट गर्नुहोस्',
    },
    trackModal: {
      title: 'मेरो गुनासो आईडी ट्र्याक गर्नुहोस्',
      subtitle: 'स्थिति र प्रगति समयरेखा हेर्न गुनासो ट्र्याकिङ आईडी राख्नुहोस्।',
      inputLabel: 'गुनासो आईडी',
      inputPlaceholder: 'ट्र्याकिङ आईडी लेख्नुहोस् (जस्तै: BTW-XXXX)',
      lookupBtn: 'स्थिति हेर्नुहोस्',
      sampleLabel: 'ढाँचा:',
      sessionIdsLabel: 'तपाईंका सत्र आईडीहरू:',
      emptyPrompt: 'समयरेखा हेर्न माथि मान्य ट्र्याकिङ आईडी लेख्नुहोस्।',
      invalidError: 'यो आईडीको गुनासो फेला परेन। कृपया ट्र्याकिङ आईडी जाँच गर्नुहोस् वा प्रत्यक्ष गुनासोका लागि साइन इन गर्नुहोस्।',
      demoRecordBadge: 'नमुना अभिलेख — यो उदाहरण डेटा हो, आधिकारिक सरकारी दर्ता होइन।',
      timelineTitle: 'प्रगति समयरेखा',
      latestUpdateTitle: 'पछिल्लो जानकारी',
      wardField: 'वडा',
      submittedField: 'दर्ता समय',
      categoryField: 'श्रेणी',
      statusField: 'स्थिति',
      closeBtn: 'बन्द गर्नुहोस्',
      privacyNote: 'सार्वजनिक ट्र्याकिङमा व्यक्तिगत सम्पर्क विवरण देखाइँदैन।',
    },
    serviceDrawer: {
      closeBtn: 'बन्द गर्नुहोस्',
      demoNotice: 'मार्गदर्शन मात्र। प्रत्यक्ष राजमार्ग, फोहोर वा विपद फिड जोडिएको छैन।',
      reportRelatedBtn: 'सम्बन्धित समस्या रिपोर्ट गर्नुहोस्',
      filterMapBtn: 'नक्सामा यस्तै समस्या देखाउनुहोस्',
      visitOfficialPortal: 'आधिकारिक पोर्टल हेर्नुहोस् (butwalmun.gov.np)',
      directCallLabel: 'फोन गर्न थिच्नुहोस्',
      siddhababa: {
        title: 'सडक र सिद्धबाबा राजमार्ग सूचना',
        intro: 'सडक क्षति वा पहिरो जोखिम रिपोर्ट गर्न र वास्तविक यात्रा अवस्था बुझ्न यो गाइड प्रयोग गर्नुहोस्।',
        statusTitle: 'राजमार्ग स्थिति',
        statusText: 'सिद्धबाबा राजमार्गको प्रत्यक्ष फिड जोडिएको छैन। यात्रा अघि ट्राफिक प्रहरी १०३ वा प्रहरी १०० मा वास्तविक अवस्था बुझ्नुहोस्।',
        guidanceTitle: 'यहाँ रिपोर्ट गर्न सकिने विषय',
        guidancePoints: [
          'सडकका गहिरा खाल्डाखुल्डी वा उप्किएको कालोपत्रे।',
          'पहिरो, ढुंगामाटो वा रुख ढलेर रोकिएको बाटो।',
          'क्षतिग्रस्त सडक डिभाइडर वा सुरक्षा बार।',
        ],
      },
      waste_drainage: {
        title: 'फोहोर र ढल निकास गाइड',
        intro: 'वडा १–१९ भरि छुटेको फोहोर संकलन वा बन्द ढल निकास रिपोर्ट गरी सरसफाइमा सघाउनुहोस्।',
        statusTitle: 'संकलन तालिका',
        statusText: 'प्रत्यक्ष फोहोर संकलन फिड जोडिएको छैन। वडागत तालिकाका लागि वडा कार्यालय वा +९७७-७१-५४००३५ मा सम्पर्क गर्नुहोस्।',
        guidanceTitle: 'सामान्य गुनासोहरू',
        guidancePoints: [
          'सडक छेउमा थुप्रिएको फोहोर वा भरिएको डस्टबिन।',
          'बन्द भएको ढलको जाली र सडकमा जमेको पानी।',
          'बजार गल्ली वा नदी किनारमा जथाभावी फालिएको फोहोर।',
        ],
      },
      streetlights_water: {
        title: 'सडक बत्ती र खानेपानी',
        intro: 'अँध्यारो चोक, बिग्रिएको सडक बत्ती वा पानीको पाइप चुहावट छिटो जानकारी दिनुहोस्।',
        statusTitle: 'सेवा जानकारी',
        statusText: 'सार्वजनिक विवरणमा निजी मिटर नम्बर वा फोन नम्बर नलेख्नुहोस्।',
        guidanceTitle: 'उपयोगी विवरणहरू',
        guidancePoints: [
          'नजिकको चोक, विद्यालय, मन्दिर वा पसलको पहिचान।',
          'कतिवटा सडक बत्ती निभेका छन् भन्ने अनुमान।',
          'पानी लगातार चुहिरहेको छ कि वितरण समयमा मात्र।',
        ],
      },
      ward_services: {
        title: 'नागरिक र वडा सेवा (वडा १–१९)',
        intro:
          'बुटवल उपमहानगरपालिकाका १९ वटै वडाको सन्दर्भ सूची। सटीक वडा भवन ठेगाना र फोन नम्बर प्रमाणीकरण प्रतीक्षित छ।',
        note: 'प्रमाणित सूचना र आधिकारिक सेवाका लागि तलको बुटवल उपमहानगरपालिकाको पोर्टल प्रयोग गर्नुहोस्।',
      },
      health_emergency: {
        title: 'स्वास्थ्य र आपतकालीन सम्पर्क',
        intro: 'तत्काल सहायताका लागि नेपालका आधिकारिक आपतकालीन नम्बरहरू। गम्भीर अवस्थामा अनलाइन रिपोर्ट नगरी तुरुन्त फोन गर्नुहोस्।',
        note: 'अप्रमाणित निजी अस्पताल सूची वा एम्बुलेन्स समयतालिका यहाँ राखिएको छैन।',
      },
      transit: {
        title: 'लुम्बिनी–बुटवल यातायात',
        intro:
          'बिग्रिएको बस बिसौनी, मेटिएको जेब्रा क्रसिङ वा ट्राफिक जाम सम्बन्धी समस्या साझा गर्नुहोस्। प्रत्यक्ष बस तालिका र भाडा दर यहाँ प्रकाशित छैन।',
        note: 'कुनै काल्पनिक बस समय वा भाडा दर देखाइएको छैन।',
        guidancePoints: [
          'विद्यालय र मुख्य चोक नजिक मेटिएका जेब्रा क्रसिङ।',
          'बिग्रिएको यात्रु प्रतीक्षालय वा अपाङ्गमैत्री र्‍याम्प समस्या।',
          'बारम्बार जाम हुने घुम्ती वा साँघुरा मोड।',
        ],
      },
      about: {
        title: 'हाम्रो बुटवल बारे र सम्पर्क',
        intro:
          'हाम्रो बुटवल बुटवल उपमहानगरपालिकाका लागि सरल समस्या रिपोर्टिङ र पारदर्शी गुनासो ट्र्याकिङमा सघाउने स्वतन्त्र नागरिक प्लेटफर्म हो।',
        points: [
          'यो स्वतन्त्र प्लेटफर्म हो — बुटवल उपमहानगरपालिकाको आधिकारिक वेबसाइट होइन।',
          'कुनै काल्पनिक नमुना गुनासो, बजेट, तथ्याङ्क वा प्रत्यक्ष चेतावनी राखिएको छैन।',
          'प्रमाणित सरकारी लिङ्कहरू सिधै butwalmun.gov.np, daorupandehi.moha.gov.np, ocmcm.lumbini.gov.np र ppc.lumbini.gov.np मा जोडिन्छन्।',
        ],
        contactHeading: 'आधिकारिक सम्पर्क च्यानल',
        contactBody:
          'आधिकारिक नगर गुनासो वा सार्वजनिक सूचनाका लागि butwalmun.gov.np (+९७७-७१-५४००३५) वा आपतकालीन नम्बर १०० / १०१ / १०२ / १०३ मा सम्पर्क गर्नुहोस्।',
      },
    },
    footer: {
      brandDesc:
        'बुटवलका १९ वडामा प्रमाणित सरकारी सेवा लिङ्क, आपतकालीन नम्बर र गुनासो ट्र्याकिङमा सघाउने स्वतन्त्र नागरिक प्लेटफर्म।',
      emergencyHeading: 'आपतकालीन सम्पर्क',
      directoryHeading: 'महत्वपूर्ण लिङ्कहरू',
      wardDirectoryBtn: 'वडा कार्यालय सूची (१–१९)',
      officialPortalLink: 'आधिकारिक बुटवल नगरपालिका पोर्टल',
      aboutBtn: 'हाम्रो बुटवल बारे',
      contactBtn: 'सम्पर्क र जानकारी',
      reportIssueLink: 'समस्या रिपोर्ट गर्नुहोस्',
      trackComplaintLink: 'गुनासो आईडी ट्र्याक गर्नुहोस्',
      disclaimerTitle: 'स्वतन्त्र प्लेटफर्म घोषणा',
      disclaimerText:
        'हाम्रो बुटवल एक स्वतन्त्र नागरिक प्लेटफर्म हो र बुटवल उपमहानगरपालिकाको आधिकारिक वेबसाइट होइन। आधिकारिक पोर्टल लिङ्क र आपतकालीन नम्बर प्रमाणित छन्; प्रत्यक्ष गुनासो ट्र्याकिङका लागि Supabase जडान आवश्यक छ।',
      copyright: '© २०२६ हाम्रो बुटवल · स्वतन्त्र नागरिक प्लेटफर्म',
    },
  },
};
