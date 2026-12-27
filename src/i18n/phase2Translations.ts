import type {
  Language,
  MapLayerKey,
  NewsCategory,
  ProjectCategory,
  ProjectStatus,
  PublicPageRoute,
  ServiceCategory,
  UpdateSourceType,
} from '../types/civic';

export interface Phase2Translations {
  nav: Record<PublicPageRoute, string>;
  utility: {
    searchBtn: string;
    notificationsBtn: string;
    notificationsTitle: string;
    notificationsDemoNote: string;
    wardSelectorLabel: string;
    allWards: string;
    clearWard: string;
    wardActiveLabel: string;
    homeBreadcrumb: string;
  };
  searchModal: {
    title: string;
    placeholder: string;
    emptyPrompt: string;
    noResults: string;
    groups: {
      services: string;
      wards: string;
      facilities: string;
      updates: string;
      news: string;
      projects: string;
      issues: string;
    };
    reportPrompt: string;
  };
  recentUpdates: {
    title: string;
    subtitle: string;
    viewAllBtn: string;
    viewDetailsBtn: string;
    featuredLabel: string;
    filterAll: string;
    filterCitizen: string;
    filterOfficial: string;
    filterInfra: string;
    sourceDistinctionNote: string;
    empty: string;
    sourceLabels: Record<UpdateSourceType, string>;
    modal: {
      issuerLabel: string;
      locationLabel: string;
      dateLabel: string;
      statusLabel: string;
      trackRelatedIssue: string;
      viewProject: string;
      viewOnExplore: string;
      demoWarning: string;
    };
  };
  city: {
    title: string;
    subtitle: string;
    tabs: {
      overview: string;
      wards: string;
      offices: string;
      facilities: string;
      infrastructure: string;
      environment: string;
    };
    verifiedFactsTitle: string;
    verifiedBadge: string;
    demoNote: string;
    labels: {
      population: string;
      area: string;
      elevation: string;
      wards: string;
      upgraded: string;
      historical: string;
      river: string;
      boundaries: string;
      east: string;
      west: string;
      north: string;
      south: string;
    };
    wardSearchPlaceholder: string;
    wardOfficeNote: string;
    viewOnMap: string;
    seeWardUpdates: string;
    verifiedContactLabel: string;
    contactUnverified: string;
    noMatches: string;
  };
  services: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    categories: Record<ServiceCategory, string>;
    noOnlineAppNote: string;
    viewDetails: string;
    findOffice: string;
    viewOnMap: string;
    visitOfficial: string;
    empty: string;
    modal: {
      department: string;
      eligibility: string;
      documents: string;
      fees: string;
      procedure: string;
      contact: string;
      demoNotice: string;
    };
  };
  explore: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    layersTitle: string;
    wardFilterLabel: string;
    categoryFilterLabel: string;
    layers: Record<MapLayerKey, string>;
    approxBanner: string;
    boundaryDisclaimer: string;
    noLocationMatch: string;
    openRelatedUpdate: string;
    openRelatedProject: string;
    openTracking: string;
    viewListAlt: string;
    viewMapAlt: string;
    resultsCount: string;
    resetFilters: string;
    selectedEmpty: string;
    noPiiNote: string;
  };
  civicConnect: {
    title: string;
    subtitle: string;
    reportBtn: string;
    trackBtn: string;
    filterWard: string;
    filterCategory: string;
    filterStatus: string;
    filterSearch: string;
    allOption: string;
    updatesHeading: string;
    issuesHeading: string;
    consultationHeading: string;
    consultationBody: string;
    demoBanner: string;
    empty: string;
  };
  news: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allWards: string;
    categories: Record<NewsCategory, string>;
    featuredLabel: string;
    officialLabel: string;
    independentLabel: string;
    demoLabel: string;
    readArticle: string;
    bookmark: string;
    bookmarked: string;
    share: string;
    copiedShare: string;
    relatedHeading: string;
    empty: string;
    visitSource: string;
  };
  development: {
    title: string;
    subtitle: string;
    demoBanner: string;
    filterWard: string;
    filterCategory: string;
    filterStatus: string;
    allOption: string;
    categories: Record<ProjectCategory, string>;
    statuses: Record<ProjectStatus, string>;
    viewDetails: string;
    transparencyTitle: string;
    transparencySubtitle: string;
    empty: string;
    fields: {
      department: string;
      location: string;
      contractor: string;
      budget: string;
      expenditure: string;
      startDate: string;
      expectedEnd: string;
      actualEnd: string;
      progress: string;
      sourceDoc: string;
      timeline: string;
    };
  };
  about: {
    title: string;
    subtitle: string;
    aboutButwalTitle: string;
    aboutButwalBody: string;
    aboutPlatformTitle: string;
    aboutPlatformBody: string;
    independentBadge: string;
    structureTitle: string;
    structureBody: string;
    officialContactsTitle: string;
    dataSourcesTitle: string;
    dataSourcesList: string[];
    privacyTitle: string;
    privacyBody: string;
    termsTitle: string;
    termsBody: string;
    accessibilityTitle: string;
    accessibilityBody: string;
    openWardDirectory: string;
  };
}

