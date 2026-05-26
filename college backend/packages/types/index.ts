// packages/types/index.ts
// Canonical shared types — maintained by Integration team.
// Both frontend and backend import from here. Never duplicate.


export type CollegeType =
  | 'ENGINEERING'
  | 'MEDICAL'
  | 'MANAGEMENT'
  | 'LAW'
  | 'ARTS'
  | 'SCIENCE'
  | 'COMMERCE'
  | 'DESIGN'
  | 'HOTEL_MANAGEMENT';

export type OwnershipType = 'GOVERNMENT' | 'PRIVATE' | 'DEEMED_UNIVERSITY';

export type DegreeType =
  | 'B_TECH'
  | 'M_TECH'
  | 'MBA'
  | 'MBBS'
  | 'MCA'
  | 'BCA'
  | 'LLB'
  | 'BA'
  | 'MA'
  | 'B_SC'
  | 'M_SC'
  | 'B_COM'
  | 'BDS'
  | 'MD';

export type PredictorCategory = 'GENERAL' | 'OBC' | 'SC' | 'ST' | 'EWS';
export type PredictorLabel = 'SAFE' | 'MODERATE' | 'AMBITIOUS';
export type SortBy = 'rating' | 'fees' | 'nirfRank' | 'name';
export type SortOrder = 'asc' | 'desc';

// ── API Envelope ──────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
  error?: ApiError;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  query?: string | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

// ── College ───────────────────────────────────────────────────────────────────

export interface CollegeCard {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  logoUrl: string | null;
  city: string;
  state: string;
  collegeType: CollegeType;
  ownership: OwnershipType;
  nirfRank: number | null;
  overallRating: number;
  ratingCount: number;
  minFee: number | null;
  maxFee: number | null;
  topPlacement: {
    avgPackage: number;
    placementRate: number;
  } | null;
}

export interface CourseItem {
  id: string;
  name: string;
  degree: DegreeType;
  duration: number;
  annualFee: number;
  totalSeats: number | null;
  examAccepted: string[];
  minRank: number | null;
  maxRank: number | null;
}

export interface PlacementItem {
  year: number;
  avgPackage: number;
  highestPackage: number;
  placementRate: number;
  topRecruiters: string[];
}

export interface ReviewSummary {
  avgRating: number;
  total: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface CollegeDetail extends CollegeCard {
  description: string | null;
  bannerUrl: string | null;
  establishedYear: number | null;
  address: string | null;
  approvedBy: string[];
  courses: CourseItem[];
  placements: PlacementItem[];
  reviewSummary: ReviewSummary;
}

export interface Review {
  id: string;
  userId: string;
  userName: string | null;
  userImage: string | null;
  rating: number;
  title: string;
  body: string;
  pros: string | null;
  cons: string | null;
  batch: number | null;
  course: string | null;
  helpful: number;
  createdAt: string;
}

export interface FilterOptions {
  states: string[];
  collegeTypes: CollegeType[];
  ownerships: OwnershipType[];
  exams: string[];
  feeRange: { min: number; max: number };
}

// ── Search Params ─────────────────────────────────────────────────────────────

export interface CollegeSearchParams {
  q?: string;
  page?: number;
  pageSize?: number;
  state?: string;
  collegeType?: CollegeType;
  ownership?: OwnershipType;
  minFee?: number;
  maxFee?: number;
  minRating?: number;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  exam?: string;
}

export interface ReviewParams {
  page?: number;
  pageSize?: number;
  sortBy?: 'helpful' | 'recent';
  rating?: number;
}

// ── Compare ───────────────────────────────────────────────────────────────────

export interface CompareCollege {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  city: string;
  state: string;
  nirfRank: number | null;
  overallRating: number;
  collegeType: CollegeType;
  ownership: OwnershipType;
  approvedBy: string[];
  fees: { min: number | null; max: number | null };
  placement: {
    avgPackage: number;
    highestPackage: number;
    placementRate: number;
    topRecruiters: string[];
  } | null;
  courses: { name: string; degree: string; annualFee: number }[];
}

// ── Predictor ─────────────────────────────────────────────────────────────────

export interface PredictorRequest {
  exam: string;
  rank: number;
  category?: PredictorCategory;
  preferredState?: string;
  degreeType?: DegreeType;
}

export interface PredictorResult {
  college: CollegeCard;
  course: CourseItem;
  probability: number;
  label: PredictorLabel;
}

// ── Q&A ───────────────────────────────────────────────────────────────────────

export interface QuestionItem {
  id: string;
  collegeId: string | null;
  userId: string;
  userName: string | null;
  userImage: string | null;
  title: string;
  body: string;
  tags: string[];
  views: number;
  answerCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnswerItem {
  id: string;
  questionId: string;
  userId: string;
  userName: string | null;
  userImage: string | null;
  body: string;
  isAccepted: boolean;
  upvotes: number;
  createdAt: string;
  updatedAt: string;
}