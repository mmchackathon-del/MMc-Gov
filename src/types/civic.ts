export type Language = 'en' | 'ne';

export type PublicPageRoute =
  | 'home'
  | 'city'
  | 'services'
  | 'explore'
  | 'civic-connect'
  | 'news'
  | 'development'
  | 'about';

export type PageRoute =
  | PublicPageRoute
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'dashboard'
  | 'complaint-new'
  | 'complaint-detail'
  | 'profile'
  | 'officer'
  | 'admin';

export type IssueCategory =
  | 'roads'
  | 'waste'
  | 'water'
  | 'traffic'
  | 'streetlights'
  | 'drainage'
  | 'infrastructure';

export type IssueStatus =
  | 'pending'
  | 'reported'
  | 'under_review'
  | 'in_progress'
  | 'resolved';

export type MapFilterCategory =
  | 'all'
  | 'roads'
  | 'waste'
  | 'water'
  | 'traffic'
  | 'streetlights'
  | 'infrastructure';

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface Ward {
  number: number;
  label: LocalizedText;
  areaHint: LocalizedText;
  approximateCenter: [number, number];
  chairperson?: string;
  officeAddressNote?: LocalizedText;
  verifiedContact?: string | null;
  servicesSummary?: LocalizedText;
}

export interface Department {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  locationNote: LocalizedText;
  verifiedPhone?: string | null;
  verifiedEmail?: string | null;
  officialUrl?: string;
  officeHours?: LocalizedText;
  isVerified: boolean;
}

export type ServiceCategory =
  | 'government_ward'
  | 'health'
  | 'education'
  | 'environment_waste'
  | 'disaster'
  | 'agriculture'
  | 'employment_business'
  | 'utilities';

export interface ServiceItem {
  id: string;
  title: LocalizedText;
  category: ServiceCategory;
  description: LocalizedText;
  departmentId: string;
  departmentName: LocalizedText;
  eligibility?: LocalizedText;
  requiredDocuments?: LocalizedText[];
  feesNote: LocalizedText;
  procedure: LocalizedText;
  officialUrl?: string;
  verifiedContact?: string | null;
  mapLocationId?: string;
  isDemonstration: boolean;
}

export type FacilityType =
  | 'ward_office'
  | 'municipal_office'
  | 'hospital'
  | 'school'
  | 'park'
  | 'library'
  | 'toilet'
  | 'community'
  | 'emergency'
  | 'waste_site'
  | 'infrastructure'
  | 'environment';

export interface PublicFacility {
  id: string;
  name: LocalizedText;
  type: FacilityType;
  ward: number | null;
  areaLabel: LocalizedText;
  description: LocalizedText;
  approximateCoordinates?: [number, number];
  isVerifiedLocation: boolean;
  isDemonstration: boolean;
}

export interface ComplaintTimelineEvent {
  id: string;
  date: LocalizedText;
  status: IssueStatus;
  department: LocalizedText;
  note: LocalizedText;
}

export interface CivicIssue {
  id: string;
  title: LocalizedText;
  category: IssueCategory;
  ward: number;
  landmark: LocalizedText;
  description: LocalizedText;
  status: IssueStatus;
  reportedAt: LocalizedText;
  updatedAt: LocalizedText;
  latestUpdate: LocalizedText;
  approximateCoordinates: [number, number];
  isApproximateLocation: boolean;
  timeline: ComplaintTimelineEvent[];
  photoPreviewUrl?: string;
  photoLabel?: LocalizedText;
  isDemoSample: boolean;
  isUserSubmittedInSession?: boolean;
}

export type UpdateSourceType =
  | 'citizen_report'
  | 'municipal_announcement'
  | 'department_update'
  | 'independent_source'
  | 'demo_data';

export interface CivicUpdate {
  id: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  category: IssueCategory | 'notice' | 'public_service' | 'community';
  ward: number | null;
  location?: LocalizedText;
  dateIso: string;
  displayDate: LocalizedText;
  status: IssueStatus | 'notice' | 'active' | 'completed';
  sourceType: UpdateSourceType;
  sourceLabel: LocalizedText;
  departmentOrIssuer: LocalizedText;
  relatedIssueId?: string;
  relatedProjectId?: string;
  isFeatured?: boolean;
  isDemonstration: boolean;
}

