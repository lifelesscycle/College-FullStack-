// lib/services/predictor.service.ts
// College predictor algorithm — rank-based probability scoring with boosts.

import { prisma } from '@/lib/db';
import type { PredictorResult, PredictorLabel, CollegeCard } from '@repo/types';
import type { PredictorInput } from '@/lib/validators/college.schema';
import { mapToCard } from './college.service';

// ── Probability calculation ───────────────────────────────────────────────────
// Zones:
//   rank <= minRank               → 0.95  (clearly safe)
//   minRank < rank <= maxRank     → linear interpolation 0.85 → 0.40 (moderate)
//   maxRank < rank <= maxRank*1.2 → linear interpolation 0.39 → 0.10 (ambitious)
//   rank > maxRank * 1.2          → excluded (0)

function calcBaseProbability(rank: number, minRank: number, maxRank: number): number {
  if (rank <= minRank) return 0.95;

  if (rank <= maxRank) {
    // Linear interpolation from 0.85 down to 0.40
    const t = (rank - minRank) / (maxRank - minRank);
    return 0.85 - t * 0.45;
  }

  const ceiling = maxRank * 1.2;
  if (rank <= ceiling) {
    // Linear interpolation from 0.39 down to 0.10
    const t = (rank - maxRank) / (ceiling - maxRank);
    return 0.39 - t * 0.29;
  }

  return 0; // excluded
}

function labelFromProbability(p: number): PredictorLabel {
  if (p >= 0.7)  return 'SAFE';
  if (p >= 0.35) return 'MODERATE';
  return 'AMBITIOUS';
}

// ── Tier bonuses ──────────────────────────────────────────────────────────────
// Boosts for NIRF rank and state preference. Keep small so they don't
// override the rank-based signal.

function nirfBonus(nirfRank: number | null): number {
  if (!nirfRank) return 0;
  if (nirfRank <= 10)  return 0.04;
  if (nirfRank <= 50)  return 0.02;
  if (nirfRank <= 100) return 0.01;
  return 0;
}

function stateBonus(collegeState: string, preferredState?: string): number {
  if (!preferredState) return 0;
  return collegeState.toLowerCase() === preferredState.toLowerCase() ? 0.03 : 0;
}

// ── Main function ─────────────────────────────────────────────────────────────

export async function predictColleges(input: PredictorInput): Promise<{
  results: PredictorResult[];
  meta: { exam: string; rank: number; totalMatches: number };
}> {
  const { exam, rank, preferredState, degreeType } = input;

  // Fetch courses that accept this exam and have rank data
  const courses = await prisma.course.findMany({
    where: {
      examAccepted: { has: exam },
      minRank:      { not: null },
      maxRank:      { not: null },
      ...(degreeType ? { degree: degreeType } : {}),
    },
    include: {
      college: {
        include: {
          placements: { orderBy: { year: 'desc' }, take: 1 },
        },
      },
    },
  });

  type ScoredResult = PredictorResult & { _prob: number };

  const scored: ScoredResult[] = [];

  for (const course of courses) {
    const minRank = course.minRank!;
    const maxRank = course.maxRank!;

    const base   = calcBaseProbability(rank, minRank, maxRank);
    if (base <= 0) continue; // exclude impossible

    const bonus  = nirfBonus(course.college.nirfRank) + stateBonus(course.college.state, preferredState);
    const prob   = Math.min(0.98, base + bonus);
    const label  = labelFromProbability(prob);

    const college = mapToCard({ ...course.college });

    scored.push({
      college,
      course: {
        id:           course.id,
        name:         course.name,
        degree:       course.degree as PredictorResult['course']['degree'],
        duration:     course.duration,
        annualFee:    course.annualFee,
        totalSeats:   course.totalSeats,
        examAccepted: course.examAccepted,
        minRank:      course.minRank,
        maxRank:      course.maxRank,
      },
      probability: Math.round(prob * 100) / 100,
      label,
      _prob: prob,
    });
  }

  // Sort by probability desc, then NIRF rank asc for ties
  scored.sort((a, b) => {
    if (Math.abs(a._prob - b._prob) > 0.001) return b._prob - a._prob;
    const aNirf = a.college.nirfRank ?? 9999;
    const bNirf = b.college.nirfRank ?? 9999;
    return aNirf - bNirf;
  });

  const results: PredictorResult[] = scored.map(({ _prob: _, ...r }) => r);

  return {
    results,
    meta: { exam, rank, totalMatches: results.length },
  };
}