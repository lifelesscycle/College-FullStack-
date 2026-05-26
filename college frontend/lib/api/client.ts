import type {
  ApiResponse, CollegeCard, CollegeDetail, CollegeSearchParams,
  PaginationMeta, PredictorRequest, PredictorResult,
  QuestionItem, AnswerItem, SavedCollege, Review,
} from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api';

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<{ data: T; meta?: PaginationMeta }> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const json: ApiResponse<T> = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error?.message ?? `Request failed: ${res.status}`);
  }

  return { data: json.data as T, meta: json.meta };
}

// ─── Colleges ────────────────────────────────────────────────────────────────
export function buildCollegeQuery(params: CollegeSearchParams): string {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') p.set(k, String(v));
  });
  return p.toString();
}

export const collegeApi = {
  search: (params: CollegeSearchParams) =>
    request<CollegeCard[]>(`/colleges?${buildCollegeQuery(params)}`),

  filters: () =>
    request<{ states: string[]; exams: string[]; feeRange: { min: number; max: number } }>(
      '/colleges/filters',
    ),

  detail: (slug: string) =>
    request<CollegeDetail>(`/colleges/${slug}`),

  compare: (slugs: string[]) =>
    request<CollegeDetail[]>(`/colleges/compare?slugs=${slugs.join(',')}`),

  reviews: (slug: string, page = 1, sort = 'recent', rating?: number) => {
    const p = new URLSearchParams({ page: String(page), sort });
    if (rating) p.set('rating', String(rating));
    return request<Review[]>(`/colleges/${slug}/reviews?${p}`);
  },

  postReview: (slug: string, data: { rating: number; pros: string; cons: string; batch: number }) =>
    request<Review>(`/colleges/${slug}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  saved: () => request<SavedCollege[]>('/colleges/saved'),

  save: (collegeId: string) =>
    request<{ id: string }>('/colleges/saved', {
      method: 'POST',
      body: JSON.stringify({ collegeId }),
    }),

  unsave: (savedId: string) =>
    request<void>(`/colleges/saved/${savedId}`, { method: 'DELETE' }),
};

// ─── Predictor ────────────────────────────────────────────────────────────────
export const predictorApi = {
  predict: (data: PredictorRequest) =>
    request<PredictorResult[]>('/predictor', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ─── Q&A ─────────────────────────────────────────────────────────────────────
export const qaApi = {
  questions: (params?: { q?: string; collegeId?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (params?.q) p.set('q', params.q);
    if (params?.collegeId) p.set('collegeId', params.collegeId);
    if (params?.page) p.set('page', String(params.page));
    return request<QuestionItem[]>(`/qa/questions?${p}`);
  },

  question: (id: string) =>
    request<QuestionItem>(`/qa/questions/${id}`),

  postQuestion: (data: { title: string; content: string; collegeId?: string }) =>
    request<QuestionItem>('/qa/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  postAnswer: (questionId: string, content: string) =>
    request<AnswerItem>(`/qa/questions/${questionId}/answers`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  acceptAnswer: (questionId: string, answerId: string) =>
    request<void>(`/qa/questions/${questionId}/answers`, {
      method: 'PATCH',
      body: JSON.stringify({ answerId, action: 'accept' }),
    }),

  upvoteAnswer: (questionId: string, answerId: string) =>
    request<void>(`/qa/questions/${questionId}/answers`, {
      method: 'PATCH',
      body: JSON.stringify({ answerId, action: 'upvote' }),
    }),
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ id: string; name: string; email: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};