export type NewsCategory =
  | 'latest'
  | 'municipal'
  | 'ward'
  | 'infrastructure'
  | 'health'
  | 'education'
  | 'environment'
  | 'disaster'
  | 'awareness'
  | 'events';

export interface NewsArticle {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  body: LocalizedText[];
  category: Exclude<NewsCategory, 'latest'>;
  ward: number | null;
  dateIso: string;
  displayDate: LocalizedText;
  publisher: LocalizedText;
  isOfficialMunicipalNotice: boolean;
  isDemonstration: boolean;
  isFeatured?: boolean;
  externalUrl?: string;
}

export type ProjectCategory =
  | 'roads'
  | 'water'
  | 'drainage'
  | 'waste'
  | 'public_buildings'
  | 'health'
  | 'education'
  | 'environment'
  | 'urban';

export type ProjectStatus =
  | 'planned'
  | 'approved'
  | 'ongoing'
  | 'delayed'
  | 'completed'
  | 'suspended';

export interface DevelopmentProject {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  category: ProjectCategory;
  ward: number | null;
  location: LocalizedText;
  department: LocalizedText;
  contractorNote?: LocalizedText;
  approvedBudgetNote: LocalizedText;
  actualExpenditureNote: LocalizedText;
  startDateNote: LocalizedText;
  expectedCompletionNote: LocalizedText;
  actualCompletionNote?: LocalizedText;
  progressNote: LocalizedText;
  status: ProjectStatus;
  sourceDocumentNote: LocalizedText;
  timeline: Array<{ date: LocalizedText; note: LocalizedText }>;
  approximateCoordinates?: [number, number];
  isDemonstration: boolean;
}

export interface BudgetRecord {
  id: string;
  scope: 'annual' | 'ward' | 'department' | 'project' | 'procurement' | 'audit';
  title: LocalizedText;
  fiscalPeriod: LocalizedText;
  summary: LocalizedText;
  amountLabel: LocalizedText;
  verificationStatus: 'pending_official_source';
  officialPortalUrl: string;
}

export type MapLayerKey =
  | 'issues'
  | 'ward_offices'
  | 'municipal_offices'
  | 'hospitals'
  | 'schools'
  | 'facilities'
  | 'projects'
  | 'parks'
  | 'emergency'
  | 'waste_sites';

export interface MapLocation {
  id: string;
  title: LocalizedText;
  layer: Exclude<MapLayerKey, 'issues' | 'projects'>;
  ward: number | null;
  description: LocalizedText;
  areaLabel: LocalizedText;
  coordinates: [number, number];
  isApproximate: boolean;
  isVerified: boolean;
  relatedRoute?: PageRoute;
  relatedRouteLabel?: LocalizedText;
}

export interface CityAlert {
  id: string;
  type: 'highway' | 'waste' | 'emergency';
  title: LocalizedText;
  statusText: LocalizedText;
  tone: 'ok' | 'info' | 'urgent';
}

export interface ReferenceLandmark {
  id: string;
  name: LocalizedText;
  coordinates: [number, number];
  wardHint: string;
}

export type QuickActionId =
  | 'siddhababa'
  | 'waste_drainage'
  | 'streetlights_water'
  | 'ward_services'
  | 'health_emergency'
  | 'transit';

export interface QuickActionItem {
  id: QuickActionId;
  title: LocalizedText;
  summary: LocalizedText;
  actionLabel: LocalizedText;
  relatedCategory?: MapFilterCategory;
}

export interface ReportIssueFormInput {
  title: string;
  category: Exclude<IssueCategory, 'infrastructure'>;
  ward: number;
  landmark: string;
  description: string;
}

export interface ReportIssueFormErrors {
  title?: 'required' | 'tooShort';
  ward?: 'invalid';
  landmark?: 'required';
  description?: 'required' | 'tooShort';
}
