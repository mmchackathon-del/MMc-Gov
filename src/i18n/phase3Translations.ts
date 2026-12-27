import type { Language } from '../types/civic';
import type { ComplaintStatus, UserRole } from '../types/phase3';

export interface Phase3Translations {
  roles: Record<UserRole, string>;
  statuses: Record<ComplaintStatus, string>;
  nav: {
    login: string;
    register: string;
    dashboard: string;
    officerPanel: string;
    adminPanel: string;
    profile: string;
    logout: string;
    accountMenu: string;
  };
  unconfiguredBanner: {
    title: string;
    body: string;
    envHint: string;
    backHome: string;
  };
  authErrors: Record<
    | 'invalid_credentials'
    | 'email_not_confirmed'
    | 'email_taken'
    | 'weak_password'
    | 'rate_limited'
    | 'network_error'
    | 'session_expired'
    | 'oauth_unavailable'
    | 'unconfigured'
    | 'profile_missing'
    | 'profile_invalid'
    | 'account_inactive'
    | 'generic',
    string
  >;
  validation: {
    fullNameRequired: string;
    fullNameTooShort: string;
    fullNameTooLong: string;
    emailRequired: string;
    emailInvalid: string;
    passwordRequired: string;
    passwordTooShort: string;
    passwordMismatch: string;
    phoneInvalid: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    googleBtn: string;
    orDivider: string;
    forgotLink: string;
    noAccountPrompt: string;
    registerLink: string;
    guestNote: string;
  };
  register: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordHint: string;
    confirmPasswordLabel: string;
    submitBtn: string;
    submittingBtn: string;
    googleBtn: string;
    orDivider: string;
    haveAccountPrompt: string;
    loginLink: string;
    roleNotice: string;
    successTitle: string;
    successBody: string;
    goToLoginBtn: string;
  };
  forgotPassword: {
    title: string;
    subtitle: string;
    emailLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successBody: string;
    backToLogin: string;
  };
  resetPassword: {
    title: string;
    subtitle: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successBody: string;
    goToDashboard: string;
    invalidSessionNote: string;
  };
  guard: {
    loadingText: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    signInBtn: string;
    registerBtn: string;
    forbiddenTitle: string;
    forbiddenBody: string;
    goHomeBtn: string;
    goToMyDashboardBtn: string;
    profileErrorTitle: string;
    profileErrorBody: string;
    retryBtn: string;
    sessionExpiredTitle: string;
    sessionExpiredBody: string;
  };
  dashboard: {
    welcomePrefix: string;
    subtitle: string;
    newComplaintBtn: string;
    editProfileBtn: string;
    metrics: {
      total: string;
      submitted: string;
      underReview: string;
      inProgress: string;
      resolved: string;
    };
    recentHeading: string;
    emptyTitle: string;
    emptyBody: string;
    loadError: string;
    retryBtn: string;
    viewDetailsBtn: string;
    municipalDisclaimer: string;
    loadMoreBtn: string;
    trackingIdLabel: string;
    wardPrefix: string;
    updatedLabel: string;
  };
  complaintForm: {
    pageTitle: string;
    pageSubtitle: string;
    backToDashboard: string;
    disclaimer: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    wardLabel: string;
    wardPlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    coordsTitle: string;
    coordsHint: string;
    clearPinBtn: string;
    selectedCoordsLabel: string;
    photosLabel: string;
    photosHint: string;
    removePhoto: string;
    submitBtn: string;
    submittingBtn: string;
    cancelBtn: string;
    successTitle: string;
    successSubtitle: string;
    generatedIdLabel: string;
    partialUploadWarning: string;
    viewDetailsBtn: string;
    submitAnotherBtn: string;
    errors: {
      titleRequired: string;
      titleTooShort: string;
      titleTooLong: string;
      wardInvalid: string;
      locationRequired: string;
      locationTooShort: string;
      descriptionRequired: string;
      descriptionTooShort: string;
      descriptionTooLong: string;
      coordinatesInvalid: string;
      photoInvalidType: string;
      photoTooLarge: string;
      photoEmpty: string;
      photoLimit: string;
      submitFailed: string;
      unauthorized: string;
      network: string;
    };
  };
  complaintDetail: {
    backToDashboard: string;
    loading: string;
    notFoundTitle: string;
    notFoundBody: string;
    trackingIdLabel: string;
    categoryLabel: string;
    wardLabel: string;
    locationLabel: string;
    submittedLabel: string;
    updatedLabel: string;
    descriptionHeading: string;
    latestUpdateHeading: string;
    timelineHeading: string;
    attachmentsHeading: string;
    noAttachments: string;
    privateEvidenceNote: string;
    coordinatesLabel: string;
    citizenImmutableNote: string;
    openPhoto: string;
    noUpdates: string;
    municipalDisclaimer: string;
  };
  profile: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    emailLabel: string;
    emailReadonlyNote: string;
    phoneLabel: string;
    phonePlaceholder: string;
    roleLabel: string;
    roleReadonlyNote: string;
    assignedWardLabel: string;
    departmentLabel: string;
    saveBtn: string;
    savingBtn: string;
    savedMessage: string;
    saveFailed: string;
    backBtn: string;
  };
  officerPlaceholder: {
    badge: string;
    title: string;
    subtitle: string;
    assignedWardLabel: string;
    departmentLabel: string;
    unassignedNote: string;
    phaseNoticeTitle: string;
    phaseNoticeBody: string;
    plannedItems: string[];
    editProfileBtn: string;
    backHomeBtn: string;
  };
  adminPlaceholder: {
    badge: string;
    title: string;
    subtitle: string;
    phaseNoticeTitle: string;
    phaseNoticeBody: string;
    plannedItems: string[];
    citizenViewBtn: string;
    editProfileBtn: string;
    backHomeBtn: string;
  };
  reportModalAuthNotice: {
    title: string;
    body: string;
    signInBtn: string;
    registerBtn: string;
    tryDemoBtn: string;
    demoToggleBack: string;
    accountReadyBanner: string;
    openFullFormBtn: string;
  };
}

