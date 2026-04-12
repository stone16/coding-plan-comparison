import { describe, expect, it } from "vitest";
import { getPlanSnapshot, pickLatencyRecommendation, pickStabilityRecommendation, pickValueRecommendation } from "../../lib/plans";
import type { Plan } from "../../types/plan";

function makePlan(overrides: Partial<Plan>): Plan {
  return {
    id: "test-plan",
    vendor: "测试厂商",
    plan: "测试套餐",
    monthlyPriceCny: 100,
    monthlyRequests: 10000,
    models: ["test-model"],
    purchaseUrl: "https://example.com",
    notes: "test",
    updatedAt: "2026-04-12",
    quality: {
      latency: "medium",
      stability: "stable",
      concurrency: "limited",
      security: "ok",
      score: 4.0,
      communityLinks: [],
      reviewedAt: "2026-04-12",
    },
    freeTier: null,
    ...overrides,
  };
}

describe("plan recommendation helpers", () => {
  it("returns deterministic picks from the seeded dataset", () => {
    const snapshot = getPlanSnapshot();

    expect(snapshot.planCount).toBe(6);
    expect(snapshot.vendorCount).toBe(5);
    expect(snapshot.recommendations.value?.vendor).toBe("字节·方舟");
    expect(snapshot.recommendations.value?.plan).toBe("Pro");
    expect(snapshot.recommendations.latency?.vendor).toBe("阿里·百炼");
    expect(snapshot.recommendations.stability?.vendor).toBe("MiniMax");
  });

  it("returns no recommendations for an empty dataset", () => {
    expect(pickValueRecommendation([])).toBeNull();
    expect(pickLatencyRecommendation([])).toBeNull();
    expect(pickStabilityRecommendation([])).toBeNull();
  });

  it("excludes zero-price plans from the value calculation", () => {
    const freePlan = makePlan({
      id: "free-plan",
      vendor: "免费档",
      monthlyPriceCny: 0,
      monthlyRequests: 999999,
    });
    const paidPlan = makePlan({
      id: "paid-plan",
      vendor: "付费档",
      monthlyPriceCny: 50,
      monthlyRequests: 12000,
    });

    expect(pickValueRecommendation([freePlan, paidPlan])?.vendor).toBe("付费档");
  });

  it("ignores incomplete quality metadata for latency and stability picks", () => {
    const incompletePlan = makePlan({
      quality: {
        latency: null,
        stability: null,
        concurrency: "unknown",
        security: "unknown",
        score: 4.8,
        communityLinks: [],
        reviewedAt: null,
      },
    });

    expect(pickLatencyRecommendation([incompletePlan])).toBeNull();
    expect(pickStabilityRecommendation([incompletePlan])).toBeNull();
  });
});
