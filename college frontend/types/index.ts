// ─── Enums ───────────────────────────────────────────────────────────────────
export type CollegeType =
  | 'IIT' | 'NIT' | 'IIIT' | 'DEEMED' | 'CENTRAL'
  | 'STATE' | 'PRIVATE' | 'MEDICAL' | 'MANAGEMENT' | 'LAW';

export type DegreeType = 'BTECH' | 'MTECH' | 'MBA' | 'MBBS' | 'PHD' | 'BSC' | 'MSC' | 'LLB';

export type ExamType = 'JEE_MAIN' | 'JEE_ADVANCED' | 'NEET' | 'CAT' | 'CLAT' | 'GATE' | 'XAT';

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: PaginationMeta;
  error?: ApiError;
}

// ─── College ──────────────────────────────────────────────────────────────────
export interface CollegeCard {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  type: CollegeType;
  nirfRank?: number;
  overallRating: number;
  ratingCount: number;
  minFees: number;
  maxFees: number;
  logoUrl?: string;
  tags: string[];
}

export interface CourseItem {
  id: string;
  name: string;
  degree: DegreeType;
  duration: number;
  fees: number;
  examAccepted: ExamType[];
  minRank?: number;
  maxRank?: number;
  seats?: number;
}

export interface PlacementItem {
  year: number;
  avgPackage: number;
  highestPackage: number;
  placementRate: number;
  totalStudents: number;
  topRecruiters: string[];
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  pros: string;
  cons: string;
  batch: number;
  helpfulCount: number;
  createdAt: string;
}

export interface RatingDistribution {
  star: number;
  count: number;
}

export interface CollegeDetail extends CollegeCard {
  description: string;
  established?: number;
  website?: string;
  accreditation?: string;
  address: string;
  courses: CourseItem[];
  placements: PlacementItem[];
  reviews: Review[];
  ratingDistribution: RatingDistribution[];
}

// ─── Search Params ────────────────────────────────────────────────────────────
export interface CollegeSearchParams {
  q?: string;
  state?: string;
  type?: CollegeType;
  exam?: ExamType;
  minFees?: number;
  maxFees?: number;
  sortBy?: 'nirfRank' | 'rating' | 'fees' | 'name';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// ─── Predictor ────────────────────────────────────────────────────────────────
export interface PredictorRequest {
  exam: ExamType;
  rank: number;
  state?: string;
  degree?: DegreeType;
}

export interface PredictorResult {
  college: CollegeCard;
  courseName: string;
  probability: number;
  category: 'SAFE' | 'MODERATE' | 'AMBITIOUS';
  minRank: number;
  maxRank: number;
}

// ─── Q&A ─────────────────────────────────────────────────────────────────────
export interface AnswerItem {
  id: string;
  content: string;
  userId: string;
  userName: string;
  isAccepted: boolean;
  upvotes: number;
  createdAt: string;
}

export interface QuestionItem {
  id: string;
  title: string;
  content: string;
  userId: string;
  userName: string;
  collegeId?: string;
  collegeName?: string;
  views: number;
  answerCount: number;
  createdAt: string;
  answers?: AnswerItem[];
}

// ─── Auth / User ──────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
}

export interface SavedCollege {
  id: string;
  college: CollegeCard;
  savedAt: string;
}