export const PHASE3_TRANSLATIONS: Record<Language, Phase3Translations> = {
  en: {
    roles: {
      guest: 'Guest',
      citizen: 'Citizen',
      officer: 'Officer',
      admin: 'Admin',
    },
    statuses: {
      submitted: 'Submitted',
      under_review: 'Under Review',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
    },
    nav: {
      login: 'Log in',
      register: 'Register',
      dashboard: 'My Dashboard',
      officerPanel: 'Officer View',
      adminPanel: 'Admin View',
      profile: 'Profile',
      logout: 'Log out',
      accountMenu: 'Account',
    },
    unconfiguredBanner: {
      title: 'Supabase is not configured in this environment',
      body: 'Public browsing continues to work normally. Authentication, profile loading, and persistent citizen complaints require connecting your Supabase project first.',
      envHint: 'Required environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (public anon key only). Apply the SQL migrations in supabase/migrations/ before signing in.',
      backHome: 'Browse Public Site',
    },
    authErrors: {
      invalid_credentials: 'Incorrect email address or password. Please check and try again.',
      email_not_confirmed: 'Please confirm your email address using the link sent to your inbox before signing in.',
      email_taken: 'An account with this email already exists. Try signing in or resetting your password.',
      weak_password: 'Please choose a stronger password with at least 8 characters.',
      rate_limited: 'Too many attempts. Please wait a moment and try again.',
      network_error: 'Unable to reach authentication service. Check your connection and try again.',
      session_expired: 'Your session has expired. Please sign in again to continue.',
      oauth_unavailable: 'Google sign-in is not currently enabled in the connected Supabase project.',
      unconfigured: 'Authentication requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to be configured.',
      profile_missing: 'Your account signed in, but your profile record was not found in the database.',
      profile_invalid: 'Your profile record could not be verified safely. Please contact the platform administrator.',
      account_inactive: 'Your account is pending approval or currently inactive. Please contact the platform administrator.',
      generic: 'We could not complete this request right now. Please try again.',
    },
    validation: {
      fullNameRequired: 'Please enter your full name.',
      fullNameTooShort: 'Full name must be at least 2 characters.',
      fullNameTooLong: 'Full name must be 120 characters or fewer.',
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address.',
      passwordRequired: 'Please enter your password.',
      passwordTooShort: 'Password must be at least 8 characters.',
      passwordMismatch: 'Passwords do not match.',
      phoneInvalid: 'Please enter a valid phone number (7–25 digits/symbols).',
    },
    login: {
      title: 'Sign in to Hamro Butwal',
      subtitle: 'Access your citizen dashboard, submit persistent complaints, and follow status updates.',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      submitBtn: 'Sign in',
      submittingBtn: 'Signing in…',
      googleBtn: 'Continue with Google',
      orDivider: 'or',
      forgotLink: 'Forgot password?',
      noAccountPrompt: 'New to Hamro Butwal?',
      registerLink: 'Create a citizen account',
      guestNote: 'You do not need an account to browse public city guides, services, maps, or news.',
    },
    register: {
      title: 'Create Citizen Account',
      subtitle: 'Register to submit complaints, upload optional photographs, and track progress privately.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'e.g. Sita Sharma',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordHint: 'Use at least 8 characters.',
      confirmPasswordLabel: 'Confirm password',
      submitBtn: 'Create account',
      submittingBtn: 'Creating account…',
      googleBtn: 'Continue with Google',
      orDivider: 'or',
      haveAccountPrompt: 'Already have an account?',
      loginLink: 'Sign in',
      roleNotice: 'All self-registered accounts are created strictly as Citizen accounts. Officer and Admin access can only be granted by an administrator in the database.',
      successTitle: 'Registration submitted',
      successBody: 'If email confirmation is enabled, please check your inbox and open the verification link before signing in.',
      goToLoginBtn: 'Go to Sign in',
    },
    forgotPassword: {
      title: 'Reset your password',
      subtitle: 'Enter the email address for your account and we will send a password recovery link.',
      emailLabel: 'Email address',
      submitBtn: 'Send reset link',
      submittingBtn: 'Sending…',
      successTitle: 'Check your email',
      successBody: 'If an account matches that email address, a password reset link has been sent.',
      backToLogin: 'Back to Sign in',
    },
    resetPassword: {
      title: 'Set a new password',
      subtitle: 'Choose a new password with at least 8 characters for your account.',
      newPasswordLabel: 'New password',
      confirmPasswordLabel: 'Confirm new password',
      submitBtn: 'Update password',
      submittingBtn: 'Updating…',
      successTitle: 'Password updated',
      successBody: 'Your password has been updated securely.',
      goToDashboard: 'Continue to account',
      invalidSessionNote: 'Open this page from the password reset link sent to your email if you see a session error.',
    },
    guard: {
      loadingText: 'Checking your session and profile…',
      signInRequiredTitle: 'Sign in required',
      signInRequiredBody: 'This page is reserved for signed-in users. Guests can browse all public civic information freely without an account.',
      signInBtn: 'Sign in',
      registerBtn: 'Create account',
      forbiddenTitle: 'Access restricted',
      forbiddenBody: 'Your current account role does not have permission to open this workspace.',
      goHomeBtn: 'Return Home',
      goToMyDashboardBtn: 'Open my workspace',
      profileErrorTitle: 'Could not verify your profile',
      profileErrorBody: 'We could not load a valid profile and role from the database. For security, no elevated role is assumed.',
      retryBtn: 'Try again',
      sessionExpiredTitle: 'Session expired',
      sessionExpiredBody: 'Your authentication session is no longer valid. Please sign in again.',
    },
    dashboard: {
      welcomePrefix: 'Welcome,',
      subtitle: 'Track complaints submitted from your account across Butwal wards 1–19.',
      newComplaintBtn: 'Submit New Complaint',
      editProfileBtn: 'Edit Profile',
      metrics: {
        total: 'Total',
        submitted: 'Submitted',
        underReview: 'Under Review',
        inProgress: 'In Progress',
        resolved: 'Resolved',
      },
      recentHeading: 'Your Complaints',
      emptyTitle: 'No complaints submitted yet',
      emptyBody: 'Submit your first civic problem report with ward, location, description, and optional photos.',
      loadError: 'We could not load your complaints right now. Please try again.',
      retryBtn: 'Retry',
      viewDetailsBtn: 'View Timeline',
      municipalDisclaimer: 'Hamro Butwal is an independent civic platform. Submitting a complaint here does not guarantee official filing with Butwal Sub-Metropolitan City unless an authorized integration exists.',
      loadMoreBtn: 'Load more',
      trackingIdLabel: 'Tracking ID',
      wardPrefix: 'Ward',
      updatedLabel: 'Updated',
    },
    complaintForm: {
      pageTitle: 'Submit a Complaint',
      pageSubtitle: 'Provide clear location details and optional photo evidence. Your complaint will be saved securely with a unique tracking ID.',
      backToDashboard: 'Back to Dashboard',
      disclaimer: 'Independent Civic Platform: Submissions are stored in Hamro Butwal’s database and are NOT officially transmitted to Butwal Sub-Metropolitan City unless an authorized integration is established.',
      titleLabel: 'Complaint title',
      titlePlaceholder: 'e.g. Damaged drainage slab near Milanchowk crossing',
      categoryLabel: 'Category',
      wardLabel: 'Ward (1–19)',
      wardPlaceholder: 'Select ward',
      locationLabel: 'Location or landmark description',
      locationPlaceholder: 'e.g. East side of Siddhartha Highway near Milanchowk bus bay',
      descriptionLabel: 'Detailed description',
      descriptionPlaceholder: 'Describe what happened, how long it has been an issue, and any immediate safety risks.',
      coordsTitle: 'Optional map pin (Butwal area)',
      coordsHint: 'Click on the map to attach approximate coordinates, or leave blank.',
      clearPinBtn: 'Clear pin',
      selectedCoordsLabel: 'Selected coordinates',
      photosLabel: 'Optional photographs (up to 4)',
      photosHint: 'JPEG, PNG, or WebP only · max 5 MB per photo · stored privately.',
      removePhoto: 'Remove photo',
      submitBtn: 'Submit Complaint',
      submittingBtn: 'Submitting securely…',
      cancelBtn: 'Cancel',
      successTitle: 'Complaint saved successfully',
      successSubtitle: 'Keep this tracking ID to monitor updates in your dashboard.',
      generatedIdLabel: 'Unique Tracking ID',
      partialUploadWarning: 'Your complaint was saved, but some attachments could not be uploaded:',
      viewDetailsBtn: 'View Complaint Details',
      submitAnotherBtn: 'Submit Another',
      errors: {
        titleRequired: 'Please enter a complaint title.',
        titleTooShort: 'Title must be at least 6 characters.',
        titleTooLong: 'Title must be 160 characters or fewer.',
        wardInvalid: 'Please select a ward between 1 and 19.',
        locationRequired: 'Please enter a location or nearby landmark.',
        locationTooShort: 'Location description must be at least 3 characters.',
        descriptionRequired: 'Please describe the problem.',
        descriptionTooShort: 'Please provide at least 15 characters of detail.',
        descriptionTooLong: 'Description must be 3,000 characters or fewer.',
        coordinatesInvalid: 'Selected coordinates must fall within the Butwal area.',
        photoInvalidType: 'Only JPEG, PNG, and WebP images are allowed.',
        photoTooLarge: 'Each photo must be 5 MB or smaller.',
        photoEmpty: 'The selected file is empty.',
        photoLimit: 'You can attach up to 4 photos per complaint.',
        submitFailed: 'Could not save your complaint. Your entries have been kept—please try again.',
        unauthorized: 'Your account is not authorized to perform this action. Please sign in again.',
        network: 'Network error while saving your complaint. Your form data is preserved.',
      },
    },
    complaintDetail: {
      backToDashboard: 'Back to Dashboard',
      loading: 'Loading complaint timeline…',
      notFoundTitle: 'Complaint not found',
      notFoundBody: 'No complaint with this tracking ID was found, or you do not have permission to view it.',
      trackingIdLabel: 'Tracking ID',
      categoryLabel: 'Category',
      wardLabel: 'Ward',
      locationLabel: 'Location',
      submittedLabel: 'Submitted',
      updatedLabel: 'Last updated',
      descriptionHeading: 'Complaint Description',
      latestUpdateHeading: 'Latest Update',
      timelineHeading: 'Status History',
      attachmentsHeading: 'Private Evidence Attachments',
      noAttachments: 'No photographs were attached to this complaint.',
      privateEvidenceNote: 'Photos are served via short-lived private signed URLs only to the complaint owner, assigned officer, or admin.',
      coordinatesLabel: 'Pinned Coordinates',
      citizenImmutableNote: 'Official complaint status can only be updated by authorized assigned officers or administrators.',
      openPhoto: 'Open full photo',
      noUpdates: 'No status history records yet.',
      municipalDisclaimer: 'Saved in Hamro Butwal — not verified as an official municipal filing.',
    },
    profile: {
      title: 'Profile Settings',
      subtitle: 'Manage your contact details. Account roles and assignments are controlled strictly by the database.',
      fullNameLabel: 'Full name',
      emailLabel: 'Email address',
      emailReadonlyNote: 'Email cannot be edited from this form.',
      phoneLabel: 'Phone number (optional)',
      phonePlaceholder: 'e.g. +977 98XXXXXXXX',
      roleLabel: 'Account role',
      roleReadonlyNote: 'Roles are read from the database and cannot be modified by users.',
      assignedWardLabel: 'Assigned ward',
      departmentLabel: 'Department',
      saveBtn: 'Save changes',
      savingBtn: 'Saving…',
      savedMessage: 'Profile updated successfully.',
      saveFailed: 'Could not update your profile. Please check your details and try again.',
      backBtn: 'Back',
    },
    officerPlaceholder: {
      badge: 'Role Verified: Officer',
      title: 'Officer Workspace (Phase 3 Foundation)',
      subtitle: 'Role-based access and database assignment scoping are configured. Full complaint management controls arrive in Phase 4.',
      assignedWardLabel: 'Assigned ward',
      departmentLabel: 'Department',
      unassignedNote: 'No specific ward or department scope assigned yet.',
      phaseNoticeTitle: 'Not included in Phase 3',
      phaseNoticeBody: 'No placeholder management buttons are displayed here to avoid non-functional controls. Assigned complaint queues, status transitions, and resolution workflows will be introduced in Phase 4.',
      plannedItems: [
        'View only complaints explicitly assigned to this officer account',
        'Post verified status updates and progress notes to complaint timelines',
        'View private complaint photo attachments via signed URLs',
      ],
      editProfileBtn: 'Edit Profile',
      backHomeBtn: 'Browse Public Site',
    },
    adminPlaceholder: {
      badge: 'Role Verified: Admin',
      title: 'Admin Workspace (Phase 3 Foundation)',
      subtitle: 'Database role verification and Row Level Security foundations are in place. Full administration tooling arrives in Phase 4.',
      phaseNoticeTitle: 'Not included in Phase 3',
      phaseNoticeBody: 'Management controls are intentionally omitted until Phase 4 so every visible action works end-to-end. Role promotions and officer assignments currently happen securely through Supabase SQL/Admin tools.',
      plannedItems: [
        'Review citywide complaints and assign them to Officers by ward or department',
        'Approve Officer accounts and inspect audit logs for role & status changes',
        'Publish verified municipal notices and public-approved complaint summaries',
      ],
      citizenViewBtn: 'Open Citizen View',
      editProfileBtn: 'Edit Profile',
      backHomeBtn: 'Browse Public Site',
    },
    reportModalAuthNotice: {
      title: 'Sign in to save a persistent complaint',
      body: 'Account-owned complaints with unique tracking IDs and private photo evidence require a Citizen account.',
      signInBtn: 'Sign in',
      registerBtn: 'Create Citizen Account',
      tryDemoBtn: 'Or try non-persistent local demo',
      demoToggleBack: 'Back to account notice',
      accountReadyBanner: 'Signed in — submit a persistent complaint saved in Supabase with photo uploads and timeline tracking.',
      openFullFormBtn: 'Open Full Complaint Form',
    },
  },
  ne: {
    roles: {
      guest: 'अतिथि',
      citizen: 'नागरिक',
      officer: 'अधिकृत',
      admin: 'प्रशासक',
    },
    statuses: {
      submitted: 'पेश गरिएको',
      under_review: 'समीक्षामा',
      assigned: 'खटाइएको',
      in_progress: 'प्रगतिमा',
      resolved: 'समाधान भयो',
      rejected: 'अस्वीकृत',
    },
    nav: {
      login: 'लगइन',
      register: 'दर्ता',
      dashboard: 'मेरो ड्यासबोर्ड',
      officerPanel: 'अधिकृत कक्ष',
      adminPanel: 'प्रशासक कक्ष',
      profile: 'प्रोफाइल',
      logout: 'लगआउट',
      accountMenu: 'खाता',
    },
    unconfiguredBanner: {
      title: 'यो वातावरणमा Supabase जडान गरिएको छैन',
      body: 'सार्वजनिक पृष्ठहरू सामान्य रूपमा चल्छन्। लगइन, प्रोफाइल लोड र स्थायी नागरिक गुनासो पेश गर्न पहिले Supabase प्रोजेक्ट कन्फिगर गर्नुपर्छ।',
      envHint: 'आवश्यक वातावरण चलहरू: VITE_SUPABASE_URL र VITE_SUPABASE_ANON_KEY। लगइन अघि supabase/migrations/ का SQL माइग्रेसनहरू लागू गर्नुहोस्।',
      backHome: 'सार्वजनिक साइट हेर्नुहोस्',
    },
    authErrors: {
      invalid_credentials: 'इमेल वा पासवर्ड मिलेन। कृपया पुन: जाँच गरी प्रयास गर्नुहोस्।',
      email_not_confirmed: 'कृपया लगइन गर्नुअघि इमेलमा आएको लिङ्कबाट खाता प्रमाणीकरण गर्नुहोस्।',
      email_taken: 'यो इमेलबाट पहिले नै खाता बनिसकेको छ। लगइन वा पासवर्ड रिसेट प्रयास गर्नुहोस्।',
      weak_password: 'कृपया कम्तीमा ८ अक्षरको बलियो पासवर्ड छान्नुहोस्।',
      rate_limited: 'धेरै पटक प्रयास गरियो। कृपया केही समय पर्खेर पुन: प्रयास गर्नुहोस्।',
      network_error: 'प्रमाणीकरण सेवामा जोडिन सकिएन। इन्टरनेट जाँच गरी पुन: प्रयास गर्नुहोस्।',
      session_expired: 'तपाईंको सत्र समाप्त भयो। कृपया फेरि लगइन गर्नुहोस्।',
      oauth_unavailable: 'जोडिएको Supabase प्रोजेक्टमा Google लगइन हाल सक्रिय छैन।',
      unconfigured: 'प्रमाणीकरणका लागि VITE_SUPABASE_URL र VITE_SUPABASE_ANON_KEY कन्फिगर हुनुपर्छ।',
      profile_missing: 'तपाईंको खाता लगइन भयो, तर डाटाबेसमा प्रोफाइल फेला परेन।',
      profile_invalid: 'तपाईंको प्रोफाइल सुरक्षित रूपमा प्रमाणित गर्न सकिएन। कृपया प्रशासकलाई सम्पर्क गर्नुहोस्।',
      account_inactive: 'तपाईंको खाता स्वीकृतिको प्रतीक्षामा छ वा हाल निष्क्रिय छ। कृपया प्रशासकलाई सम्पर्क गर्नुहोस्।',
      generic: 'यो अनुरोध अहिले पूरा गर्न सकिएन। कृपया पुन: प्रयास गर्नुहोस्।',
    },
    validation: {
      fullNameRequired: 'कृपया पूरा नाम लेख्नुहोस्।',
      fullNameTooShort: 'नाम कम्तीमा २ अक्षरको हुनुपर्छ।',
      fullNameTooLong: 'नाम १२० अक्षर वा कम हुनुपर्छ।',
      emailRequired: 'कृपया इमेल ठेगाना लेख्नुहोस्।',
      emailInvalid: 'कृपया मान्य इमेल ठेगाना लेख्नुहोस्।',
      passwordRequired: 'कृपया पासवर्ड लेख्नुहोस्।',
      passwordTooShort: 'पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ।',
      passwordMismatch: 'दुवै पासवर्ड मिलेनन्।',
      phoneInvalid: 'कृपया मान्य फोन नम्बर लेख्नुहोस्।',
    },
    login: {
      title: 'हाम्रो बुटवलमा लगइन गर्नुहोस्',
      subtitle: 'आफ्नो नागरिक ड्यासबोर्ड हेर्न, स्थायी गुनासो दर्ता गर्न र स्थिति ट्र्याक गर्न लगइन गर्नुहोस्।',
      emailLabel: 'इमेल ठेगाना',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'पासवर्ड लेख्नुहोस्',
      submitBtn: 'लगइन गर्नुहोस्',
      submittingBtn: 'लगइन हुँदैछ…',
      googleBtn: 'Google बाट जारी राख्नुहोस्',
      orDivider: 'वा',
      forgotLink: 'पासवर्ड बिर्सनुभयो?',
      noAccountPrompt: 'नयाँ प्रयोगकर्ता हुनुहुन्छ?',
      registerLink: 'नागरिक खाता बनाउनुहोस्',
      guestNote: 'सार्वजनिक सेवा, नक्सा वा समाचार हेर्न खाता आवश्यक पर्दैन।',
    },
    register: {
      title: 'नागरिक खाता दर्ता',
      subtitle: 'गुनासो पेश गर्न, तस्वीर संलग्न गर्न र गोप्य रूपमा प्रगति हेर्न दर्ता गर्नुहोस्।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'जस्तै: सीता शर्मा',
      emailLabel: 'इमेल ठेगाना',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'पासवर्ड',
      passwordHint: 'कम्तीमा ८ अक्षर प्रयोग गर्नुहोस्।',
      confirmPasswordLabel: 'पासवर्ड पुष्टि गर्नुहोस्',
      submitBtn: 'खाता बनाउनुहोस्',
      submittingBtn: 'खाता बन्दैछ…',
      googleBtn: 'Google बाट जारी राख्नुहोस्',
      orDivider: 'वा',
      haveAccountPrompt: 'पहिले नै खाता छ?',
      loginLink: 'लगइन गर्नुहोस्',
      roleNotice: 'दर्ता गरिएका सबै खाताहरू अनिवार्य रूपमा नागरिक भूमिकामा बन्छन्। अधिकृत र प्रशासक भूमिका डाटाबेस प्रशासकले मात्र दिन सक्छन्।',
      successTitle: 'दर्ता अनुरोध सफल',
      successBody: 'इमेल प्रमाणीकरण सक्रिय छ भने कृपया इनबक्सको लिङ्क खोलेर मात्र लगइन गर्नुहोस्।',
      goToLoginBtn: 'लगइन पृष्ठमा जानुहोस्',
    },
    forgotPassword: {
      title: 'पासवर्ड रिसेट गर्नुहोस्',
      subtitle: 'आफ्नो खाताको इमेल लेख्नुहोस्, हामी रिसेट लिङ्क पठाउनेछौं।',
      emailLabel: 'इमेल ठेगाना',
      submitBtn: 'रिसेट लिङ्क पठाउनुहोस्',
      submittingBtn: 'पठाइँदैछ…',
      successTitle: 'इमेल जाँच गर्नुहोस्',
      successBody: 'उक्त इमेलसँग मिल्ने खाता भएमा पासवर्ड रिसेट लिङ्क पठाइएको छ।',
      backToLogin: 'लगइनमा फर्कनुहोस्',
    },
    resetPassword: {
      title: 'नयाँ पासवर्ड राख्नुहोस्',
      subtitle: 'कम्तीमा ८ अक्षरको नयाँ पासवर्ड छान्नुहोस्।',
      newPasswordLabel: 'नयाँ पासवर्ड',
      confirmPasswordLabel: 'नयाँ पासवर्ड पुष्टि गर्नुहोस्',
      submitBtn: 'पासवर्ड अपडेट गर्नुहोस्',
      submittingBtn: 'अपडेट हुँदैछ…',
      successTitle: 'पासवर्ड परिवर्तन भयो',
      successBody: 'तपाईंको पासवर्ड सुरक्षित रूपमा अपडेट भयो।',
      goToDashboard: 'खातामा जानुहोस्',
      invalidSessionNote: 'सत्र त्रुटि देखिएमा इमेलमा आएको रिसेट लिङ्कबाट यो पृष्ठ खोल्नुहोस्।',
    },
    guard: {
      loadingText: 'सत्र र प्रोफाइल जाँच हुँदैछ…',
      signInRequiredTitle: 'लगइन आवश्यक छ',
      signInRequiredBody: 'यो पृष्ठ लगइन गरेका प्रयोगकर्ताका लागि मात्र हो। अतिथिले सबै सार्वजनिक जानकारी नि:शुल्क हेर्न सक्नुहुन्छ।',
      signInBtn: 'लगइन',
      registerBtn: 'खाता बनाउनुहोस्',
      forbiddenTitle: 'पहुँच सीमित छ',
      forbiddenBody: 'तपाईंको हालको भूमिकाले यो पृष्ठ खोल्ने अनुमति पाएको छैन।',
      goHomeBtn: 'गृहपृष्ठमा फर्कनुहोस्',
      goToMyDashboardBtn: 'मेरो कक्ष खोल्नुहोस्',
      profileErrorTitle: 'प्रोफाइल प्रमाणित गर्न सकिएन',
      profileErrorBody: 'डाटाबेसबाट मान्य प्रोफाइल र भूमिका लोड हुन सकेन। सुरक्षाका लागि कुनै उच्च भूमिका मानिँदैन।',
      retryBtn: 'पुन: प्रयास गर्नुहोस्',
      sessionExpiredTitle: 'सत्र समाप्त भयो',
      sessionExpiredBody: 'तपाईंको सत्र मान्य छैन। कृपया फेरि लगइन गर्नुहोस्।',
    },
    dashboard: {
      welcomePrefix: 'स्वागत छ,',
      subtitle: 'बुटवलका वडा १–१९ बाट तपाईंले पेश गरेका गुनासोहरू यहाँबाट ट्र्याक गर्नुहोस्।',
      newComplaintBtn: 'नयाँ गुनासो पेश गर्नुहोस्',
      editProfileBtn: 'प्रोफाइल सम्पादन',
      metrics: {
        total: 'जम्मा',
        submitted: 'पेश गरिएको',
        underReview: 'समीक्षामा',
        inProgress: 'प्रगतिमा',
        resolved: 'समाधान',
      },
      recentHeading: 'तपाईंका गुनासोहरू',
      emptyTitle: 'अहिलेसम्म कुनै गुनासो छैन',
      emptyBody: 'वडा, स्थान, विवरण र ऐच्छिक तस्वीर सहित पहिलो गुनासो दर्ता गर्नुहोस्।',
      loadError: 'तपाईंका गुनासोहरू लोड गर्न सकिएन। कृपया पुन: प्रयास गर्नुहोस्।',
      retryBtn: 'पुन: प्रयास',
      viewDetailsBtn: 'समयरेखा हेर्नुहोस्',
      municipalDisclaimer: 'हाम्रो बुटवल एक स्वतन्त्र नागरिक प्लेटफर्म हो। आधिकारिक सरकारी एकीकरण नभएसम्म यहाँ पेश गरिएका गुनासो बुटवल उपमहानगरमा स्वतः दर्ता भएको मानिँदैन।',
      loadMoreBtn: 'थप लोड गर्नुहोस्',
      trackingIdLabel: 'ट्र्याकिङ आईडी',
      wardPrefix: 'वडा',
      updatedLabel: 'अद्यावधिक',
    },
    complaintForm: {
      pageTitle: 'गुनासो पेश गर्नुहोस्',
      pageSubtitle: 'स्पष्ट स्थान र ऐच्छिक तस्वीर संलग्न गर्नुहोस्। सुरक्षित रूपमा अद्वितीय ट्र्याकिङ आईडी प्राप्त हुन्छ।',
      backToDashboard: 'ड्यासबोर्डमा फर्कनुहोस्',
      disclaimer: 'स्वतन्त्र नागरिक प्लेटफर्म: यो गुनासो हाम्रो बुटवलको डाटाबेसमा सुरक्षित हुन्छ; आधिकारिक एकीकरण बिना बुटवल उपमहानगरपालिकामा पठाइएको होइन।',
      titleLabel: 'गुनासोको शीर्षक',
      titlePlaceholder: 'जस्तै: मिलनचोक नजिक ढलको ढकनी फुटेको',
      categoryLabel: 'श्रेणी',
      wardLabel: 'वडा (१–१९)',
      wardPlaceholder: 'वडा छान्नुहोस्',
      locationLabel: 'स्थान वा चोकको विवरण',
      locationPlaceholder: 'जस्तै: मिलनचोक बस स्टप नजिक पूर्वतर्फ',
      descriptionLabel: 'विस्तृत विवरण',
      descriptionPlaceholder: 'समस्या कहिलेदेखि छ र कस्तो जोखिम छ भन्ने स्पष्ट लेख्नुहोस्।',
      coordsTitle: 'ऐच्छिक नक्सा स्थान (बुटवल क्षेत्र)',
      coordsHint: 'अनुमानित स्थान छान्न नक्सामा क्लिक गर्नुहोस् वा खाली छोड्नुहोस्।',
      clearPinBtn: 'स्थान हटाउनुहोस्',
      selectedCoordsLabel: 'छानिएको स्थान',
      photosLabel: 'ऐच्छिक तस्वीरहरू (अधिकतम ४)',
      photosHint: 'JPEG, PNG वा WebP मात्र · प्रति तस्वीर अधिकतम ५ MB · गोप्य भण्डारण।',
      removePhoto: 'तस्वीर हटाउनुहोस्',
      submitBtn: 'गुनासो पेश गर्नुहोस्',
      submittingBtn: 'सुरक्षित हुँदैछ…',
      cancelBtn: 'रद्द गर्नुहोस्',
      successTitle: 'गुनासो सुरक्षित रूपमा दर्ता भयो',
      successSubtitle: 'स्थिति हेर्न यो ट्र्याकिङ आईडी सुरक्षित राख्नुहोस्।',
      generatedIdLabel: 'अद्वितीय ट्र्याकिङ आईडी',
      partialUploadWarning: 'गुनासो सुरक्षित भयो, तर केही तस्वीर अपलोड हुन सकेनन्:',
      viewDetailsBtn: 'गुनासो विवरण हेर्नुहोस्',
      submitAnotherBtn: 'अर्को गुनासो पेश गर्नुहोस्',
      errors: {
        titleRequired: 'कृपया शीर्षक लेख्नुहोस्।',
        titleTooShort: 'शीर्षक कम्तीमा ६ अक्षरको हुनुपर्छ।',
        titleTooLong: 'शीर्षक १६० अक्षर वा कम हुनुपर्छ।',
        wardInvalid: 'कृपया १ देखि १९ भित्रको वडा छान्नुहोस्।',
        locationRequired: 'कृपया स्थान वा चिनिने ठाउँ लेख्नुहोस्।',
        locationTooShort: 'स्थान कम्तीमा ३ अक्षरको हुनुपर्छ।',
        descriptionRequired: 'कृपया समस्याको विवरण लेख्नुहोस्।',
        descriptionTooShort: 'कम्तीमा १५ अक्षरको विवरण लेख्नुहोस्।',
        descriptionTooLong: 'विवरण ३,००० अक्षर वा कम हुनुपर्छ।',
        coordinatesInvalid: 'छानिएको स्थान बुटवल क्षेत्रभित्र हुनुपर्छ।',
        photoInvalidType: 'JPEG, PNG वा WebP तस्वीर मात्र स्वीकार्य छ।',
        photoTooLarge: 'प्रत्येक तस्वीर ५ MB वा कम हुनुपर्छ।',
        photoEmpty: 'छानिएको फाइल खाली छ।',
        photoLimit: 'अधिकतम ४ वटा तस्वीर मात्र संलग्न गर्न सकिन्छ।',
        submitFailed: 'गुनासो सुरक्षित गर्न सकिएन। तपाईंको विवरण सुरक्षित राखिएको छ—पुन: प्रयास गर्नुहोस्।',
        unauthorized: 'यो कार्य गर्न अनुमति छैन। कृपया पुन: लगइन गर्नुहोस्।',
        network: 'नेटवर्क त्रुटि। तपाईंको फारम विवरण सुरक्षित राखिएको छ।',
      },
    },
    complaintDetail: {
      backToDashboard: 'ड्यासबोर्डमा फर्कनुहोस्',
      loading: 'गुनासो विवरण लोड हुँदैछ…',
      notFoundTitle: 'गुनासो फेला परेन',
      notFoundBody: 'यो ट्र्याकिङ आईडीको गुनासो फेला परेन वा हेर्ने अनुमति छैन।',
      trackingIdLabel: 'ट्र्याकिङ आईडी',
      categoryLabel: 'श्रेणी',
      wardLabel: 'वडा',
      locationLabel: 'स्थान',
      submittedLabel: 'पेश गरिएको मिति',
      updatedLabel: 'पछिल्लो अद्यावधिक',
      descriptionHeading: 'गुनासोको विवरण',
      latestUpdateHeading: 'पछिल्लो स्थिति',
      timelineHeading: 'स्थिति इतिहास',
      attachmentsHeading: 'गोप्य प्रमाण तस्वीरहरू',
      noAttachments: 'यो गुनासोमा कुनै तस्वीर संलग्न गरिएको छैन।',
      privateEvidenceNote: 'तस्वीरहरू सीमित समयको गोप्य लिङ्कमार्फत मात्र गुनासोकर्ता, खटाइएका अधिकृत र प्रशासकलाई देखाइन्छ।',
      coordinatesLabel: 'नक्सा स्थान',
      citizenImmutableNote: 'आधिकारिक स्थिति खटाइएका अधिकृत वा प्रशासकले मात्र परिवर्तन गर्न सक्छन्।',
      openPhoto: 'तस्वीर खोल्नुहोस्',
      noUpdates: 'अहिलेसम्म स्थिति इतिहास छैन।',
      municipalDisclaimer: 'हाम्रो बुटवलमा सुरक्षित — आधिकारिक नगरपालिका दर्ता होइन।',
    },
    profile: {
      title: 'प्रोफाइल सेटिङ',
      subtitle: 'आफ्नो सम्पर्क विवरण व्यवस्थापन गर्नुहोस्। भूमिका र जिम्मेवारी डाटाबेसबाट मात्र नियन्त्रित हुन्छन्।',
      fullNameLabel: 'पूरा नाम',
      emailLabel: 'इमेल ठेगाना',
      emailReadonlyNote: 'इमेल यहाँबाट परिवर्तन गर्न सकिँदैन।',
      phoneLabel: 'फोन नम्बर (ऐच्छिक)',
      phonePlaceholder: 'जस्तै: +977 98XXXXXXXX',
      roleLabel: 'खाता भूमिका',
      roleReadonlyNote: 'भूमिका डाटाबेसबाट पढिन्छ र प्रयोगकर्ताले बदल्न सक्दैनन्।',
      assignedWardLabel: 'खटाइएको वडा',
      departmentLabel: 'शाखा / विभाग',
      saveBtn: 'परिवर्तन सुरक्षित गर्नुहोस्',
      savingBtn: 'सुरक्षित हुँदैछ…',
      savedMessage: 'प्रोफाइल सफलतापूर्वक अपडेट भयो।',
      saveFailed: 'प्रोफाइल अपडेट गर्न सकिएन। कृपया विवरण जाँच गर्नुहोस्।',
      backBtn: 'फर्कनुहोस्',
    },
    officerPlaceholder: {
      badge: 'प्रमाणित भूमिका: अधिकृत',
      title: 'अधिकृत कक्ष (चरण ३ आधार)',
      subtitle: 'भूमिका र जिम्मेवारीको सुरक्षा आधार तयार छ। पूर्ण गुनासो व्यवस्थापन चरण ४ मा आउनेछ।',
      assignedWardLabel: 'खटाइएको वडा',
      departmentLabel: 'शाखा / विभाग',
      unassignedNote: 'अहिले कुनै विशेष वडा वा विभाग खटाइएको छैन।',
      phaseNoticeTitle: 'चरण ३ मा समावेश छैन',
      phaseNoticeBody: 'निष्क्रिय बटन नदेखाउन यहाँ नक्कली नियन्त्रणहरू राखिएका छैनन्। खटाइएका गुनासो र समाधान कार्यप्रवाह चरण ४ मा थपिनेछ।',
      plannedItems: [
        'यस अधिकृतलाई खटाइएका गुनासोहरू मात्र हेर्ने',
        'स्थिति अद्यावधिक र प्रगति नोट लेख्ने',
        'गोप्य हस्ताक्षरित लिङ्कमार्फत प्रमाण तस्वीर हेर्ने',
      ],
      editProfileBtn: 'प्रोफाइल सम्पादन',
      backHomeBtn: 'सार्वजनिक साइट हेर्नुहोस्',
    },
    adminPlaceholder: {
      badge: 'प्रमाणित भूमिका: प्रशासक',
      title: 'प्रशासक कक्ष (चरण ३ आधार)',
      subtitle: 'डाटाबेस भूमिका प्रमाणीकरण र सुरक्षा नियमहरू तयार छन्। पूर्ण प्रशासन प्यानल चरण ४ मा आउनेछ।',
      phaseNoticeTitle: 'चरण ३ मा समावेश छैन',
      phaseNoticeBody: 'हरेक देखिने कार्य वास्तविक बनाउन चरण ४ अघि व्यवस्थापन बटनहरू राखिएका छैनन्। भूमिका परिवर्तन हाल Supabase SQL/Admin बाट सुरक्षित रूपमा गरिन्छ।',
      plannedItems: [
        'नगरभरका गुनासो हेर्ने र वडा/विभाग अनुसार अधिकृतलाई खटाउने',
        'अधिकृत खाता स्वीकृति र अडिट लग समीक्षा',
        'प्रमाणित नगर सूचना र सार्वजनिक सारांश प्रकाशन',
      ],
      citizenViewBtn: 'नागरिक दृश्य खोल्नुहोस्',
      editProfileBtn: 'प्रोफाइल सम्पादन',
      backHomeBtn: 'सार्वजनिक साइट हेर्नुहोस्',
    },
    reportModalAuthNotice: {
      title: 'स्थायी गुनासो सुरक्षित गर्न लगइन गर्नुहोस्',
      body: 'अद्वितीय ट्र्याकिङ आईडी र गोप्य तस्वीर सहितको गुनासो पेश गर्न नागरिक खाता आवश्यक पर्छ।',
      signInBtn: 'लगइन गर्नुहोस्',
      registerBtn: 'नागरिक खाता बनाउनुहोस्',
      tryDemoBtn: 'वा अस्थायी स्थानीय नमुना प्रयास गर्नुहोस्',
      demoToggleBack: 'खाता सूचनामा फर्कनुहोस्',
      accountReadyBanner: 'लगइन भएको छ — तस्वीर र समयरेखा सहित Supabase मा स्थायी गुनासो पेश गर्नुहोस्।',
      openFullFormBtn: 'पूर्ण गुनासो फारम खोल्नुहोस्',
    },
  },
};
