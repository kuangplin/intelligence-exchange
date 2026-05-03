import { describe, expect, it } from "vitest";
import { buildApiApp } from "../apps/api/src/app";
import {
  assistantResponseSchema,
  viewerContextSchema
} from "../packages/shared/src/index";
import { InMemoryEventSink } from "../packages/observability/src/index";

function buildHeaders(demoUser = "acme-partner") {
  return {
    "content-type": "application/json",
    "x-request-id": "trace-api-001",
    "x-demo-user": demoUser
  };
}

describe("screen-oriented backend", () => {
  it("returns the resolved viewer context for the session endpoint", async () => {
    const sink = new InMemoryEventSink();
    const app = buildApiApp({ sink });

    const response = await app.request("/api/session", {
      headers: buildHeaders()
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.viewer.tenantId).toBe("tenant-acme");
    expect(payload.data.email).toBe("john.smith@acme.example");
    expect(viewerContextSchema.parse(payload.data).session.authMethod).toBe("demo_header");
    expect(payload.data.access.exportFormats).toEqual(["csv"]);
    expect(payload.data.legalAcknowledgements[0].policyId).toBe("data-use-agreement");
  });

  it("keeps session resolution lazy and does not trigger dashboard work", async () => {
    const sink = new InMemoryEventSink();
    const app = buildApiApp({ sink });

    await app.request("/api/session", {
      headers: buildHeaders()
    });

    expect(sink.list().map((event) => event.name)).not.toContain("dashboard.requested");
  });

  it("rejects requests without a demo identity", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/home");
    const payload = await response.json();

    expect(response.status).toBe(401);
    expect(payload.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects module access when the viewer is not entitled", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/dashboards/promotion", {
      headers: buildHeaders("limited-partner")
    });
    const payload = await response.json();

    expect(response.status).toBe(403);
    expect(payload.error.code).toBe("FORBIDDEN");
  });

  it("returns stable home payloads with time context and metric definitions", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/home?startDate=2024-04-01&endDate=2024-05-12&region=East", {
      headers: buildHeaders()
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.timeRange.startDate).toBe("2024-04-01");
    expect(payload.data.appliedFilters.some((filter: { field: string }) => filter.field === "region")).toBe(true);
    expect(payload.data.metricDefinitions.length).toBeGreaterThan(0);
    expect(payload.data.kpis[0].metricId).toBe("net-sales");
  });

  it("filters partner dashboard rows to entitled brand scope", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/dashboards/partner", {
      headers: buildHeaders()
    });
    const payload = await response.json();
    const skuRows = payload.data.tables.find((table: { title: string }) => table.title === "Top SKUs").rows;

    expect(response.status).toBe(200);
    expect(skuRows.every((row: { brand: string }) => row.brand === "Acme")).toBe(true);
  });

  it("keeps customer dashboard responses aggregate safe", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/dashboards/customers", {
      headers: buildHeaders()
    });
    const payload = await response.json();
    const serialized = JSON.stringify(payload.data);

    expect(response.status).toBe(200);
    expect(serialized).not.toContain("customerId");
    expect(serialized).not.toContain("customerKey");
    expect(serialized).not.toContain("email");
  });

  it("returns governed assistant answers for supported prompts", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/assistant/query", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({
        prompt: "Which promotions had the highest lift?"
      })
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.status).toBe("answered");
    expect(payload.data.workflow).toBe("promotions");
    expect(payload.data.table.title).toBe("Top Promotions");
    const assistantResponse = assistantResponseSchema.parse(payload.data);
    expect(assistantResponse.traceability.source.provider).toBe("stub");
    expect(assistantResponse.traceability.source.metricIds.length).toBeGreaterThan(0);
    expect(assistantResponse.traceability.scope.tenantId).toBe("tenant-acme");
  });

  it("returns clarification-required assistant answers for ambiguous prompts", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/assistant/query", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({
        prompt: "How did it do?"
      })
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.status).toBe("clarification_required");
    expect(payload.data.clarificationQuestion).toContain("Which brand");
    expect(payload.data.traceability.source.metricIds).toEqual([]);
  });

  it("returns governed failure responses for unsupported or unsafe prompts", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/assistant/query", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({
        prompt: "Give me raw customer id and email address data"
      })
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.status).toBe("unsupported");
    expect(payload.data.traceability.decisionPolicy).toBe("approved-metrics-only");
    expect(payload.data.traceability.source.dataProductId).toBe("unsupported-request");
  });

  it("returns only reports visible to the viewer", async () => {
    const app = buildApiApp({ sink: new InMemoryEventSink() });
    const response = await app.request("/api/reports", {
      headers: buildHeaders("limited-partner")
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.reports.every((report: { module: string }) => ["partner_dashboard", "reports"].includes(report.module) === false)).toBe(false);
    expect(payload.data.reports.some((report: { module: string }) => report.module === "promotions")).toBe(false);
  });

  it("creates and serves CSV exports for allowed reports", async () => {
    const sink = new InMemoryEventSink();
    const app = buildApiApp({ sink });

    const createResponse = await app.request("/api/reports/brand-performance-report/exports", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({ format: "csv" })
    });
    const createPayload = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(createPayload.data.export.format).toBe("csv");

    const metadataResponse = await app.request(`/api/exports/${createPayload.data.export.exportId}`, {
      headers: buildHeaders()
    });
    const metadataPayload = await metadataResponse.json();

    expect(metadataResponse.status).toBe(200);
    expect(metadataPayload.data.export.rowCount).toBeGreaterThan(0);

    const contentResponse = await app.request(createPayload.data.export.downloadUrl, {
      headers: buildHeaders()
    });
    const content = await contentResponse.text();

    expect(contentResponse.status).toBe(200);
    expect(content).toContain("Category");
    expect(content).not.toContain("customerId");
    expect(sink.list().map((event) => event.name)).toContain("export.created");
    expect(sink.list().map((event) => event.name)).toContain("export.downloaded");
  });

  it("preserves the legacy exchange run route", async () => {
    const sink = new InMemoryEventSink();
    const app = buildApiApp({ sink });

    const response = await app.request("/api/exchange/run", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-request-id": "trace-api-legacy"
      },
      body: JSON.stringify({
        task_id: "api-smoke",
        user_goal: "Draft a brief",
        constraints: [],
        context: {}
      })
    });

    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.traceId).toBe("trace-api-legacy");
  });
});
