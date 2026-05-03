import { Hono } from "hono";
import { buildExecutionPlan } from "@intelligence-exchange/agent-core";
import {
  ConsoleEventSink,
  eventNames,
  type EventSink,
  type TraceContext,
  createTraceContext
} from "@intelligence-exchange/observability";
import {
  assistantQueryRequestSchema,
  exchangeTaskSchema,
  type ViewerContext
} from "@intelligence-exchange/shared";
import { resolveDemoUser } from "./demo-identities";
import { ApiError, errorResponse, normalizeError, successResponse } from "./http";
import { createRetailDataProvider } from "./providers";
import type { RetailDataProvider } from "./providers/types";
import { parseAppliedFilters, parseTimeRange } from "./query";
import { ExportStore } from "./services/exports";
import { IntelligenceService } from "./services/intelligence";

type AppEnv = {
  Variables: {
    trace: TraceContext;
    viewer: ViewerContext | null;
  };
};

type BuildApiAppOptions = {
  sink?: EventSink;
  provider?: RetailDataProvider;
  exportStore?: ExportStore;
};

const routeFilterConfig = {
  home: ["channel", "region", "category"],
  executive: ["channel", "region", "category"],
  partner: ["channel", "region", "category", "brand"],
  promotion: ["category", "brand", "promoType", "region"],
  assortmentSupply: ["category", "region", "riskLevel"],
  customers: ["segment", "geography", "category"],
  assistant: ["channel", "region", "category", "brand", "segment"],
  reports: ["category", "brand", "region"]
} as const;

export function buildApiApp({
  sink = new ConsoleEventSink(),
  provider = createRetailDataProvider(),
  exportStore = new ExportStore()
}: BuildApiAppOptions = {}) {
  const app = new Hono<AppEnv>();
  const intelligenceService = new IntelligenceService(provider, exportStore);

  app.use("*", async (c, next) => {
    const traceId = c.req.header("x-request-id") ?? crypto.randomUUID();
    const trace = createTraceContext({ sink, traceId });

    c.set("trace", trace);
    c.set("viewer", null);
    c.header("x-request-id", traceId);

    trace.record(eventNames.httpRequestStarted, {
      method: c.req.method,
      path: c.req.path
    });

    await next();

    trace.record(eventNames.httpRequestCompleted, {
      method: c.req.method,
      path: c.req.path,
      status: c.res.status
    });
  });

  app.use("/api/*", async (c, next) => {
    if (c.req.path === "/api/exchange/run") {
      await next();
      return;
    }

    const viewer = resolveDemoUser(c.req.header("x-demo-user"));

    if (!viewer) {
      c.get("trace").record(eventNames.authSessionResolved, {
        outcome: "missing",
        path: c.req.path,
        authMethod: "demo_header"
      });
      throw new ApiError(401, "UNAUTHORIZED", "Missing or invalid x-demo-user header.");
    }

    c.set("viewer", viewer);
    c.get("trace").record(eventNames.authSessionResolved, {
      outcome: "resolved",
      path: c.req.path,
      tenantId: viewer.tenantId,
      userId: viewer.userId,
      role: viewer.role,
      authMethod: viewer.session.authMethod,
      sessionId: viewer.session.sessionId
    });

    await next();
  });

  app.onError((error, c) => {
    const normalized = normalizeError(error);
    const viewer = c.get("viewer");

    c.get("trace")?.record(eventNames.httpRequestFailed, {
      code: normalized.code,
      status: normalized.status,
      tenantId: viewer?.tenantId,
      userId: viewer?.userId
    });

    return errorResponse(c, normalized.status, normalized.code, normalized.message);
  });

  app.get("/health", (c) => {
    c.get("trace").record(eventNames.healthChecked);
    return c.json({ ok: true });
  });

  app.get("/api/session", (c) => {
    const viewer = mustGetViewer(c);
    return successResponse(c, viewer, viewer);
  });

  app.get("/api/home", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.home);
    const response = await intelligenceService.getHome(viewer, timeRange, appliedFilters, c.get("trace"));
    return successResponse(c, viewer, response);
  });

  app.get("/api/dashboards/executive", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.executive);
    const response = await intelligenceService.getExecutiveDashboard(
      viewer,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/dashboards/partner", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.partner);
    const response = await intelligenceService.getPartnerDashboard(
      viewer,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/dashboards/promotion", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.promotion);
    const response = await intelligenceService.getPromotionDashboard(
      viewer,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/dashboards/assortment-supply", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.assortmentSupply);
    const response = await intelligenceService.getAssortmentSupplyDashboard(
      viewer,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/dashboards/customers", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.customers);
    const response = await intelligenceService.getCustomerInsightsDashboard(
      viewer,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/assistant/conversations", async (c) => {
    const viewer = mustGetViewer(c);
    const response = await intelligenceService.getRecentConversations(viewer, c.get("trace"));
    return successResponse(c, viewer, response);
  });

  app.post("/api/assistant/query", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.assistant);
    const payload = assistantQueryRequestSchema.parse(await c.req.json());
    const response = await intelligenceService.queryAssistant(
      viewer,
      payload,
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.get("/api/reports", async (c) => {
    const viewer = mustGetViewer(c);
    const response = await intelligenceService.listReports(viewer, c.get("trace"));
    return successResponse(c, viewer, response);
  });

  app.get("/api/reports/:reportId", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.reports);
    const response = await intelligenceService.getReportDetail(
      viewer,
      c.req.param("reportId"),
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response);
  });

  app.post("/api/reports/:reportId/exports", async (c) => {
    const viewer = mustGetViewer(c);
    const query = c.req.query();
    const timeRange = parseTimeRange(query);
    const appliedFilters = parseAppliedFilters(query, routeFilterConfig.reports);
    const response = await intelligenceService.createExport(
      viewer,
      c.req.param("reportId"),
      await c.req.json(),
      timeRange,
      appliedFilters,
      c.get("trace")
    );
    return successResponse(c, viewer, response, 201);
  });

  app.get("/api/exports/:exportId", (c) => {
    const viewer = mustGetViewer(c);
    const response = intelligenceService.getExport(viewer, c.req.param("exportId"), c.get("trace"));
    return successResponse(c, viewer, response);
  });

  app.get("/api/exports/:exportId/content", (c) => {
    const viewer = mustGetViewer(c);
    const exportRecord = intelligenceService.getExportContent(
      viewer,
      c.req.param("exportId"),
      c.get("trace")
    );
    c.header("content-type", "text/csv; charset=utf-8");
    c.header("content-disposition", `attachment; filename="${exportRecord.metadata.fileName}"`);
    return c.body(exportRecord.content);
  });

  app.post("/api/exchange/run", async (c) => {
    const payload = await c.req.json();
    const task = exchangeTaskSchema.parse(payload);
    const trace = c.get("trace");
    const plan = await buildExecutionPlan(task, trace);
    return c.json({ ok: true, traceId: trace.traceId, plan });
  });

  return app;
}

function mustGetViewer(c: { get: (key: "viewer" | "trace") => ViewerContext | TraceContext | null }) {
  const viewer = c.get("viewer");
  if (!viewer) {
    throw new ApiError(401, "UNAUTHORIZED", "Viewer session is required.");
  }
  return viewer as ViewerContext;
}
