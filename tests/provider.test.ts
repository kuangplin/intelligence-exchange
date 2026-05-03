import { describe, expect, it } from "vitest";
import { BigQueryRetailDataProvider } from "../apps/api/src/providers/bigquery";
import { StubRetailDataProvider } from "../apps/api/src/providers/stub";

const viewer = {
  userId: "viewer-1",
  email: "viewer@example.com",
  tenantId: "tenant-acme",
  tenantName: "Acme Brands",
  role: "partner" as const,
  modules: ["home", "reports", "partner_dashboard"] as const,
  brandScope: ["Acme"],
  categoryScope: ["Beauty", "Women's"],
  access: {
    modules: ["home", "reports", "partner_dashboard"] as const,
    brandScope: ["Acme"],
    categoryScope: ["Beauty", "Women's"],
    exportFormats: ["csv"] as const
  },
  session: {
    sessionId: "session-viewer-1",
    authMethod: "demo_header" as const,
    status: "active" as const,
    issuedAt: "2026-04-22T00:00:00.000Z",
    expiresAt: "2026-04-22T12:00:00.000Z"
  },
  legalAcknowledgements: [
    {
      policyId: "data-use-agreement",
      policyVersion: "2026.04",
      acknowledgedAt: "2026-04-22T00:00:00.000Z"
    }
  ]
};

const scopedRequest = {
  viewer,
  timeRange: {
    startDate: "2024-04-01",
    endDate: "2024-05-12",
    label: "Apr 1 - May 12, 2024"
  },
  appliedFilters: []
};

describe("retail data providers", () => {
  it("returns deterministic stub data across repeated calls", async () => {
    const provider = new StubRetailDataProvider();

    const first = await provider.getPartnerDashboardSeed(scopedRequest);
    const second = await provider.getPartnerDashboardSeed(scopedRequest);

    expect(first).toEqual(second);
  });

  it("fails closed when BigQuery configuration is missing", () => {
    expect(
      () =>
        new BigQueryRetailDataProvider({
          BIGQUERY_PROJECT_ID: "",
          BIGQUERY_DATASET: "",
          BIGQUERY_APPROVED_VIEW_PREFIX: ""
        })
    ).toThrow("BigQuery provider requires");
  });
});
