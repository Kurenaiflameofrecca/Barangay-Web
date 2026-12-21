export type PageRoute =
  | 'home'
  | 'about'
  | 'officials'
  | 'services'
  | 'apply'
  | 'track'
  | 'announcements'
  | 'events'
  | 'projects'
  | 'transparency'
  | 'print'
  | 'contact'
  | 'login'
  | 'resident'
  | 'admin'
  | 'faqs'
  | 'downloads'
  | 'privacy'
  | 'terms'
  | 'accessibility';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  purok: string;
  phone: string;
  address: string;
  role: 'resident' | 'admin' | string;
  verificationStatus: string;
  createdAt?: string;
}

export interface AnnouncementItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string;
  publishedDate: string;
  authorName: string;
  isPublished: boolean;
  isFeatured: boolean;
  createdAt?: string;
}

export interface OfficialItem {
  id: number;
  fullName: string;
  position: string;
  committee: string;
  termLabel: string;
  photoUrl: string;
  email: string;
  phone: string;
  bio: string;
  sortOrder: number;
  isPlaceholder: boolean;
}

export interface ProjectItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  description: string;
  location: string;
  budgetLabel: string;
  contractorLabel: string;
  progressPercent: number;
  status: string;
  targetDate: string;
  imageUrl: string;
}

export interface EventItem {
  id: number;
  title: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  category: string;
  description: string;
  imageUrl: string;
}

export interface TransparencyDoc {
  id: number;
  title: string;
  category: string;
  fiscalYear: string;
  amountLabel: string;
  publishedDate: string;
  summary: string;
  fileReference: string;
}

export interface ApplicationItem {
  id: number;
  trackingCode: string;
  userId?: number | null;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  purok: string;
  address: string;
  serviceType: string;
  purpose: string;
  details: string;
  feeLabel: string;
  status: string;
  adminRemarks: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactMessageItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface PublicStats {
  registeredResidents: number;
  totalApplications: number;
  completedRequests: number;
  liveApplicationCount: number;
  liveResidentCount: number;
  isDemoStatistics: boolean;
}

export interface BootstrapPayload {
  settings: Record<string, string>;
  announcements: AnnouncementItem[];
  officials: OfficialItem[];
  projects: ProjectItem[];
  events: EventItem[];
  transparency: TransparencyDoc[];
  stats: PublicStats;
}

export interface SearchResultPayload {
  announcements: AnnouncementItem[];
  projects: ProjectItem[];
  officials: OfficialItem[];
  events: EventItem[];
  transparency: TransparencyDoc[];
  services: Array<{ name: string; description: string; fee: string }>;
}

export interface AdminOverviewPayload {
  counts: {
    residents: number;
    applications: number;
    pendingApplications: number;
    completedApplications: number;
    announcements: number;
    officials: number;
    projects: number;
    messages: number;
    subscribers: number;
  };
  applicationsByStatus: Array<{ name: string; value: number }>;
  applicationsByService: Array<{ name: string; value: number }>;
  monthlyActivity: Array<{ month: string; requests: number; completed: number }>;
}

export const BARANGAY_SERVICES = [
  {
    key: 'Barangay Clearance',
    name: 'Barangay Clearance',
    shortName: 'Barangay Clearance',
    description: 'General clearance required for employment, bank applications, postal ID, and legal transactions.',
    fee: '₱50.00 (Demo Fee)',
    processingTime: '1–2 working days',
    requirements: ['Valid Government ID', 'Cedula / Community Tax Certificate', 'Proof of Residency'],
  },
  {
    key: 'Certificate of Indigency',
    name: 'Certificate of Indigency',
    shortName: 'Certificate of Indigency',
    description: 'Issued for medical assistance, educational scholarships, burial aid, and social welfare programs.',
    fee: 'Free (Demo)',
    processingTime: 'Same day – 1 working day',
    requirements: ['Valid ID or Barangay ID', 'Purpose endorsement letter'],
  },
  {
    key: 'Certificate of Residency',
    name: 'Certificate of Residency',
    shortName: 'Certificate of Residency',
    description: 'Official confirmation that the applicant resides in Barangay Casibarag Norte, Cabagan, Isabela.',
    fee: '₱30.00 (Demo Fee)',
    processingTime: 'Same day – 1 working day',
    requirements: ['Valid ID', 'Minimum 6 months residency verification by Purok Leader'],
  },
  {
    key: 'Business Clearance',
    name: 'Business Clearance',
    shortName: 'Business Clearance',
    description: 'Barangay endorsement for new and renewing sari-sari stores, farms, and local business permits.',
    fee: '₱150.00 (Demo Fee)',
    processingTime: '2–3 working days',
    requirements: ['DTI / SEC Registration', 'Previous Barangay Business Clearance (if renewal)', 'Proof of Business Location'],
  },
  {
    key: 'Barangay Certification',
    name: 'Barangay Certification',
    shortName: 'Barangay Certification',
    description: 'Special certifications including first-time job seeker, good moral character, and solo parent endorsements.',
    fee: '₱40.00 (Demo Fee)',
    processingTime: '1–2 working days',
    requirements: ['Valid ID', 'Supporting documents depending on purpose'],
  },
  {
    key: 'Other Requests',
    name: 'Other Requests',
    shortName: 'Other Requests',
    description: 'Blotter copy request, construction clearance, fencing permit, or general barangay assistance.',
    fee: 'Varies by request',
    processingTime: '2–5 working days',
    requirements: ['Valid ID', 'Written request details'],
  },
];

export const PUROK_LIST = [
  'Purok 1',
  'Purok 2',
  'Purok 3',
  'Purok 4',
  'Purok 5',
  'Purok 6',
  'Purok 7',
];

export const HERO_IMAGES = {
  ricefieldChurch: '/src/assets/images/hero_ricefield_church_1797857828944.jpg',
  barangayHall: '/src/assets/images/hero_barangay_hall_1797857827828.jpg',
  communityAerial: '/src/assets/images/community_aerial_bg_1797857829957.jpg',
  roadProject: '/src/assets/images/project_road_improvement_1797857829565.jpg',
  healthCenter: '/src/assets/images/project_health_center_1797857831778.jpg',
  cleanGreen: '/src/assets/images/project_clean_green_1797857831439.jpg',
};
