export type LatencyBand = "low" | "medium" | "high";
export type StabilityBand = "stable" | "unstable" | "unknown";
export type ConcurrencyBand = "unlimited" | "limited" | "unknown";
export type SecurityBand = "ok" | "concern" | "unknown";
export type RecommendationKind = "value" | "latency" | "stability";

export interface CommunityLink {
  title: string;
  url: string;
  source: string;
}

export interface PlanQuality {
  latency: LatencyBand | null;
  stability: StabilityBand | null;
  concurrency: ConcurrencyBand | null;
  security: SecurityBand | null;
  score: number | null;
  communityLinks: CommunityLink[];
  reviewedAt: string | null;
}

export interface FreeTier {
  available: boolean;
  requests: number | null;
  models: string[];
  note: string;
}

export interface Plan {
  id: string;
  vendor: string;
  plan: string;
  monthlyPriceCny: number;
  monthlyRequests: number | null;
  models: string[];
  purchaseUrl: string;
  notes: string;
  updatedAt: string;
  quality: PlanQuality;
  freeTier: FreeTier | null;
}

export interface RecommendationCard {
  kind: RecommendationKind;
  title: string;
  planId: string;
  vendor: string;
  plan: string;
  reason: string;
  metric: string;
}

export interface PlanSnapshot {
  plans: Plan[];
  planCount: number;
  vendorCount: number;
  modelCount: number;
  lastUpdatedAt: string | null;
  recommendations: Record<RecommendationKind, RecommendationCard | null>;
}
