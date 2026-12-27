import type { Language } from '../types/civic';
import type { ManagementErrorCode } from '../types/phase4';

export interface Phase4Translations {
  admin: {
    portalTitle: string;
    portalSubtitle: string;
    nav: {
      overview: string;
      complaints: string;
      officers: string;
      departments: string;
      wards: string;
      activity: string;
      settings: string;
    };
    metrics: {
      total: string;
      submitted: string;
      underReview: string;
      inProgress: string;
      awaitingAssignment: string;
      pendingVerification: string;
      resolved: string;
      rejected: string;
    };
    overview: {
      awaitingAssignmentHeading: string;
      pendingVerificationHeading: string;
      categoryBreakdownHeading: string;
      wardBreakdownHeading: string;
      recentActivityHeading: string;
      emptyQueue: string;
      emptyActivity: string;
      viewAllComplaints: string;
      reviewBtn: string;
      noDataYet: string;
    };
    complaints: {
      heading: string;
      subtitle: string;
      searchPlaceholder: string;
      statusFilter: string;
      wardFilter: string;
      categoryFilter: string;
      officerFilter: string;
      dateFrom: string;
      dateTo: string;
      allOption: string;
      unassignedOption: string;
      pendingVerificationOption: string;
      clearFilters: string;
      emptyTitle: string;
      emptyBody: string;
      columns: {
        trackingId: string;
        title: string;
        category: string;
        ward: string;
        status: string;
        officer: string;
        updated: string;
        action: string;
      };
      manageBtn: string;
      showingRange: string;
      prevPage: string;
      nextPage: string;
    };
    drawer: {
      close: string;
      detailsHeading: string;
      assignmentHeading: string;
      statusHeading: string;
      verificationHeading: string;
      timelineHeading: string;
      assignmentHistoryHeading: string;
      attachmentsHeading: string;
      officerSelectLabel: string;
      selectOfficerPlaceholder: string;
      departmentSelectLabel: string;
      noDepartmentOption: string;
      assignmentNoteLabel: string;
      assignmentNotePlaceholder: string;
      assignBtn: string;
      reassignBtn: string;
      assignSuccess: string;
      inactiveWarning: string;
      outOfScopeWarning: string;
      newStatusLabel: string;
      reasonLabel: string;
      reasonPlaceholder: string;
      rejectReasonHint: string;
      internalNoteToggle: string;
      updateStatusBtn: string;
      statusUpdateSuccess: string;
      resolutionPendingBanner: string;
      resolutionSummaryLabel: string;
      verificationNoteLabel: string;
      verificationNotePlaceholder: string;
      exposeEvidenceLabel: string;
      approveResolutionBtn: string;
      returnResolutionBtn: string;
      verifySuccessApproved: string;
      verifySuccessReturned: string;
      internalBadge: string;
      publicBadge: string;
      citizenEvidence: string;
      resolutionEvidence: string;
      visibleToCitizen: string;
      privateReviewOnly: string;
      noHistory: string;
      noUpdates: string;
      noAttachments: string;
      openPhoto: string;
      unassignedLabel: string;
      submittedByLabel: string;
      assignedDeptLabel: string;
    };
    officers: {
      heading: string;
      subtitle: string;
      promoteHeading: string;
      promoteNote: string;
      inviteGuideNote: string;
      emailLabel: string;
      emailPlaceholder: string;
      wardLabel: string;
      noWard: string;
      departmentLabel: string;
      noDept: string;
      promoteBtn: string;
      promoteSuccess: string;
      emptyList: string;
      statusActive: string;
      statusPending: string;
      statusInactive: string;
      activeWorkload: string;
      resolvedWorkload: string;
      approveBtn: string;
      deactivateBtn: string;
      activateBtn: string;
      manageScopesHeading: string;
      addScopeBtn: string;
      removeScopeBtn: string;
      scopeWardPrefix: string;
      scopeUpdated: string;
      allWardsOption: string;
    };
    departments: {
      heading: string;
      subtitle: string;
      disclaimer: string;
      createHeading: string;
      nameEnLabel: string;
      nameNeLabel: string;
      descriptionLabel: string;
      createBtn: string;
      saveBtn: string;
      cancelBtn: string;
      editBtn: string;
      activeLabel: string;
      inactiveLabel: string;
      activateBtn: string;
      deactivateBtn: string;
      emptyList: string;
      savedSuccess: string;
    };
    wards: {
      heading: string;
      subtitle: string;
      disclaimer: string;
      wardLabel: string;
      complaintsCol: string;
      officersCol: string;
      noOfficersAssigned: string;
      viewComplaintsBtn: string;
    };
    activity: {
      heading: string;
      subtitle: string;
      immutableNote: string;
      entityFilter: string;
      actionFilter: string;
      allOption: string;
      emptyList: string;
      timestampCol: string;
      actionCol: string;
      entityCol: string;
      detailsCol: string;
    };
    settings: {
      heading: string;
      subtitle: string;
      workflowCardTitle: string;
      workflowRules: string[];
      provisioningCardTitle: string;
      provisioningBody: string;
      disclaimerCardTitle: string;
      disclaimerBody: string;
    };
  };
  officer: {
    portalTitle: string;
    portalSubtitle: string;
    nav: {
      overview: string;
      assigned: string;
      inProgress: string;
      completed: string;
      profile: string;
    };
    metrics: {
      total: string;
      assigned: string;
      inProgress: string;
      pendingVerification: string;
      resolved: string;
    };
    list: {
      searchPlaceholder: string;
      wardFilter: string;
      categoryFilter: string;
      allOption: string;
      emptyTitle: string;
      emptyBody: string;
      openBtn: string;
    };
    drawer: {
      progressHeading: string;
      progressNoteLabel: string;
      progressNotePlaceholder: string;
      internalToggle: string;
      updateProgressBtn: string;
      progressUpdated: string;
      resolutionHeading: string;
      resolutionRuleHint: string;
      resolutionSummaryLabel: string;
      resolutionSummaryPlaceholder: string;
      uploadEvidenceLabel: string;
      uploadEvidenceBtn: string;
      uploadHint: string;
      evidenceUploaded: string;
      submitResolutionBtn: string;
      resolutionSubmitted: string;
      awaitingAdminBanner: string;
      returnedBanner: string;
      closedBanner: string;
    };
    scopeBadgeLabel: string;
    noScopeAssigned: string;
  };
  resolutionStatuses: {
    none: string;
    pending_verification: string;
    approved: string;
    returned: string;
  };
  errors: Record<ManagementErrorCode, string>;
  common: {
    loading: string;
    retry: string;
    submitting: string;
    wardPrefix: string;
    refresh: string;
  };
}

