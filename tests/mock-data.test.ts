import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import canonicalMockData from "../fixtures/mock-data/canonical/macys-retail-canonical.json";
import governedBackendMockData from "../fixtures/mock-data/derived/governed-backend.json";
import acmeGrowthScenario from "../fixtures/mock-data/scenarios/acme-growth-partner.json";
import acmePromoDragScenario from "../fixtures/mock-data/scenarios/acme-promo-drag.json";
import acmeInventoryPressureScenario from "../fixtures/mock-data/scenarios/acme-inventory-pressure.json";
import acmeCustomerGrowthScenario from "../fixtures/mock-data/scenarios/acme-customer-growth.json";
import macysExecutiveOverviewScenario from "../fixtures/mock-data/scenarios/macys-executive-overview.json";
import acmeLimitedEntitlementScenario from "../fixtures/mock-data/scenarios/acme-limited-entitlement.json";
import {
  assistantResponseSchema,
  recentConversationsResponseSchema,
  homeResponseSchema,
  executiveDashboardResponseSchema,
  partnerDashboardResponseSchema,
  promotionDashboardResponseSchema,
  assortmentSupplyResponseSchema,
  customerInsightsResponseSchema,
  reportsListResponseSchema,
  reportDetailResponseSchema,
  exportJobResponseSchema,
  viewerContextSchema
} from "../packages/shared/src/index";