export const PHASE2_TRANSLATIONS: Record<Language, Phase2Translations> = {
  en: {
    nav: {
      home: 'Home',
      city: 'City',
      services: 'Services',
      explore: 'Explore',
      'civic-connect': 'Civic Connect',
      news: 'News',
      development: 'Development',
      about: 'About',
    },
    utility: {
      searchBtn: 'Search',
      notificationsBtn: 'Alerts',
      notificationsTitle: 'Official Portal References & Alerts',
      notificationsDemoNote: 'Verified government portal links only — no live municipal push feed connected.',
      wardSelectorLabel: 'Ward',
      allWards: 'All Wards',
      clearWard: 'Reset ward',
      wardActiveLabel: 'Ward filter active',
      homeBreadcrumb: 'Home',
    },
    searchModal: {
      title: 'Search Hamro Butwal',
      placeholder: 'Search services, wards, facilities, updates, news, projects, or BTW-XXXX...',
      emptyPrompt: 'Type a keyword like "Citizenship", "Waste", "Ward 4", "DAO", or "Tinau".',
      noResults: 'No matching entries found across services, wards, updates, news, or projects.',
      groups: {
        services: 'Public Services',
        wards: 'Wards (1–19)',
        facilities: 'Public Facilities',
        updates: 'Recent Civic Updates',
        news: 'Official Portals & Notices',
        projects: 'Development Projects',
        issues: 'Reported Issues',
      },
      reportPrompt: 'Log this issue',
    },
    recentUpdates: {
      title: 'Recent Civic Updates',
      subtitle: 'What’s changing in Butwal? Follow reported issues, ongoing work, completed fixes, and verified guidance.',
      viewAllBtn: 'View All Updates',
      viewDetailsBtn: 'View Details',
      featuredLabel: 'Featured Update',
      filterAll: 'All Updates',
      filterCitizen: 'Citizen Reports',
      filterOfficial: 'Notices & Dept. Updates',
      filterInfra: 'Roads, Waste & Water',
      sourceDistinctionNote:
        'Verified official government portal references are clearly separated from citizen-submitted reports.',
      empty: 'No updates match this filter right now.',
      sourceLabels: {
        citizen_report: 'Citizen Report (Unverified)',
        municipal_announcement: 'Official Reference Notice',
        department_update: 'Department Update (Demo)',
        independent_source: 'Independent Source',
        demo_data: 'Demonstration Data',
      },
      modal: {
        issuerLabel: 'Source / Responsible Unit',
        locationLabel: 'Ward & Location',
        dateLabel: 'Date / Timestamp',
        statusLabel: 'Status',
        trackRelatedIssue: 'Track Linked Complaint',
        viewProject: 'View Related Project',
        viewOnExplore: 'Open on Explore Map',
        demoWarning: 'Session-only record — verify official notices and alerts directly at butwalmun.gov.np.',
      },
    },
    city: {
      title: 'Butwal City Guide',
      subtitle: 'Overview, 19-ward directory, municipal offices, public facilities, infrastructure, and environment.',
      tabs: {
        overview: 'Overview',
        wards: '19 Wards',
        offices: 'Offices',
        facilities: 'Facilities',
        infrastructure: 'Infrastructure',
        environment: 'Environment',
      },
      verifiedFactsTitle: 'Verified City Snapshot',
      verifiedBadge: 'Public Reference Data',
      demoNote: 'Verified contacts are shown only where confirmed. Unverified ward addresses and facility pins are labeled clearly.',
      labels: {
        population: 'Population',
        area: 'Area',
        elevation: 'Elevation',
        wards: 'Wards',
        upgraded: 'Sub-Metro Status',
        historical: 'Historical Name',
        river: 'Major River',
        boundaries: 'Municipal Boundaries',
        east: 'East',
        west: 'West',
        north: 'North',
        south: 'South',
      },
      wardSearchPlaceholder: 'Search ward number or area (e.g., Golpark, Ward 9)...',
      wardOfficeNote: 'Exact office street addresses & ward phone numbers pending official verification.',
      viewOnMap: 'Explore on Map',
      seeWardUpdates: 'Ward Updates',
      verifiedContactLabel: 'Verified contact',
      contactUnverified: 'Confirm directly at office portal',
      noMatches: 'No entries match your search query.',
    },
    services: {
      title: 'Public Services Directory',
      subtitle: 'Find what documents, offices, and official channels are needed across 8 core municipal service categories.',
      searchPlaceholder: 'Search services (e.g., vital registration, health, waste)...',
      allCategories: 'All Categories',
      categories: {
        government_ward: 'Government & Ward',
        health: 'Health',
        education: 'Education',
        environment_waste: 'Environment & Waste',
        disaster: 'Disaster Management',
        agriculture: 'Agriculture',
        employment_business: 'Employment & Business',
        utilities: 'Public Utilities',
      },
      noOnlineAppNote:
        'Hamro Butwal does not process official applications, fees, or certificates. Each listing explains how to access the real service.',
      viewDetails: 'View Details',
      findOffice: 'Find Responsible Office',
      viewOnMap: 'View on Map',
      visitOfficial: 'Visit Official Website',
      empty: 'No services match your current filter or search.',
      modal: {
        department: 'Responsible Office / Department',
        eligibility: 'Eligibility',
        documents: 'Required Documents',
        fees: 'Fees',
        procedure: 'How to Access the Service',
        contact: 'Verified Contact',
        demoNotice: 'Guidance text only — confirm current fees and checklists with Butwal Sub-Metropolitan City.',
      },
    },
    explore: {
      title: 'Explore Butwal Map',
      subtitle: 'Interactive Leaflet & OpenStreetMap view of civic issues, public layers, and reference landmarks across Butwal.',
      searchPlaceholder: 'Search places, landmarks, or BTW-XXXX...',
      layersTitle: 'Map Layers',
      wardFilterLabel: 'Ward',
      categoryFilterLabel: 'Issue Category',
      layers: {
        issues: 'Civic Issues',
        ward_offices: 'Ward Offices (Ref.)',
        municipal_offices: 'Municipal Office',
        hospitals: 'Health / Hospitals',
        schools: 'Schools',
        facilities: 'Public Facilities',
        projects: 'Development Projects',
        parks: 'Parks & Green Spaces',
        emergency: 'Emergency Hotlines',
        waste_sites: 'Waste Sites (Pending)',
      },
      approxBanner: 'Orientation markers are approximate — official municipal GIS building coordinates are pending import.',
      boundaryDisclaimer: 'Official ward boundary polygons are omitted until authoritative municipal GIS data is provided.',
      noLocationMatch: 'No map markers match your current layers and filters.',
      openRelatedUpdate: 'Open Civic Connect',
      openRelatedProject: 'View Development Projects',
      openTracking: 'Track Complaint ID',
      viewListAlt: 'List view',
      viewMapAlt: 'Map view',
      resultsCount: 'Showing',
      resetFilters: 'Reset filters',
      selectedEmpty: 'Select a marker or list item to inspect details.',
      noPiiNote: 'Public map records never expose reporter names, phone numbers, or private attachments.',
    },
    civicConnect: {
      title: 'Civic Connect',
      subtitle: 'Official government portal references, civic updates, and complaint tracking.',
      reportBtn: 'Report Issue',
      trackBtn: 'Track Complaint ID',
      filterWard: 'Ward',
      filterCategory: 'Category',
      filterStatus: 'Status',
      filterSearch: 'Search updates or IDs...',
      allOption: 'All',
      updatesHeading: 'Verified Updates & References',
      issuesHeading: 'Public Issue Directory',
      consultationHeading: 'Public Consultations & Participation',
      consultationBody:
        'No active verified consultation schedules are published here yet. Check butwalmun.gov.np for official ward hearings and public notices.',
      demoBanner: 'Verified Portal Directory: Official references link directly to government websites. Live citizen complaints appear here once Supabase is connected.',
      empty: 'No updates match these filters.',
    },
    news: {
      title: 'News & Announcements',
      subtitle: 'Verified references, municipal guidance, and independent civic stories across Butwal.',
      searchPlaceholder: 'Search news, announcements, or publishers...',
      allWards: 'All Wards',
      categories: {
        latest: 'Latest',
        municipal: 'Municipal Announcements',
        ward: 'Ward News',
        infrastructure: 'Infrastructure',
        health: 'Health',
        education: 'Education',
        environment: 'Environment',
        disaster: 'Disaster Updates',
        awareness: 'Public Awareness',
        events: 'Community Events',
      },
      featuredLabel: 'Featured',
      officialLabel: 'Official Municipal Notice',
      independentLabel: 'Independent / Reference',
      demoLabel: 'Sample Content',
      readArticle: 'Read Article',
      bookmark: 'Save',
      bookmarked: 'Saved',
      share: 'Share',
      copiedShare: 'Link copied',
      relatedHeading: 'Related Articles',
      empty: 'No news or announcements match your filter.',
      visitSource: 'Visit Official Portal',
    },
    development: {
      title: 'Development & Transparency',
      subtitle: 'Official municipal and provincial planning links — zero fabricated budgets or demo projects.',
      demoBanner: 'Verified Disclosure Policy: No municipal budgets, contractor names, project timelines, or expenditure totals are invented. Verified projects will appear once imported from official disclosures.',
      filterWard: 'Ward',
      filterCategory: 'Category',
      filterStatus: 'Status',
      allOption: 'All',
      categories: {
        roads: 'Roads',
        water: 'Water Supply',
        drainage: 'Drainage',
        waste: 'Waste Management',
        public_buildings: 'Public Buildings',
        health: 'Health',
        education: 'Education',
        environment: 'Environment',
        urban: 'Urban Infrastructure',
      },
      statuses: {
        planned: 'Planned',
        approved: 'Approved',
        ongoing: 'Ongoing',
        delayed: 'Delayed',
        completed: 'Completed',
        suspended: 'Suspended',
      },
      viewDetails: 'View Project Details',
      transparencyTitle: 'Municipal Budget & Audit Disclosures',
      transparencySubtitle: 'Dedicated disclosure slots ready for official Red Book allocations, ward budgets, procurement, and audits.',
      empty: 'No verified development projects have been imported yet. Check official notices at butwalmun.gov.np and ppc.lumbini.gov.np.',
      fields: {
        department: 'Responsible Department',
        location: 'Ward & Location',
        contractor: 'Contractor / Organization',
        budget: 'Approved Budget',
        expenditure: 'Actual Expenditure',
        startDate: 'Start Date',
        expectedEnd: 'Expected Completion',
        actualEnd: 'Actual Completion',
        progress: 'Progress Note',
        sourceDoc: 'Source Documents',
        timeline: 'Update Timeline',
      },
    },
    about: {
      title: 'About Hamro Butwal & Butwal City',
      subtitle: 'Verified city background, independent platform purpose, data sources, privacy, and accessibility commitments.',
      aboutButwalTitle: 'About Butwal',
      aboutButwalBody:
        'Historically known as Khasyauli (Batauli Bazaar), Butwal sits at the northern gateway between the Churia foothills and the Terai plains along the Tinau River in Rupandehi District, Lumbini Province. Upgraded to a Sub-Metropolitan City in December 2014, it spans 19 wards and serves as a major trade, education, transit, and healthcare hub in western Nepal.',
      aboutPlatformTitle: 'About Hamro Butwal',
      aboutPlatformBody:
        'Hamro Butwal is an independent civic platform built to support transparent problem reporting, complaint tracking, and verified government service access across all 19 wards of Butwal Sub-Metropolitan City.',
      independentBadge: 'Independent Platform — Not an official website of Butwal Sub-Metropolitan City',
      structureTitle: 'Municipal Structure',
      structureBody:
        'Butwal Sub-Metropolitan City operates through the Office of the Municipal Executive (Mayor, Deputy Mayor, and functional divisions) alongside 19 Ward Offices serving local communities.',
      officialContactsTitle: 'Verified Government Contacts',
      dataSourcesTitle: 'Data Sources & Verification Policy',
      dataSourcesList: [
        'Verified city metrics (population 194,335 per 2021 Census, area 101.61 sq km, boundaries, and 19 wards) cross-checked against https://butwalmun.gov.np (2026-12-26).',
        'Municipal Executive: +977-71-540035 · info@butwalmun.gov.np · ito.butwalmun@gmail.com · https://eservice.butwalmun.gov.np.',
        'District Administration Office, Rupandehi: +977-071-570159 · Citizenship desk +977-071-572658 · https://daorupandehi.moha.gov.np.',
        'Lumbini Province portals: https://ocmcm.lumbini.gov.np (Executive) and https://ppc.lumbini.gov.np (Planning Commission).',
        'No ward budgets, service fees, contractor names, ward boundaries, breaking news, or live feeds are fabricated.',
      ],
      privacyTitle: 'Privacy & Data Notice',
      privacyBody:
        'Local session entries and bookmarks remain inside your browser until Supabase database credentials are configured. Authenticated citizen complaints use row-level security.',
      termsTitle: 'Terms of Use',
      termsBody:
        'Hamro Butwal provides independent civic guidance and reference links. For legally binding notices, permits, tax deadlines, or emergencies, always rely on authorized government agencies.',
      accessibilityTitle: 'Accessibility Statement',
      accessibilityBody:
        'Built with semantic HTML, keyboard navigation, Escape-closable dialogs, high-contrast colors paired with text/icon states, reduced-motion respect, list alternatives for interactive maps, and full English/Nepali Unicode support.',
      openWardDirectory: 'Open 19-Ward Directory',
    },
  },
  ne: {
    nav: {
      home: 'गृहपृष्ठ',
      city: 'नगर',
      services: 'सेवाहरू',
      explore: 'नक्सा',
      'civic-connect': 'नागरिक सञ्जाल',
      news: 'समाचार',
      development: 'विकास',
      about: 'हाम्रो बारे',
    },
    utility: {
      searchBtn: 'खोज',
      notificationsBtn: 'सूचना',
      notificationsTitle: 'आधिकारिक पोर्टल सन्दर्भ र सूचना',
      notificationsDemoNote: 'प्रमाणित सरकारी पोर्टल लिङ्क मात्र — प्रत्यक्ष सूचना फिड जडान भएको छैन।',
      wardSelectorLabel: 'वडा',
      allWards: 'सबै वडा',
      clearWard: 'वडा हटाउनुहोस्',
      wardActiveLabel: 'छानिएको वडा',
      homeBreadcrumb: 'गृहपृष्ठ',
    },
    searchModal: {
      title: 'हाम्रो बुटवलमा खोज्नुहोस्',
      placeholder: 'सेवा, वडा, सुविधा, अपडेट, समाचार, परियोजना वा BTW-XXXX खोज्नुहोस्...',
      emptyPrompt: '"नागरिकता", "फोहोर", "वडा ४", "जिल्ला प्रशासन" वा "तिनाउ" जस्ता शब्द लेख्नुहोस्।',
      noResults: 'मिल्दो कुनै विवरण फेला परेन।',
      groups: {
        services: 'सार्वजनिक सेवाहरू',
        wards: 'वडाहरू (१–१९)',
        facilities: 'सार्वजनिक सुविधाहरू',
        updates: 'पछिल्ला नागरिक अपडेट',
        news: 'आधिकारिक पोर्टल र सूचना',
        projects: 'विकास परियोजनाहरू',
        issues: 'रिपोर्ट गरिएका समस्या',
      },
      reportPrompt: 'यो समस्या रिपोर्ट गर्नुहोस्',
    },
    recentUpdates: {
      title: 'पछिल्ला नागरिक अपडेट',
      subtitle: 'बुटवलमा के परिवर्तन हुँदैछ? रिपोर्ट गरिएका समस्या, जारी काम, समाधान र प्रमाणित जानकारी हेर्नुहोस्।',
      viewAllBtn: 'सबै अपडेट हेर्नुहोस्',
      viewDetailsBtn: 'विस्तृत हेर्नुहोस्',
      featuredLabel: 'प्रमुख अपडेट',
      filterAll: 'सबै अपडेट',
      filterCitizen: 'नागरिक रिपोर्ट',
      filterOfficial: 'सूचना र विभाग',
      filterInfra: 'सडक, फोहोर र पानी',
      sourceDistinctionNote:
        'नागरिक रिपोर्ट, नगरपालिका/शाखा अपडेट र नमुना डेटा स्पष्ट रूपमा अलग देखाइएको छ।',
      empty: 'यो फिल्टरमा हाल कुनै अपडेट छैन।',
      sourceLabels: {
        citizen_report: 'नागरिक रिपोर्ट (अप्रमाणित)',
        municipal_announcement: 'आधिकारिक सन्दर्भ सूचना',
        department_update: 'शाखा अपडेट (नमुना)',
        independent_source: 'स्वतन्त्र स्रोत',
        demo_data: 'नमुना डेटा',
      },
      modal: {
        issuerLabel: 'स्रोत / जिम्मेवार शाखा',
        locationLabel: 'वडा र स्थान',
        dateLabel: 'मिति / समय',
        statusLabel: 'स्थिति',
        trackRelatedIssue: 'जोडिएको गुनासो ट्र्याक गर्नुहोस्',
        viewProject: 'सम्बन्धित परियोजना हेर्नुहोस्',
        viewOnExplore: 'नक्सामा खोल्नुहोस्',
        demoWarning: 'स्थानीय सत्र अभिलेख — आधिकारिक सूचनाका लागि सधैं butwalmun.gov.np हेर्नुहोस्।',
      },
    },
    city: {
      title: 'बुटवल नगर परिचय',
      subtitle: 'परिचय, १९ वडा सूची, नगर कार्यालय, सार्वजनिक सुविधा, पूर्वाधार र वातावरण।',
      tabs: {
        overview: 'परिचय',
        wards: '१९ वडा',
        offices: 'कार्यालयहरू',
        facilities: 'सुविधाहरू',
        infrastructure: 'पूर्वाधार',
        environment: 'वातावरण',
      },
      verifiedFactsTitle: 'प्रमाणित नगर झलक',
      verifiedBadge: 'सार्वजनिक सन्दर्भ डेटा',
      demoNote: 'प्रमाणित सम्पर्क मात्र देखाइएको छ। अप्रमाणित ठेगाना र स्थान स्पष्ट रूपमा चिन्हित छन्।',
      labels: {
        population: 'जनसंख्या',
        area: 'क्षेत्रफल',
        elevation: 'उचाइ',
        wards: 'वडा संख्या',
        upgraded: 'उपमहानगर घोषणा',
        historical: 'ऐतिहासिक नाम',
        river: 'प्रमुख नदी',
        boundaries: 'नगर सिमाना',
        east: 'पूर्व',
        west: 'पश्चिम',
        north: 'उत्तर',
        south: 'दक्षिण',
      },
      wardSearchPlaceholder: 'वडा नम्बर वा क्षेत्र खोज्नुहोस् (जस्तै: गोलपार्क, वडा ९)...',
      wardOfficeNote: 'वडा भवनको सटीक ठेगाना र वडा फोन नम्बर आधिकारिक प्रमाणीकरण प्रतीक्षित छ।',
      viewOnMap: 'नक्सामा हेर्नुहोस्',
      seeWardUpdates: 'वडा अपडेट',
      verifiedContactLabel: 'प्रमाणित सम्पर्क',
      contactUnverified: 'आधिकारिक पोर्टलमा पुष्टि गर्नुहोस्',
      noMatches: 'मिल्दो कुनै विवरण फेला परेन।',
    },
    services: {
      title: 'सार्वजनिक सेवा निर्देशिका',
      subtitle: '८ प्रमुख श्रेणीका सेवाका लागि आवश्यक कागजात, कार्यालय र आधिकारिक च्यानल जानकारी।',
      searchPlaceholder: 'सेवा खोज्नुहोस् (जस्तै: घटना दर्ता, स्वास्थ्य, फोहोर)...',
      allCategories: 'सबै श्रेणी',
      categories: {
        government_ward: 'सरकारी र वडा',
        health: 'स्वास्थ्य',
        education: 'शिक्षा',
        environment_waste: 'वातावरण र फोहोर',
        disaster: 'विपद व्यवस्थापन',
        agriculture: 'कृषि',
        employment_business: 'रोजगार र व्यवसाय',
        utilities: 'सार्वजनिक सुविधा',
      },
      noOnlineAppNote:
        'हाम्रो बुटवलले आधिकारिक आवेदन वा शुल्क लिँदैन। प्रत्येक सेवाले वास्तविक प्रक्रिया स्पष्ट देखाउँछ।',
      viewDetails: 'विस्तृत हेर्नुहोस्',
      findOffice: 'जिम्मेवार कार्यालय',
      viewOnMap: 'नक्सामा हेर्नुहोस्',
      visitOfficial: 'आधिकारिक वेबसाइट',
      empty: 'यो खोज वा फिल्टरमा कुनै सेवा फेला परेन।',
      modal: {
        department: 'जिम्मेवार कार्यालय / शाखा',
        eligibility: 'योग्यता',
        documents: 'आवश्यक कागजात',
        fees: 'शुल्क',
        procedure: 'सेवा लिने प्रक्रिया',
        contact: 'प्रमाणित सम्पर्क',
        demoNotice: 'मार्गदर्शन मात्र — हालको शुल्क र सूची बुटवल उपमहानगरमा पुष्टि गर्नुहोस्।',
      },
    },
    explore: {
      title: 'बुटवल नक्सा अन्वेषण',
      subtitle: 'बुटवलका नागरिक समस्या, सार्वजनिक सुविधा तह र प्रमुख चोकहरूको अन्तरक्रियात्मक Leaflet नक्सा।',
      searchPlaceholder: 'स्थान, चोक वा BTW-XXXX खोज्नुहोस्...',
      layersTitle: 'नक्सा तहहरू',
      wardFilterLabel: 'वडा',
      categoryFilterLabel: 'समस्या श्रेणी',
      layers: {
        issues: 'नागरिक समस्या',
        ward_offices: 'वडा कार्यालय (सन्दर्भ)',
        municipal_offices: 'नगर कार्यालय',
        hospitals: 'स्वास्थ्य / अस्पताल',
        schools: 'विद्यालयहरू',
        facilities: 'सार्वजनिक सुविधा',
        projects: 'विकास परियोजना',
        parks: 'पार्क र हरित क्षेत्र',
        emergency: 'आपतकालीन सेवा',
        waste_sites: 'फोहोर स्थल (प्रतीक्षित)',
      },
      approxBanner: 'नक्साका स्थानहरू सामान्य सन्दर्भ चिन्ह हुन् — आधिकारिक GIS निर्देशांक प्रमाणीकरण प्रतीक्षित छ।',
      boundaryDisclaimer: 'आधिकारिक GIS सिमाना उपलब्ध नभएसम्म काल्पनिक वडा बहुभुज बनाइएको छैन।',
      noLocationMatch: 'छानिएको तह र फिल्टरमा कुनै चिन्ह फेला परेन।',
      openRelatedUpdate: 'नागरिक सञ्जाल खोल्नुहोस्',
      openRelatedProject: 'विकास परियोजना हेर्नुहोस्',
      openTracking: 'गुनासो ट्र्याक गर्नुहोस्',
      viewListAlt: 'सूची दृश्य',
      viewMapAlt: 'नक्सा दृश्य',
      resultsCount: 'देखाइएको',
      resetFilters: 'फिल्टर हटाउनुहोस्',
      selectedEmpty: 'विवरण हेर्न नक्साको चिन्ह वा सूची छान्नुहोस्।',
      noPiiNote: 'सार्वजनिक नक्सामा रिपोर्टकर्ताको नाम वा व्यक्तिगत विवरण कहिल्यै देखाइँदैन।',
    },
    civicConnect: {
      title: 'नागरिक सञ्जाल',
      subtitle: 'आधिकारिक सरकारी पोर्टल सन्दर्भ, नागरिक अपडेट र गुनासो ट्र्याकिङ केन्द्र।',
      reportBtn: 'समस्या रिपोर्ट गर्नुहोस्',
      trackBtn: 'गुनासो ट्र्याक गर्नुहोस्',
      filterWard: 'वडा',
      filterCategory: 'श्रेणी',
      filterStatus: 'स्थिति',
      filterSearch: 'अपडेट वा आईडी खोज्नुहोस्...',
      allOption: 'सबै',
      updatesHeading: 'प्रमाणित अपडेट र सन्दर्भहरू',
      issuesHeading: 'सार्वजनिक समस्या सूची',
      consultationHeading: 'सार्वजनिक परामर्श तथा सहभागिता',
      consultationBody:
        'यहाँ हाल कुनै प्रमाणित परामर्श तालिका प्रकाशित छैन। आधिकारिक वडा जनसुनुवाइ र सूचनाका लागि butwalmun.gov.np हेर्नुहोस्।',
      demoBanner: 'प्रमाणित पोर्टल निर्देशिका: आधिकारिक सन्दर्भहरू सिधै सरकारी वेबसाइटमा जोडिन्छन्। प्रत्यक्ष गुनासोहरू Supabase जोडिएपछि देखिनेछन्।',
      empty: 'यी फिल्टरमा कुनै अपडेट फेला परेन।',
    },
    news: {
      title: 'समाचार र सूचनाहरू',
      subtitle: 'बुटवलका प्रमाणित सन्दर्भ, नगर मार्गदर्शन र स्वतन्त्र नागरिक समाचार।',
      searchPlaceholder: 'समाचार, सूचना वा स्रोत खोज्नुहोस्...',
      allWards: 'सबै वडा',
      categories: {
        latest: 'ताजा',
        municipal: 'नगर सूचना',
        ward: 'वडा समाचार',
        infrastructure: 'पूर्वाधार',
        health: 'स्वास्थ्य',
        education: 'शिक्षा',
        environment: 'वातावरण',
        disaster: 'विपद अपडेट',
        awareness: 'जनचेतना',
        events: 'सामुदायिक कार्यक्रम',
      },
      featuredLabel: 'प्रमुख',
      officialLabel: 'आधिकारिक नगर सूचना',
      independentLabel: 'स्वतन्त्र / सन्दर्भ',
      demoLabel: 'नमुना सामग्री',
      readArticle: 'पूरा पढ्नुहोस्',
      bookmark: 'सुरक्षित गर्नुहोस्',
      bookmarked: 'सुरक्षित भयो',
      share: 'साझा गर्नुहोस्',
      copiedShare: 'लिङ्क कपी भयो',
      relatedHeading: 'सम्बन्धित लेखहरू',
      empty: 'यो फिल्टरमा कुनै समाचार फेला परेन।',
      visitSource: 'आधिकारिक पोर्टल हेर्नुहोस्',
    },
    development: {
      title: 'विकास र पारदर्शिता',
      subtitle: 'आधिकारिक नगर र प्रदेश योजना लिङ्कहरू — कुनै काल्पनिक बजेट वा नमुना परियोजना छैन।',
      demoBanner: 'प्रमाणित नीति: कुनै काल्पनिक नगर बजेट, ठेकेदार, समयसीमा वा खर्च रकम राखिएको छैन। प्रमाणित विवरण आधिकारिक स्रोतबाट आयात भएपछि देखिनेछ।',
      filterWard: 'वडा',
      filterCategory: 'श्रेणी',
      filterStatus: 'स्थिति',
      allOption: 'सबै',
      categories: {
        roads: 'सडक',
        water: 'खानेपानी',
        drainage: 'ढल निकास',
        waste: 'फोहोर व्यवस्थापन',
        public_buildings: 'सार्वजनिक भवन',
        health: 'स्वास्थ्य',
        education: 'शिक्षा',
        environment: 'वातावरण',
        urban: 'शहरी पूर्वाधार',
      },
      statuses: {
        planned: 'योजनामा',
        approved: 'स्वीकृत',
        ongoing: 'सञ्चालनमा',
        delayed: 'ढिलो भएको',
        completed: 'सम्पन्न',
        suspended: 'रोकिएको',
      },
      viewDetails: 'परियोजना विवरण हेर्नुहोस्',
      transparencyTitle: 'बजेट र लेखापरीक्षण विवरण',
      transparencySubtitle: 'वार्षिक बजेट, वडा विनियोजन, सार्वजनिक खरिद र लेखापरीक्षण प्रतिवेदन राखिने स्थान।',
      empty: 'हाल कुनै प्रमाणित विकास परियोजना आयात गरिएको छैन। आधिकारिक सूचनाका लागि butwalmun.gov.np र ppc.lumbini.gov.np हेर्नुहोस्।',
      fields: {
        department: 'जिम्मेवार शाखा',
        location: 'वडा र स्थान',
        contractor: 'ठेकेदार / संस्था',
        budget: 'स्वीकृत बजेट',
        expenditure: 'वास्तविक खर्च',
        startDate: 'सुरु मिति',
        expectedEnd: 'अपेक्षित सम्पन्न',
        actualEnd: 'वास्तविक सम्पन्न',
        progress: 'प्रगति नोट',
        sourceDoc: 'स्रोत दस्तावेज',
        timeline: 'समयरेखा',
      },
    },
    about: {
      title: 'हाम्रो बुटवल र बुटवल नगर बारे',
      subtitle: 'प्रमाणित नगर परिचय, स्वतन्त्र प्लेटफर्मको उद्देश्य, डेटा स्रोत, गोपनीयता र पहुँच प्रतिबद्धता।',
      aboutButwalTitle: 'बुटवलको परिचय',
      aboutButwalBody:
        'ऐतिहासिक रूपमा खस्यौली (बटौली बजार) भनिने बुटवल रूपन्देही जिल्ला, लुम्बिनी प्रदेशमा तिनाउ नदीको किनारमा चुरे पहाड र तराईको संगममा अवस्थित छ। वि.सं. २०७१ मंसिर १६ मा उपमहानगरपालिका घोषणा भएको यो १९ वडाको नगर पश्चिमी नेपालको प्रमुख व्यापारिक, शैक्षिक, स्वास्थ्य र यातायात केन्द्र हो।',
      aboutPlatformTitle: 'हाम्रो बुटवल बारे',
      aboutPlatformBody:
        'हाम्रो बुटवल १९ वटै वडामा पारदर्शी समस्या रिपोर्टिङ, गुनासो ट्र्याकिङ र प्रमाणित सरकारी सेवा जानकारी उपलब्ध गराउन बनाइएको स्वतन्त्र नागरिक प्लेटफर्म हो।',
      independentBadge: 'स्वतन्त्र प्लेटफर्म — बुटवल उपमहानगरपालिकाको आधिकारिक वेबसाइट होइन',
      structureTitle: 'नगर संरचना',
      structureBody:
        'बुटवल उपमहानगरपालिका नगर कार्यपालिकाको कार्यालय (नगर प्रमुख, उपप्रमुख तथा शाखाहरू) र १९ वडा कार्यालयहरूमार्फत सञ्चालित छ।',
      officialContactsTitle: 'प्रमाणित सरकारी सम्पर्क विवरण',
      dataSourcesTitle: 'डेटा स्रोत र प्रमाणीकरण नीति',
      dataSourcesList: [
        'प्रमाणित नगर तथ्यहरू (जनसंख्या १,९४,३३५ [२०७८ जनगणना], क्षेत्रफल १०१.६१ वर्ग कि.मि., सिमाना र १९ वडा) https://butwalmun.gov.np सँग रुजु गरिएको (२०२६-१२-२६)।',
        'नगर कार्यपालिका: +९७७-७१-५४००३५ · info@butwalmun.gov.np · ito.butwalmun@gmail.com · https://eservice.butwalmun.gov.np।',
        'जिल्ला प्रशासन कार्यालय, रूपन्देही: +९७७-०७१-५७०१५९ · नागरिकता शाखा +९७७-०७१-५७२६५८ · https://daorupandehi.moha.gov.np।',
        'लुम्बिनी प्रदेश पोर्टल: https://ocmcm.lumbini.gov.np (मुख्यमन्त्री कार्यालय) र https://ppc.lumbini.gov.np (प्रदेश योजना आयोग)।',
        'कुनै पनि वडा बजेट, सेवा शुल्क, ठेकेदार, सीमाना, समाचार वा प्रत्यक्ष चेतावनी काल्पनिक रूपमा राखिएको छैन।',
      ],
      privacyTitle: 'गोपनीयता र डेटा सूचना',
      privacyBody:
        'Supabase डेटाबेस जडान नहुँदासम्म स्थानीय सत्र विवरण र बुकमार्क ब्राउजरभित्रै सीमित रहन्छन्। प्रमाणित गुनासो प्रणालीमा row-level security लागू हुन्छ।',
      termsTitle: 'प्रयोगका शर्तहरू',
      termsBody:
        'हाम्रो बुटवलले स्वतन्त्र नागरिक मार्गदर्शन र आधिकारिक पोर्टल लिङ्क प्रदान गर्दछ। आधिकारिक सूचना, कर, अनुमति र आपतकालीन सेवाका लागि सरकारी निकायमा सम्पर्क गर्नुहोस्।',
      accessibilityTitle: 'पहुँच (Accessibility) प्रतिबद्धता',
      accessibilityBody:
        'सिमान्टिक HTML, किबोर्ड नेभिगेसन, स्पष्ट कन्ट्रास्ट, कम गति (reduced-motion), नक्साको सूची विकल्प र पूर्ण अंग्रेजी/नेपाली युनिकोड समर्थन सहित तयार गरिएको।',
      openWardDirectory: '१९ वडा सूची हेर्नुहोस्',
    },
  },
};