export const PHASE4_TRANSLATIONS: Record<Language, Phase4Translations> = {
  en: {
    admin: {
      portalTitle: 'Admin Management Portal',
      portalSubtitle: 'Citywide complaint triage, Officer assignment, verification, and audit oversight.',
      nav: {
        overview: 'Overview',
        complaints: 'Complaints',
        officers: 'Officers',
        departments: 'Departments',
        wards: 'Wards',
        activity: 'Activity Log',
        settings: 'Settings',
      },
      metrics: {
        total: 'Total Complaints',
        submitted: 'New / Submitted',
        underReview: 'Under Review',
        inProgress: 'In Progress',
        awaitingAssignment: 'Awaiting Assignment',
        pendingVerification: 'Pending Verification',
        resolved: 'Resolved',
        rejected: 'Rejected',
      },
      overview: {
        awaitingAssignmentHeading: 'Awaiting Officer Assignment',
        pendingVerificationHeading: 'Resolutions Pending Verification',
        categoryBreakdownHeading: 'Complaints by Category',
        wardBreakdownHeading: 'Complaints by Ward (1–19)',
        recentActivityHeading: 'Recent Audit Activity',
        emptyQueue: 'No complaints currently waiting in this queue.',
        emptyActivity: 'No audit log entries recorded yet.',
        viewAllComplaints: 'View All Complaints',
        reviewBtn: 'Review',
        noDataYet: 'No complaints recorded yet in the connected database.',
      },
      complaints: {
        heading: 'Complaint Management',
        subtitle: 'Search, filter, assign Officers, update statuses, and verify submitted resolutions.',
        searchPlaceholder: 'Search tracking ID, title, or location...',
        statusFilter: 'Status',
        wardFilter: 'Ward',
        categoryFilter: 'Category',
        officerFilter: 'Assigned Officer',
        dateFrom: 'From date',
        dateTo: 'To date',
        allOption: 'All',
        unassignedOption: 'Unassigned',
        pendingVerificationOption: 'Pending verification',
        clearFilters: 'Clear filters',
        emptyTitle: 'No matching complaints',
        emptyBody: 'No complaints match the current filter criteria.',
        columns: {
          trackingId: 'Tracking ID',
          title: 'Issue',
          category: 'Category',
          ward: 'Ward',
          status: 'Status',
          officer: 'Officer',
          updated: 'Updated',
          action: 'Action',
        },
        manageBtn: 'Manage',
        showingRange: 'Showing',
        prevPage: 'Previous',
        nextPage: 'Next',
      },
      drawer: {
        close: 'Close panel',
        detailsHeading: 'Complaint Details',
        assignmentHeading: 'Assign / Reassign Officer',
        statusHeading: 'Controlled Status Update',
        verificationHeading: 'Resolution Verification',
        timelineHeading: 'Activity & Notes Timeline',
        assignmentHistoryHeading: 'Assignment History',
        attachmentsHeading: 'Evidence Attachments',
        officerSelectLabel: 'Select Officer',
        selectOfficerPlaceholder: 'Choose an active Officer',
        departmentSelectLabel: 'Operational Category / Department',
        noDepartmentOption: 'Use Officer default / None',
        assignmentNoteLabel: 'Internal assignment note (optional)',
        assignmentNotePlaceholder: 'Instructions for the assigned Officer (hidden from citizens).',
        assignBtn: 'Assign Complaint',
        reassignBtn: 'Reassign Complaint',
        assignSuccess: 'Complaint assigned and logged in history.',
        inactiveWarning: 'Selected Officer account is inactive or pending approval.',
        outOfScopeWarning: 'Selected Officer is not assigned to this ward or department.',
        newStatusLabel: 'New status',
        reasonLabel: 'Note / Reason',
        reasonPlaceholder: 'Enter status note or documented reason...',
        rejectReasonHint: 'A documented reason (at least 10 characters) is required when rejecting.',
        internalNoteToggle: 'Keep note internal (hidden from citizen)',
        updateStatusBtn: 'Update Status',
        statusUpdateSuccess: 'Complaint status updated.',
        resolutionPendingBanner: 'An Officer submitted this resolution for Admin verification.',
        resolutionSummaryLabel: 'Officer Resolution Summary',
        verificationNoteLabel: 'Verification note / return reason',
        verificationNotePlaceholder: 'Approval note or details on what needs more work...',
        exposeEvidenceLabel: 'Allow citizen to view Officer resolution photos after approval',
        approveResolutionBtn: 'Approve & Mark Resolved',
        returnResolutionBtn: 'Return to In Progress',
        verifySuccessApproved: 'Resolution approved. Complaint marked Resolved.',
        verifySuccessReturned: 'Resolution returned to Officer with feedback.',
        internalBadge: 'Internal',
        publicBadge: 'Citizen-visible',
        citizenEvidence: 'Citizen evidence',
        resolutionEvidence: 'Resolution evidence',
        visibleToCitizen: 'Visible to citizen',
        privateReviewOnly: 'Private review only',
        noHistory: 'No assignment changes logged yet.',
        noUpdates: 'No updates recorded yet.',
        noAttachments: 'No photographs attached.',
        openPhoto: 'Open image',
        unassignedLabel: 'Unassigned',
        submittedByLabel: 'Citizen Account ID',
        assignedDeptLabel: 'Assigned category',
      },
      officers: {
        heading: 'Officer Management',
        subtitle: 'Approve or deactivate Officer accounts, manage ward/department scope, and inspect workload.',
        promoteHeading: 'Promote Existing User to Officer',
        promoteNote:
          'Enter the email of a user who already registered an account. No passwords or service_role keys are handled in the browser.',
        inviteGuideNote:
          'To onboard a brand-new Officer email, invite them first in Supabase Dashboard → Authentication → Users → Invite User, then promote them here.',
        emailLabel: 'Registered user email',
        emailPlaceholder: 'officer@example.com',
        wardLabel: 'Primary ward (optional)',
        noWard: 'No primary ward',
        departmentLabel: 'Operational category (optional)',
        noDept: 'None',
        promoteBtn: 'Promote to Officer',
        promoteSuccess: 'User promoted to active Officer.',
        emptyList: 'No Officer accounts exist yet. Promote an existing registered user above.',
        statusActive: 'Active',
        statusPending: 'Pending Approval',
        statusInactive: 'Inactive',
        activeWorkload: 'Active',
        resolvedWorkload: 'Resolved',
        approveBtn: 'Approve Access',
        deactivateBtn: 'Deactivate',
        activateBtn: 'Reactivate',
        manageScopesHeading: 'Additional Ward / Department Scopes',
        addScopeBtn: 'Add scope',
        removeScopeBtn: 'Remove',
        scopeWardPrefix: 'Ward',
        scopeUpdated: 'Officer access updated.',
        allWardsOption: 'Any / Dept only',
      },
      departments: {
        heading: 'Operational Categories & Departments',
        subtitle: 'Manage configurable categories used to organize complaints and Officer assignments.',
        disclaimer:
          'These are configurable platform operational categories for Hamro Butwal — not an official Butwal Sub-Metropolitan City organizational hierarchy.',
        createHeading: 'Add Operational Category',
        nameEnLabel: 'English name',
        nameNeLabel: 'Nepali name',
        descriptionLabel: 'Short description (optional)',
        createBtn: 'Create Category',
        saveBtn: 'Save Changes',
        cancelBtn: 'Cancel',
        editBtn: 'Edit',
        activeLabel: 'Active',
        inactiveLabel: 'Inactive',
        activateBtn: 'Enable',
        deactivateBtn: 'Disable',
        emptyList: 'No operational categories found.',
        savedSuccess: 'Category saved.',
      },
      wards: {
        heading: 'Ward Overview (1–19)',
        subtitle: 'Complaint counts and Officer coverage across Butwal’s 19 wards.',
        disclaimer:
          'Displays live counts from the database only. Official ward boundaries, names, and contacts are not fabricated.',
        wardLabel: 'Ward',
        complaintsCol: 'Complaints',
        officersCol: 'Assigned Officers',
        noOfficersAssigned: 'No Officer assigned',
        viewComplaintsBtn: 'Filter complaints',
      },
      activity: {
        heading: 'Audit Activity Log',
        subtitle: 'Immutable log of complaint transitions, assignments, verifications, and role/access changes.',
        immutableNote: 'Entries are append-only and enforced by database triggers and RLS.',
        entityFilter: 'Entity type',
        actionFilter: 'Action',
        allOption: 'All',
        emptyList: 'No audit activity matches the selected filters.',
        timestampCol: 'Time',
        actionCol: 'Action',
        entityCol: 'Entity',
        detailsCol: 'Details',
      },
      settings: {
        heading: 'Portal Workflow & Configuration',
        subtitle: 'Key security rules and operational setup status for this platform.',
        workflowCardTitle: 'Enforced Complaint & Verification Workflow',
        workflowRules: [
          'Citizens submit complaints with initial status "Submitted".',
          'Only Admins can assign or reassign complaints to active, scope-authorized Officers.',
          'Officers can update progress ("Under Review", "In Progress"), add notes, and attach private resolution evidence.',
          'Officers cannot directly mark complaints "Resolved" or "Rejected" — final resolution requires Admin verification.',
          'Internal notes and private resolution photos are hidden from Citizens by database RLS unless explicitly approved.',
        ],
        provisioningCardTitle: 'Officer Provisioning Note',
        provisioningBody:
          'New Officer accounts cannot be created with passwords from the frontend because service_role keys are never exposed to the browser. Invite new users via Supabase Auth Dashboard, then assign Officer access in the Officers tab.',
        disclaimerCardTitle: 'Independent Platform Notice',
        disclaimerBody:
          'Hamro Butwal is an independent civic platform prototype and does not transmit complaints directly to Butwal Sub-Metropolitan City unless an authorized municipal integration is configured.',
      },
    },
    officer: {
      portalTitle: 'Officer Workspace',
      portalSubtitle: 'Review assigned complaints, post field progress, upload evidence, and submit resolutions for Admin verification.',
      nav: {
        overview: 'Overview',
        assigned: 'My Assignments',
        inProgress: 'In Progress',
        completed: 'Completed',
        profile: 'Profile',
      },
      metrics: {
        total: 'Total Assigned',
        assigned: 'Assigned / Review',
        inProgress: 'In Progress',
        pendingVerification: 'Pending Verification',
        resolved: 'Verified Resolved',
      },
      list: {
        searchPlaceholder: 'Search tracking ID, title, or location...',
        wardFilter: 'Ward',
        categoryFilter: 'Category',
        allOption: 'All',
        emptyTitle: 'No assigned complaints here',
        emptyBody: 'You only see complaints explicitly assigned to your Officer account by an Admin.',
        openBtn: 'Open',
      },
      drawer: {
        progressHeading: 'Update Progress',
        progressNoteLabel: 'Progress message',
        progressNotePlaceholder: 'Describe inspection findings, field steps, or next action...',
        internalToggle: 'Internal note (visible only to Officers & Admins)',
        updateProgressBtn: 'Post Progress Update',
        progressUpdated: 'Progress update saved.',
        resolutionHeading: 'Submit Resolution for Verification',
        resolutionRuleHint:
          'Submitting marks this complaint "Pending Verification". Only an Admin can approve final "Resolved" status.',
        resolutionSummaryLabel: 'Resolution summary',
        resolutionSummaryPlaceholder: 'Describe what work was completed to resolve the issue...',
        uploadEvidenceLabel: 'Attach private resolution photo (JPEG, PNG, WebP · max 5 MB)',
        uploadEvidenceBtn: 'Upload Photo',
        uploadHint: 'Photos stay private for Admin review unless Admin approves sharing with the citizen.',
        evidenceUploaded: 'Resolution evidence uploaded.',
        submitResolutionBtn: 'Submit for Verification',
        resolutionSubmitted: 'Resolution submitted for Admin verification.',
        awaitingAdminBanner: 'Resolution already submitted — awaiting Admin verification review.',
        returnedBanner: 'Admin returned this resolution for additional work. Please review internal feedback below.',
        closedBanner: 'This complaint is closed and can no longer be modified.',
      },
      scopeBadgeLabel: 'Authorized scope',
      noScopeAssigned: 'No ward/department scope set',
    },
    resolutionStatuses: {
      none: 'No submission',
      pending_verification: 'Pending verification',
      approved: 'Verified',
      returned: 'Returned for work',
    },
    errors: {
      unconfigured: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable management tools.',
      unauthorized: 'You do not have permission for this action.',
      validation: 'Please check the entered details and try again.',
      not_found: 'The requested record could not be found.',
      inactive_officer: 'Cannot assign to an inactive or pending Officer account.',
      out_of_scope: 'This Officer is not authorized for the complaint ward or department.',
      reason_required: 'A documented reason is required for this action.',
      conflict: 'A matching record already exists.',
      network: 'Network error. Check your connection and retry.',
      upload_failed: 'Evidence photo upload failed. Please try another file.',
      generic: 'Unable to complete the request. Please try again.',
    },
    common: {
      loading: 'Loading...',
      retry: 'Retry',
      submitting: 'Saving...',
      wardPrefix: 'Ward',
      refresh: 'Refresh',
    },
  },
  ne: {
    admin: {
      portalTitle: 'प्रशासक व्यवस्थापन पोर्टल',
      portalSubtitle: 'नगरभरि गुनासो समीक्षा, अधिकृत जिम्मेवारी, प्रमाणीकरण र अडिट अनुगमन।',
      nav: {
        overview: 'सिंहावलोकन',
        complaints: 'गुनासोहरू',
        officers: 'अधिकृतहरू',
        departments: 'विभाग / श्रेणी',
        wards: 'वडाहरू',
        activity: 'गतिविधि लग',
        settings: 'सेटिङ्स',
      },
      metrics: {
        total: 'जम्मा गुनासो',
        submitted: 'नयाँ / दर्ता',
        underReview: 'समीक्षाधीन',
        inProgress: 'प्रगतिमा',
        awaitingAssignment: 'जिम्मेवारी बाँकी',
        pendingVerification: 'प्रमाणीकरण बाँकी',
        resolved: 'समाधान भएको',
        rejected: 'अस्वीकृत',
      },
      overview: {
        awaitingAssignmentHeading: 'अधिकृत जिम्मेवारी बाँकी गुनासोहरू',
        pendingVerificationHeading: 'प्रमाणीकरणको प्रतीक्षामा रहेका समाधानहरू',
        categoryBreakdownHeading: 'श्रेणीअनुसार गुनासो',
        wardBreakdownHeading: 'वडाअनुसार गुनासो (१–१९)',
        recentActivityHeading: 'हालैका अडिट गतिविधिहरू',
        emptyQueue: 'यस सूचीमा हाल कुनै गुनासो छैन।',
        emptyActivity: 'अहिलेसम्म कुनै अडिट लग दर्ता भएको छैन।',
        viewAllComplaints: 'सबै गुनासो हेर्नुहोस्',
        reviewBtn: 'समीक्षा गर्नुहोस्',
        noDataYet: 'डेटाबेसमा हालसम्म कुनै गुनासो दर्ता भएको छैन।',
      },
      complaints: {
        heading: 'गुनासो व्यवस्थापन',
        subtitle: 'खोज्नुहोस्, फिल्टर गर्नुहोस्, अधिकृत तोक्नुहोस्, अवस्था अद्यावधिक गर्नुहोस् र समाधान प्रमाणित गर्नुहोस्।',
        searchPlaceholder: 'ट्र्याकिङ आईडी, शीर्षक वा स्थान खोज्नुहोस्...',
        statusFilter: 'अवस्था',
        wardFilter: 'वडा',
        categoryFilter: 'श्रेणी',
        officerFilter: 'तोकिएका अधिकृत',
        dateFrom: 'मितिदेखि',
        dateTo: 'मितिसम्म',
        allOption: 'सबै',
        unassignedOption: 'जिम्मेवारी नतोकिएको',
        pendingVerificationOption: 'प्रमाणीकरण बाँकी',
        clearFilters: 'फिल्टर हटाउनुहोस्',
        emptyTitle: 'कुनै गुनासो भेटिएन',
        emptyBody: 'हालको फिल्टरसँग मिल्ने गुनासो छैन।',
        columns: {
          trackingId: 'ट्र्याकिङ आईडी',
          title: 'विषय',
          category: 'श्रेणी',
          ward: 'वडा',
          status: 'अवस्था',
          officer: 'अधिकृत',
          updated: 'अद्यावधिक',
          action: 'कार्य',
        },
        manageBtn: 'व्यवस्थापन',
        showingRange: 'देखाइँदै',
        prevPage: 'अघिल्लो',
        nextPage: 'अर्को',
      },
      drawer: {
        close: 'प्यानल बन्द गर्नुहोस्',
        detailsHeading: 'गुनासो विवरण',
        assignmentHeading: 'अधिकृत तोक्नुहोस् / परिवर्तन गर्नुहोस्',
        statusHeading: 'नियन्त्रित अवस्था अद्यावधिक',
        verificationHeading: 'समाधान प्रमाणीकरण',
        timelineHeading: 'गतिविधि र टिपोट समयरेखा',
        assignmentHistoryHeading: 'जिम्मेवारी इतिहास',
        attachmentsHeading: 'प्रमाण तस्बिरहरू',
        officerSelectLabel: 'अधिकृत छान्नुहोस्',
        selectOfficerPlaceholder: 'सक्रिय अधिकृत छान्नुहोस्',
        departmentSelectLabel: 'सञ्चालन श्रेणी / विभाग',
        noDepartmentOption: 'अधिकृतको पूर्वनिर्धारित / छैन',
        assignmentNoteLabel: 'आन्तरिक टिपोट (ऐच्छिक)',
        assignmentNotePlaceholder: 'तोकिएका अधिकृतका लागि निर्देशन (नागरिकलाई देखिँदैन)।',
        assignBtn: 'गुनासो तोक्नुहोस्',
        reassignBtn: 'पुनः तोक्नुहोस्',
        assignSuccess: 'गुनासो अधिकृतलाई तोकियो र इतिहासमा दर्ता भयो।',
        inactiveWarning: 'छानिएका अधिकृतको खाता निष्क्रिय वा स्वीकृति बाँकी छ।',
        outOfScopeWarning: 'छानिएका अधिकृत यस वडा वा विभागका लागि अधिकृत छैनन्।',
        newStatusLabel: 'नयाँ अवस्था',
        reasonLabel: 'टिपोट / कारण',
        reasonPlaceholder: 'अवस्था टिपोट वा कारण लेख्नुहोस्...',
        rejectReasonHint: 'अस्वीकृत गर्दा कम्तीमा १० अक्षरको कारण अनिवार्य छ।',
        internalNoteToggle: 'टिपोट आन्तरिक राख्नुहोस् (नागरिकलाई नदेखाउने)',
        updateStatusBtn: 'अवस्था अद्यावधिक गर्नुहोस्',
        statusUpdateSuccess: 'गुनासोको अवस्था अद्यावधिक भयो।',
        resolutionPendingBanner: 'अधिकृतले प्रशासक प्रमाणीकरणका लागि समाधान पठाएका छन्।',
        resolutionSummaryLabel: 'अधिकृतको समाधान सारांश',
        verificationNoteLabel: 'प्रमाणीकरण टिपोट / फिर्ता कारण',
        verificationNotePlaceholder: 'स्वीकृति टिपोट वा थप कामको विवरण...',
        exposeEvidenceLabel: 'स्वीकृतिपछि नागरिकलाई समाधान प्रमाण तस्बिर देखाउने अनुमति दिनुहोस्',
        approveResolutionBtn: 'स्वीकृत गरी समाधान भएको चिन्ह लगाउनुहोस्',
        returnResolutionBtn: 'प्रगतिमा फिर्ता पठाउनुहोस्',
        verifySuccessApproved: 'समाधान स्वीकृत भयो। गुनासो समाधान भएको चिन्ह लगाइयो।',
        verifySuccessReturned: 'प्रतिक्रियासहित समाधान अधिकृतलाई फिर्ता पठाइयो।',
        internalBadge: 'आन्तरिक',
        publicBadge: 'नागरिकलाई देखिने',
        citizenEvidence: 'नागरिक प्रमाण',
        resolutionEvidence: 'समाधान प्रमाण',
        visibleToCitizen: 'नागरिकलाई देखिने',
        privateReviewOnly: 'गोप्य समीक्षाका लागि मात्र',
        noHistory: 'अहिलेसम्म जिम्मेवारी परिवर्तन दर्ता भएको छैन।',
        noUpdates: 'अहिलेसम्म कुनै अद्यावधिक छैन।',
        noAttachments: 'कुनै तस्बिर संलग्न छैन।',
        openPhoto: 'तस्बिर खोल्नुहोस्',
        unassignedLabel: 'नतोकिएको',
        submittedByLabel: 'नागरिक खाता आईडी',
        assignedDeptLabel: 'तोकिएको श्रेणी',
      },
      officers: {
        heading: 'अधिकृत व्यवस्थापन',
        subtitle: 'अधिकृत खाता स्वीकृत वा निष्क्रिय गर्नुहोस्, वडा/विभाग कार्यक्षेत्र तोक्नुहोस् र कार्यभार हेर्नुहोस्।',
        promoteHeading: 'दर्ता भएका प्रयोगकर्तालाई अधिकृत बनाउनुहोस्',
        promoteNote:
          'पहिले नै खाता बनाएका प्रयोगकर्ताको इमेल राख्नुहोस्। ब्राउजरमा पासवर्ड वा service_role कुञ्जी प्रयोग हुँदैन।',
        inviteGuideNote:
          'नयाँ इमेललाई अधिकृत बनाउन पहिले Supabase Dashboard → Authentication → Users → Invite User बाट आमन्त्रण गर्नुहोस्, त्यसपछि यहाँ भूमिका दिनुहोस्।',
        emailLabel: 'दर्ता भएको इमेल',
        emailPlaceholder: 'officer@example.com',
        wardLabel: 'मुख्य वडा (ऐच्छिक)',
        noWard: 'मुख्य वडा छैन',
        departmentLabel: 'सञ्चालन श्रेणी (ऐच्छिक)',
        noDept: 'छैन',
        promoteBtn: 'अधिकृत बनाउनुहोस्',
        promoteSuccess: 'प्रयोगकर्तालाई सक्रिय अधिकृत बनाइयो।',
        emptyList: 'अहिलेसम्म कुनै अधिकृत खाता छैन। माथिबाट अवस्थित प्रयोगकर्तालाई अधिकृत बनाउनुहोस्।',
        statusActive: 'सक्रिय',
        statusPending: 'स्वीकृति बाँकी',
        statusInactive: 'निष्क्रिय',
        activeWorkload: 'सक्रिय',
        resolvedWorkload: 'समाधान',
        approveBtn: 'स्वीकृत गर्नुहोस्',
        deactivateBtn: 'निष्क्रिय गर्नुहोस्',
        activateBtn: 'पुनः सक्रिय गर्नुहोस्',
        manageScopesHeading: 'अतिरिक्त वडा / विभाग कार्यक्षेत्र',
        addScopeBtn: 'कार्यक्षेत्र थप्नुहोस्',
        removeScopeBtn: 'हटाउनुहोस्',
        scopeWardPrefix: 'वडा',
        scopeUpdated: 'अधिकृत पहुँच अद्यावधिक भयो।',
        allWardsOption: 'सबै / विभाग मात्र',
      },
      departments: {
        heading: 'सञ्चालन श्रेणी र विभागहरू',
        subtitle: 'गुनासो र अधिकृत जिम्मेवारी व्यवस्थित गर्न अनुकूलन योग्य श्रेणीहरू।',
        disclaimer:
          'यी हाम्रो बुटवल प्लेटफर्मका अनुकूलन योग्य सञ्चालन श्रेणीहरू हुन् — बुटवल उपमहानगरपालिकाको आधिकारिक सांगठनिक संरचना होइनन्।',
        createHeading: 'नयाँ सञ्चालन श्रेणी थप्नुहोस्',
        nameEnLabel: 'अंग्रेजी नाम',
        nameNeLabel: 'नेपाली नाम',
        descriptionLabel: 'छोटो विवरण (ऐच्छिक)',
        createBtn: 'श्रेणी बनाउनुहोस्',
        saveBtn: 'परिवर्तन सुरक्षित गर्नुहोस्',
        cancelBtn: 'रद्द गर्नुहोस्',
        editBtn: 'सम्पादन',
        activeLabel: 'सक्रिय',
        inactiveLabel: 'निष्क्रिय',
        activateBtn: 'सक्रिय गर्नुहोस्',
        deactivateBtn: 'निष्क्रिय गर्नुहोस्',
        emptyList: 'कुनै सञ्चालन श्रेणी फेला परेन।',
        savedSuccess: 'श्रेणी सुरक्षित भयो।',
      },
      wards: {
        heading: 'वडा सिंहावलोकन (१–१९)',
        subtitle: 'बुटवलका १९ वडामध्ये प्रत्येकको गुनासो संख्या र अधिकृत उपलब्धता।',
        disclaimer:
          'डेटाबेसबाट वास्तविक गणना मात्र देखाइन्छ। आधिकारिक सिमाना, नाम वा सम्पर्क विवरण अनुमान गरिएको छैन।',
        wardLabel: 'वडा',
        complaintsCol: 'गुनासो',
        officersCol: 'तोकिएका अधिकृत',
        noOfficersAssigned: 'कुनै अधिकृत नतोकिएको',
        viewComplaintsBtn: 'गुनासो फिल्टर',
      },
      activity: {
        heading: 'अडिट गतिविधि लग',
        subtitle: 'गुनासो अवस्था, जिम्मेवारी, प्रमाणीकरण र भूमिका परिवर्तनको अपरिवर्तनीय अभिलेख।',
        immutableNote: 'यहाँका प्रविष्टिहरू डेटाबेस ट्रिगर र RLS मार्फत सुरक्षित छन्।',
        entityFilter: 'इकाइ प्रकार',
        actionFilter: 'कार्य',
        allOption: 'सबै',
        emptyList: 'चयन गरिएको फिल्टरसँग मिल्ने अडिट लग छैन।',
        timestampCol: 'समय',
        actionCol: 'कार्य',
        entityCol: 'इकाइ',
        detailsCol: 'विवरण',
      },
      settings: {
        heading: 'पोर्टल कार्यप्रवाह र कन्फिगरेसन',
        subtitle: 'यस प्लेटफर्ममा लागू सुरक्षा नियम र सञ्चालन व्यवस्था।',
        workflowCardTitle: 'लागू गुनासो तथा प्रमाणीकरण प्रक्रिया',
        workflowRules: [
          'नागरिकले दर्ता गरेको गुनासो "दर्ता भयो" अवस्थामा रहन्छ।',
          'प्रशासकले मात्र सक्रिय र कार्यक्षेत्र मिल्ने अधिकृतलाई गुनासो तोक्न सक्छन्।',
          'अधिकृतले प्रगति अद्यावधिक ("समीक्षाधीन", "प्रगतिमा"), टिपोट र गोप्य प्रमाण तस्बिर राख्न सक्छन्।',
          'अधिकृतले सिधै "समाधान भयो" वा "अस्वीकृत" गर्न सक्दैनन् — अन्तिम प्रमाणीकरण प्रशासकबाट मात्र हुन्छ।',
          'आन्तरिक टिपोट र गोप्य समाधान तस्बिर प्रशासकको अनुमति बिना नागरिकलाई देखिँदैनन्।',
        ],
        provisioningCardTitle: 'अधिकृत खाता सिर्जना नोट',
        provisioningBody:
          'ब्राउजरमा service_role कुञ्जी नराखिने भएकाले यहाँबाट सिधै पासवर्डसहित नयाँ अधिकृत खाता बनाउन मिल्दैन। पहिले Supabase Auth Dashboard बाट आमन्त्रण गर्नुहोस्।',
        disclaimerCardTitle: 'स्वतन्त्र प्लेटफर्म सूचना',
        disclaimerBody:
          'हाम्रो बुटवल एक स्वतन्त्र नागरिक प्लेटफर्म हो र आधिकारिक एकीकरण बिना गुनासो सिधै बुटवल उपमहानगरपालिकामा पठाइँदैन।',
      },
    },
    officer: {
      portalTitle: 'अधिकृत कार्यस्थल',
      portalSubtitle: 'तोकिएका गुनासो समीक्षा गर्नुहोस्, प्रगति टिप्नुहोस्, प्रमाण राख्नुहोस् र प्रमाणीकरणका लागि पठाउनुहोस्।',
      nav: {
        overview: 'सिंहावलोकन',
        assigned: 'मेरा जिम्मेवारी',
        inProgress: 'प्रगतिमा',
        completed: 'पूरा भएका',
        profile: 'प्रोफाइल',
      },
      metrics: {
        total: 'जम्मा तोकिएका',
        assigned: 'तोकिएका / समीक्षा',
        inProgress: 'प्रगतिमा',
        pendingVerification: 'प्रमाणीकरण बाँकी',
        resolved: 'प्रमाणित समाधान',
      },
      list: {
        searchPlaceholder: 'ट्र्याकिङ आईडी, शीर्षक वा स्थान खोज्नुहोस्...',
        wardFilter: 'वडा',
        categoryFilter: 'श्रेणी',
        allOption: 'सबै',
        emptyTitle: 'यहाँ कुनै तोकिएको गुनासो छैन',
        emptyBody: 'तपाईंलाई प्रशासकले स्पष्ट रूपमा तोकेका गुनासो मात्र यहाँ देखिन्छन्।',
        openBtn: 'खोल्नुहोस्',
      },
      drawer: {
        progressHeading: 'प्रगति अद्यावधिक गर्नुहोस्',
        progressNoteLabel: 'प्रगति विवरण',
        progressNotePlaceholder: 'स्थलगत निरीक्षण, कामको चरण वा अर्को कार्य लेख्नुहोस्...',
        internalToggle: 'आन्तरिक टिपोट (अधिकृत र प्रशासकलाई मात्र देखिने)',
        updateProgressBtn: 'प्रगति अद्यावधिक सुरक्षित गर्नुहोस्',
        progressUpdated: 'प्रगति अद्यावधिक सुरक्षित भयो।',
        resolutionHeading: 'प्रमाणीकरणका लागि समाधान पठाउनुहोस्',
        resolutionRuleHint:
          'पठाएपछि अवस्था "प्रमाणीकरण बाँकी" हुन्छ। अन्तिम "समाधान भयो" स्वीकृति प्रशासकले मात्र गर्न सक्छन्।',
        resolutionSummaryLabel: 'समाधान सारांश',
        resolutionSummaryPlaceholder: 'समस्या समाधान गर्न गरिएका कार्यको विवरण लेख्नुहोस्...',
        uploadEvidenceLabel: 'गोप्य समाधान तस्बिर थप्नुहोस् (JPEG, PNG, WebP · अधिकतम ५ MB)',
        uploadEvidenceBtn: 'तस्बिर अपलोड गर्नुहोस्',
        uploadHint: 'प्रशासकले अनुमति नदिएसम्म तस्बिर नागरिकलाई गोप्य रहन्छ।',
        evidenceUploaded: 'समाधान प्रमाण तस्बिर अपलोड भयो।',
        submitResolutionBtn: 'प्रमाणीकरणका लागि पठाउनुहोस्',
        resolutionSubmitted: 'समाधान प्रशासक प्रमाणीकरणका लागि पठाइयो।',
        awaitingAdminBanner: 'समाधान पठाइसकिएको छ — प्रशासकको प्रमाणीकरण समीक्षाको प्रतीक्षामा।',
        returnedBanner: 'प्रशासकले थप कामका लागि फिर्ता पठाएका छन्। कृपया तलको आन्तरिक प्रतिक्रिया हेर्नुहोस्।',
        closedBanner: 'यो गुनासो बन्द भइसकेको छ र परिवर्तन गर्न मिल्दैन।',
      },
      scopeBadgeLabel: 'अधिकृत कार्यक्षेत्र',
      noScopeAssigned: 'कुनै वडा/विभाग कार्यक्षेत्र तोकिएको छैन',
    },
    resolutionStatuses: {
      none: 'पेश नभएको',
      pending_verification: 'प्रमाणीकरण बाँकी',
      approved: 'प्रमाणित',
      returned: 'पुनः कार्यका लागि फिर्ता',
    },
    errors: {
      unconfigured: 'Supabase सेटअप गरिएको छैन। VITE_SUPABASE_URL र VITE_SUPABASE_ANON_KEY थप्नुहोस्।',
      unauthorized: 'तपाईंलाई यो कार्य गर्ने अनुमति छैन।',
      validation: 'कृपया विवरण जाँच गरेर पुनः प्रयास गर्नुहोस्।',
      not_found: 'मागिएको अभिलेख फेला परेन।',
      inactive_officer: 'निष्क्रिय वा स्वीकृति बाँकी अधिकृतलाई गुनासो तोक्न मिल्दैन।',
      out_of_scope: 'यी अधिकृत यस गुनासोको वडा वा विभागका लागि अधिकृत छैनन्।',
      reason_required: 'यस कार्यका लागि स्पष्ट कारण अनिवार्य छ।',
      conflict: 'यस्तो अभिलेख पहिले नै अवस्थित छ।',
      network: 'नेटवर्क त्रुटि। इन्टरनेट जाँच गरी पुनः प्रयास गर्नुहोस्।',
      upload_failed: 'तस्बिर अपलोड असफल भयो। अर्को फाइल प्रयास गर्नुहोस्।',
      generic: 'अनुरोध पूरा हुन सकेन। पुनः प्रयास गर्नुहोस्।',
    },
    common: {
      loading: 'लोड हुँदैछ...',
      retry: 'पुनः प्रयास गर्नुहोस्',
      submitting: 'सुरक्षित हुँदैछ...',
      wardPrefix: 'वडा',
      refresh: 'रिफ्रेस',
    },
  },
};