describe("mock data fixtures", () => {
  it("keeps the canonical Macy's retail fixture structurally complete", () => {
    expect(canonicalMockData.tenants.length).toBeGreaterThanOrEqual(2);
    expect(canonicalMockData.users.length).toBeGreaterThanOrEqual(3);
    expect(canonicalMockData.brands.map((brand) => brand.name)).toEqual(
      expect.arrayContaining(["Acme", "Apex", "Beacon"])
    );
    expect(canonicalMockData.promotions.length).toBeGreaterThanOrEqual(5);
    expect(canonicalMockData.inventoryStatus.some((item) => item.sku === "ACM-002")).toBe(true);
  });

  it("keeps scenario packs distinct and attached to personas", () => {
    const scenarios = [
      acmeGrowthScenario,
      acmePromoDragScenario,
      acmeInventoryPressureScenario,
      acmeCustomerGrowthScenario,
      macysExecutiveOverviewScenario,
      acmeLimitedEntitlementScenario
    ];

    expect(new Set(scenarios.map((scenario) => scenario.scenarioId)).size).toBe(scenarios.length);
    expect(scenarios.every((scenario) => scenario.surfaceCoverage.length > 0)).toBe(true);
    expect(scenarios.some((scenario) => scenario.persona === "macys-admin")).toBe(true);
    expect(scenarios.some((scenario) => scenario.persona === "limited-partner")).toBe(true);
  });

  it("keeps derived viewers aligned with the current governed schema", () => {
    for (const viewer of Object.values(governedBackendMockData.viewers)) {
      viewerContextSchema.parse(viewer);
    }
  });

  it("validates the acme partner governed responses against the shared contracts", () => {
    const acmePartner = governedBackendMockData.personas["acme-partner"];

    homeResponseSchema.parse(acmePartner.home);
    executiveDashboardResponseSchema.parse(acmePartner.dashboards.executive);
    partnerDashboardResponseSchema.parse(acmePartner.dashboards.partner);
    promotionDashboardResponseSchema.parse(acmePartner.dashboards.promotions);
    assortmentSupplyResponseSchema.parse(acmePartner.dashboards.assortmentSupply);
    customerInsightsResponseSchema.parse(acmePartner.dashboards.customers);
    recentConversationsResponseSchema.parse(acmePartner.assistant.conversations);
    assistantResponseSchema.parse(acmePartner.assistant.answeredPromotions);
    assistantResponseSchema.parse(acmePartner.assistant.clarificationPerformance);
    assistantResponseSchema.parse(acmePartner.assistant.unsupportedSensitiveData);
    reportsListResponseSchema.parse(acmePartner.reports.list);
    reportDetailResponseSchema.parse(acmePartner.reports.details["brand-performance-report"]);
    exportJobResponseSchema.parse(acmePartner.reports.exports["brand-performance-report"]);
  });

  it("keeps governed assistant answer states complete for W02", () => {
    const assistant = governedBackendMockData.personas["acme-partner"].assistant;
    const answered = assistantResponseSchema.parse(assistant.answeredPromotions);
    const clarification = assistantResponseSchema.parse(assistant.clarificationPerformance);
    const unsupported = assistantResponseSchema.parse(assistant.unsupportedSensitiveData);

    expect(answered.status).toBe("answered");
    expect(answered.chart?.title).toBe("Sales Over Time");
    expect(answered.table?.title).toBe("Top Promotions");
    expect(answered.relatedDashboards.map((dashboard) => dashboard.label)).toContain("Promotion Performance");
    expect(answered.suggestions.length).toBeGreaterThanOrEqual(3);
    expect(answered.traceability.source.metricIds).toEqual(
      expect.arrayContaining(["incremental-sales", "lift", "roi"])
    );

    expect(clarification.status).toBe("clarification_required");
    expect(clarification.clarificationQuestion).toContain("Which brand");
    expect(clarification.traceability.source.metricIds).toEqual([]);

    expect(unsupported.status).toBe("unsupported");
    expect(unsupported.traceability.source.dataProductId).toBe("unsupported-request");
    expect(unsupported.traceability.source.allowedDimensions).toEqual([]);
  });

  it("keeps the limited partner fixture entitlement-safe", () => {
    const limitedPartner = governedBackendMockData.personas["limited-partner"];

    homeResponseSchema.parse(limitedPartner.home);
    partnerDashboardResponseSchema.parse(limitedPartner.dashboards.partner);
    reportsListResponseSchema.parse(limitedPartner.reports.list);

    const serializedDashboard = JSON.stringify(limitedPartner.dashboards.partner);
    expect(serializedDashboard).not.toContain("Apex");
    expect(serializedDashboard).not.toContain("Beacon");
    expect(limitedPartner.reports.list.reports).toHaveLength(1);
    expect(limitedPartner.home.recommendedQuestions).toEqual([]);
  });

  it("maps the W03 dashboards to existing governed fixture blocks", () => {
    const acmeExecutive = governedBackendMockData.personas["acme-partner"].dashboards.executive;
    const acmePartner = governedBackendMockData.personas["acme-partner"].dashboards.partner;
    const limitedPartner = governedBackendMockData.personas["limited-partner"].dashboards.partner;
    const adminExecutive = governedBackendMockData.personas["macys-admin"].dashboards.executive;

    expect(acmeExecutive.charts[0].title).toBe("Sales Over Time");
    expect(acmeExecutive.charts[0].series[0].points).toHaveLength(7);
    expect(acmeExecutive.charts[0].series[0].points[0]).toEqual(
      expect.objectContaining({
        label: "Apr 1",
        value: 20.1,
        comparisonValue: 18.9
      })
    );
    expect(acmeExecutive.categoryContribution.rows.map((row) => row.brand)).toEqual([
      "Acme",
      "Acme"
    ]);

    expect(acmePartner.charts[0].title).toBe("Sales Over Time");
    expect(acmePartner.tables[0]).toEqual({
      title: "Sales by Category",
      columns: [
        {
          id: "category",
          label: "Category",
          kind: "text"
        },
        {
          id: "netSales",
          label: "Net Sales",
          kind: "currency"
        }
      ],
      rows: [
        {
          category: "Beauty",
          netSales: 8.2
        },
        {
          category: "Women's",
          netSales: 6.4
        },
        {
          category: "Men's",
          netSales: 5.2
        },
        {
          category: "Home",
          netSales: 5
        }
      ]
    });
    expect(acmePartner.tables[1].title).toBe("Top SKUs");
    expect(acmePartner.tables[1].rows.every((row) => row.brand === "Acme")).toBe(true);

    expect(limitedPartner.benchmarkSummary.rows).toEqual([
      {
        category: "Beauty",
        netSales: 8.2
      },
      {
        category: "Women's",
        netSales: 6.4
      }
    ]);
    expect(limitedPartner.tables[1].rows.every((row) => row.brand === "Acme")).toBe(true);

    expect(adminExecutive.categoryContribution.rows.map((row) => row.brand)).toEqual(
      expect.arrayContaining(["Acme", "Apex", "Beacon"])
    );
  });

  it("keeps the acme partner home fixture complete and wired to durable favorite dashboard routes", () => {
    const home = governedBackendMockData.personas["acme-partner"].home;
    const pageSource = readFileSync(new URL("../apps/web/app/page.tsx", import.meta.url), "utf8");

    expect(home.title).toBe("Welcome back, John!");
    expect(home.welcomeMessage).toBe("Here's what's happening with your business.");
    expect(home.kpis).toHaveLength(4);
    expect(home.quickInsights).toHaveLength(2);
    expect(home.alerts).toHaveLength(1);
    expect(home.recommendedActions).toEqual([
      "Review Spring Sale promotion performance",
      "Check inventory risk in the next 14 days",
      "Export your monthly summary"
    ]);
    expect(home.recentReports).toHaveLength(3);
    expect(home.favoriteDashboards).toEqual([
      {
        id: "partner",
        label: "Supplier Dashboard",
        href: "/dashboards/partner"
      },
      {
        id: "promotion",
        label: "Promotion Performance",
        href: "/dashboards/promotion"
      },
      {
        id: "assortment",
        label: "Assortment & Supply",
        href: "/dashboards/assortment-supply"
      }
    ]);
    expect(pageSource).toContain('case "/dashboards/partner":');
    expect(pageSource).toContain('return "promotions.supplier-dashboard";');
    expect(pageSource).toContain('case "/dashboards/promotion":');
    expect(pageSource).toContain('return "promotions.performance";');
    expect(pageSource).toContain('case "/dashboards/assortment-supply":');
    expect(pageSource).toContain('return "assortment.inventory-overview";');
  });

  it("keeps the admin executive fixture broad enough for cross-brand views", () => {
    const adminExecutive = governedBackendMockData.personas["macys-admin"].dashboards.executive;

    executiveDashboardResponseSchema.parse(adminExecutive);
    const brands = adminExecutive.categoryContribution.rows.map((row) => row.brand);
    expect(brands).toEqual(expect.arrayContaining(["Acme", "Apex", "Beacon"]));
  });

  it("keeps the derived export fixture aligned with the report preview and privacy-safe", () => {
    const csv = readFileSync(
      new URL("../fixtures/mock-data/derived/exports/brand-performance-report.csv", import.meta.url),
      "utf8"
    );
    const preview = governedBackendMockData.personas["acme-partner"].reports.details["brand-performance-report"].preview;

    expect(csv).toContain("\"Category\",\"Net Sales\"");
    expect(csv).not.toContain("customerId");
    expect(csv).not.toContain("email");
    expect(csv.trim().split("\n")).toHaveLength(preview.rows.length + 1);
  });
});
