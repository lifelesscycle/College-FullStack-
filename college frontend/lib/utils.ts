export function formatFees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

export function formatPackage(lpa: number): string {
  return `₹${lpa.toFixed(1)} LPA`;
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export const EXAM_LABELS: Record<string, string> = {
  JEE_MAIN: 'JEE Main',
  JEE_ADVANCED: 'JEE Advanced',
  NEET: 'NEET',
  CAT: 'CAT',
  CLAT: 'CLAT',
  GATE: 'GATE',
  XAT: 'XAT',
};

export const COLLEGE_TYPE_LABELS: Record<string, string> = {
  IIT: 'IIT',
  NIT: 'NIT',
  IIIT: 'IIIT',
  DEEMED: 'Deemed',
  CENTRAL: 'Central',
  STATE: 'State',
  PRIVATE: 'Private',
  MEDICAL: 'Medical',
  MANAGEMENT: 'Management',
  LAW: 'Law',
};

export const DEGREE_LABELS: Record<string, string> = {
  BTECH: 'B.Tech',
  MTECH: 'M.Tech',
  MBA: 'MBA',
  MBBS: 'MBBS',
  PHD: 'Ph.D',
  BSC: 'B.Sc',
  MSC: 'M.Sc',
  LLB: 'LLB',
};

export function timeSince(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}