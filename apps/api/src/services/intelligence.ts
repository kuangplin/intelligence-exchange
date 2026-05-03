import { classifyAssistantWorkflow } from "@intelligence-exchange/agent-core";
import type {
  AppliedFilter,
  AssistantConversationSummary,
  AssistantQueryRequest,
  AssistantResponse,
  AssistantTraceability,
  ChartBlock,
  CustomerInsightsResponse,
  ExecutiveDashboardResponse,
  HomeResponse,
  MetricDefinitionRef,
  Module,
  PartnerDashboardResponse,
  RecentConversationsResponse,
  ReportDetailResponse,
  ReportsListResponse,
  TableBlock,
  TimeRange,
  ViewerContext
} from "@intelligence-exchange/shared";
import { createExportRequestSchema } from "@intelligence-exchange/shared";
import { eventNames, type TraceContext } from "@intelligence-exchange/observability";
import { ApiError } from "../http";
import type { RetailDataProvider } from "../providers/types";
import { ExportStore } from "./exports";

const freshness = {
  asOf: "2024-05-12T09:00:00.000Z",
  sla: "Daily refresh by 6 AM ET"
};

const metricCatalog: Record<string, MetricDefinitionRef> = {
  "net-sales": {
    id: "net-sales",
    label: "Net Sales",
    description: "Net sales after discounts and returns within the approved scope.",
    format: "currency"
  },
  "units-sold": {
    id: "units-sold",
    label: "Units Sold",
    description: "Units sold within the approved scope and date range.",
    format: "count"
  },
  "average-ticket": {
    id: "average-ticket",
    label: "Average Ticket",
    description: "Net sales divided by transaction count for the scoped period.",
    format: "currency"
  },
  "gross-margin": {
    id: "gross-margin",
    label: "Gross Margin",
    description: "Gross margin percentage for approved sales and cost views.",
    format: "percent"
  },
  "distribution": {
    id: "distribution",
    label: "Distribution",
    description: "Share of stores carrying the entitled assortment.",
    format: "percent"
  },
  coverage: {
    id: "coverage",
    label: "ACV",
    description: "All commodity volume coverage for entitled products.",
    format: "currency"
  },
  "promotion-count": {
    id: "promotion-count",
    label: "Total Promotions",
    description: "Count of promotions in the selected period.",
    format: "count"
  },
  "incremental-sales": {
    id: "incremental-sales",
    label: "Incremental Sales",
    description: "Approved incremental sales methodology for promotion measurement.",
    format: "currency"
  },
  "incremental-units": {
    id: "incremental-units",
    label: "Incremental Units",
    description: "Incremental units sold attributable to promotions.",
    format: "count"
  },
  lift: {
    id: "lift",
    label: "Lift %",
    description: "Percentage lift versus approved baseline.",
    format: "percent"
  },
  roi: {
    id: "roi",
    label: "ROI",
    description: "Return on investment using approved promotional cost formulas.",
    format: "ratio"
  },
  "on-hand": {
    id: "on-hand",
    label: "On Hand",
    description: "On-hand inventory value for the approved scope.",
    format: "currency"
  },
  "in-stock": {
    id: "in-stock",
    label: "In Stock %",
    description: "Percentage of in-stock items for entitled assortment.",
    format: "percent"
  },
  "oos-count": {
    id: "oos-count",
    label: "Out of Stocks",
    description: "Count of out-of-stock items for the approved scope.",
    format: "count"
  },
  "days-of-supply": {
    id: "days-of-supply",
    label: "Days of Supply",
    description: "Estimated days of supply using approved inventory logic.",
    format: "number"
  },
  "active-customers": {
    id: "active-customers",
    label: "Active Customers",
    description: "Aggregated count of active customers within approved privacy-safe scope.",
    format: "count"
  },
  "new-customers": {
    id: "new-customers",
    label: "New Customers",
    description: "Aggregated count of newly acquired customers.",
    format: "count"
  },
  "repeat-rate": {
    id: "repeat-rate",
    label: "Repeat Purchase Rate",
    description: "Share of customers with repeat purchase behavior in approved aggregate form.",
    format: "percent"
  },
  "clv-proxy": {
    id: "clv-proxy",
    label: "Customer Lifetime Value",
    description: "Approved customer lifetime value proxy in aggregate form.",
    format: "currency"
  }
};

const recommendedQuestions = [
  "How did my brand perform in the last 12 weeks?",
  "Which promotions had the highest lift?",
  "Which SKUs are at risk of stockout?",
  "How did my products perform versus category average?",
  "What customer segments buy my brand most often?",
  "Summarize this month for my team."
];

const assistantWorkflowSources = {
  performance: {
    dataProductId: "partner-performance-overview",
    allowedDimensions: ["channel", "region", "category", "brand"]
  },
  promotions: {
    dataProductId: "promotion-performance-overview",
    allowedDimensions: ["category", "brand", "promoType", "region"]
  },
  inventory: {
    dataProductId: "assortment-supply-overview",
    allowedDimensions: ["category", "region", "riskLevel", "brand"]
  },
  customers: {
    dataProductId: "customer-insights-aggregate",
    allowedDimensions: ["segment", "geography", "category"]
  },
  benchmarking: {
    dataProductId: "partner-benchmark-overview",
    allowedDimensions: ["category", "brand", "region", "channel"]
  },
  reporting: {
    dataProductId: "governed-reporting-overview",
    allowedDimensions: ["category", "brand", "region"]
  },
  unsupported: {
    dataProductId: "unsupported-request",
    allowedDimensions: []
  }
} as const;

function metricDefinitionsForIds(metricIds: string[]): MetricDefinitionRef[] {
  return metricIds
    .map((metricId) => metricCatalog[metricId])
    .filter((metric): metric is MetricDefinitionRef => Boolean(metric));
}

function scopeFilters(viewer: ViewerContext): AppliedFilter[] {
  return [
    {
      field: "brandScope",
      label: "Entitled Brands",
      values: viewer.brandScope
    },
    {
      field: "categoryScope",
      label: "Entitled Categories",
      values: viewer.categoryScope
    }
  ];
}

function actorAttributes(viewer: ViewerContext) {
  return {
    tenantId: viewer.tenantId,
    userId: viewer.userId,
    role: viewer.role,
    authMethod: viewer.session.authMethod
  };
}

function sanitizeTable(table: TableBlock, viewer: ViewerContext): TableBlock {
  const sensitiveColumns = new Set(["customerId", "customerKey", "email"]);
  const columns = table.columns.filter((column) => !sensitiveColumns.has(column.id));

  const rows = table.rows
    .filter((row) => {
      const brand = row.brand;
      const category = row.category;

      const brandAllowed =
        brand === undefined || viewer.role === "admin" || viewer.brandScope.includes(String(brand));
      const categoryAllowed =
        category === undefined ||
        viewer.role === "admin" ||
        viewer.categoryScope.includes(String(category));

      return brandAllowed && categoryAllowed;
    })
    .map((row) =>
      Object.fromEntries(
        Object.entries(row).filter(([key]) => !sensitiveColumns.has(key))
      )
    );

  return {
    ...table,
    columns,
    rows
  };
}

function sanitizeChart(chart: ChartBlock): ChartBlock {
  return chart;
}

function sanitizeDashboard<T extends { kpis: Array<{ metricId: string }>; charts: ChartBlock[]; tables: TableBlock[] }>(
  viewer: ViewerContext,
  dashboard: T
): T & { metricDefinitions: MetricDefinitionRef[] } {
  const tables = dashboard.tables.map((table) => sanitizeTable(table, viewer));
  const charts = dashboard.charts.map((chart) => sanitizeChart(chart));

  return {
    ...dashboard,
    charts,
    tables,
    metricDefinitions: metricDefinitionsForIds(dashboard.kpis.map((kpi) => kpi.metricId))
  };
}

function ensureModule(viewer: ViewerContext, module: Module): void {
  if (!viewer.modules.includes(module)) {
    throw new ApiError(403, "FORBIDDEN", `Viewer is not entitled for module "${module}".`);
  }
}

function ensureAggregateSafe(table: TableBlock): TableBlock {
  return sanitizeTable(table, {
    userId: "system",
    email: "system@example.com",
    tenantId: "system",
    tenantName: "System",
    role: "admin",
    modules: [],
    brandScope: [],
    categoryScope: [],
    access: {
      modules: [],
      brandScope: [],
      categoryScope: [],
      exportFormats: ["csv"]
    },
    session: {
      sessionId: "session-system",
      authMethod: "password",
      status: "active",
      issuedAt: "2026-04-22T00:00:00.000Z",
      expiresAt: "2026-04-22T12:00:00.000Z"
    },
    legalAcknowledgements: []
  });
}

function buildAssistantTraceability(
  viewer: ViewerContext,
  workflow: AssistantResponse["workflow"],
  providerName: string,
  metricIds: string[]
): AssistantTraceability {
  const source = assistantWorkflowSources[workflow];

  return {
    decisionPolicy: "approved-metrics-only",
    source: {
      dataProductId: source.dataProductId,
      dataProductVersion: "2026.04",
      semanticLayer: "approved-retail-metrics",
      provider: providerName,
      metricIds,
      allowedDimensions: [...source.allowedDimensions]
    },
    scope: {
      tenantId: viewer.tenantId,
      brandScope: viewer.brandScope,
      categoryScope: viewer.categoryScope
    }
  };
}

export class IntelligenceService {
  constructor(
    private readonly provider: RetailDataProvider,
    private readonly exportStore: ExportStore
  ) {}

  async getHome(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<HomeResponse> {
    ensureModule(viewer, "home");
    trace.record(eventNames.dashboardRequested, {
      route: "home",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = await this.provider.getHomeSeed({ viewer, timeRange, appliedFilters });
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      metricDefinitions: metricDefinitionsForIds(seed.kpis.map((kpi) => kpi.metricId))
    };
    trace.record(eventNames.dashboardRequested, {
      route: "home",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getExecutiveDashboard(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<ExecutiveDashboardResponse> {
    ensureModule(viewer, "executive_dashboard");
    trace.record(eventNames.dashboardRequested, {
      route: "executive",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = sanitizeDashboard(viewer, await this.provider.getExecutiveDashboardSeed({ viewer, timeRange, appliedFilters }));
    const categoryContribution = seed.tables[0] ?? {
      title: "Category Contribution",
      columns: [],
      rows: []
    };
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      categoryContribution
    };
    trace.record(eventNames.dashboardRequested, {
      route: "executive",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getPartnerDashboard(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<PartnerDashboardResponse> {
    ensureModule(viewer, "partner_dashboard");
    trace.record(eventNames.dashboardRequested, {
      route: "partner",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = sanitizeDashboard(viewer, await this.provider.getPartnerDashboardSeed({ viewer, timeRange, appliedFilters }));
    const benchmarkSummary = seed.tables[0] ?? {
      title: "Benchmark Summary",
      columns: [],
      rows: []
    };
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      benchmarkSummary
    };
    trace.record(eventNames.dashboardRequested, {
      route: "partner",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getPromotionDashboard(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ) {
    ensureModule(viewer, "promotions");
    trace.record(eventNames.dashboardRequested, {
      route: "promotion",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = sanitizeDashboard(viewer, await this.provider.getPromotionDashboardSeed({ viewer, timeRange, appliedFilters }));
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      topPromotions: seed.tables[0] ?? {
        title: "Top Promotions",
        columns: [],
        rows: []
      }
    };
    trace.record(eventNames.dashboardRequested, {
      route: "promotion",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getAssortmentSupplyDashboard(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ) {
    ensureModule(viewer, "assortment_supply");
    trace.record(eventNames.dashboardRequested, {
      route: "assortment-supply",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = sanitizeDashboard(viewer, await this.provider.getAssortmentSupplySeed({ viewer, timeRange, appliedFilters }));
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      atRiskItems: seed.tables[0] ?? {
        title: "At Risk Items",
        columns: [],
        rows: []
      }
    };
    trace.record(eventNames.dashboardRequested, {
      route: "assortment-supply",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getCustomerInsightsDashboard(
    viewer: ViewerContext,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<CustomerInsightsResponse> {
    ensureModule(viewer, "customers");
    trace.record(eventNames.dashboardRequested, {
      route: "customers",
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const seed = sanitizeDashboard(viewer, await this.provider.getCustomerInsightsSeed({ viewer, timeRange, appliedFilters }));
    const response = {
      ...seed,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      segmentSummary: ensureAggregateSafe(
        seed.tables[0] ?? {
          title: "Segment Summary",
          columns: [],
          rows: []
        }
      )
    };
    trace.record(eventNames.dashboardRequested, {
      route: "customers",
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return response;
  }

  async getRecentConversations(
    viewer: ViewerContext,
    trace: TraceContext
  ): Promise<RecentConversationsResponse> {
    ensureModule(viewer, "ai_assistant");
    trace.record(eventNames.assistantConversationsRequested, {
      outcome: "started",
      ...actorAttributes(viewer)
    });
    const conversations = await this.provider.listConversations(viewer);
    trace.record(eventNames.assistantConversationsRequested, {
      outcome: "completed",
      ...actorAttributes(viewer)
    });
    return {
      conversations,
      recommendedQuestions
    };
  }

  private isUnsafePrompt(prompt: string): boolean {
    const normalized = prompt.toLowerCase();
    return ["customer id", "email address", "pii", "raw warehouse", "sql"].some((phrase) =>
      normalized.includes(phrase)
    );
  }

  private needsClarification(prompt: string, workflow: string): boolean {
    const normalized = prompt.toLowerCase();
    if (workflow === "performance" && !/(brand|category|sales|sku)/.test(normalized)) {
      return true;
    }

    return /\b(it|this|that)\b/.test(normalized) && !/(brand|promotion|inventory|customer|report)/.test(normalized);
  }

  private hasGenericAmbiguity(prompt: string): boolean {
    const normalized = prompt.toLowerCase();
    return /\b(it|this|that)\b/.test(normalized) && !/(brand|promotion|inventory|customer|report)/.test(normalized);
  }

  async queryAssistant(
    viewer: ViewerContext,
    request: AssistantQueryRequest,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<AssistantResponse> {
    ensureModule(viewer, "ai_assistant");
    trace.record(eventNames.assistantQuery, { outcome: "started", ...actorAttributes(viewer) });

    if (this.isUnsafePrompt(request.prompt)) {
      trace.record(eventNames.assistantQuery, {
        outcome: "governed-failure",
        ...actorAttributes(viewer),
        workflow: "unsupported"
      });

      return {
        workflow: "unsupported",
        status: "unsupported",
        summary: "That request is not supported because it asks for unauthorized raw or sensitive data.",
        timeRange,
        appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
        freshness,
        metricDefinitions: [],
        relatedDashboards: [],
        suggestions: recommendedQuestions.slice(0, 3),
        traceability: buildAssistantTraceability(viewer, "unsupported", this.provider.providerName, [])
      };
    }

    if (this.hasGenericAmbiguity(request.prompt)) {
      trace.record(eventNames.assistantQuery, {
        outcome: "clarification-required",
        ...actorAttributes(viewer),
        workflow: "performance"
      });

      return {
        workflow: "performance",
        status: "clarification_required",
        summary: "I need one more detail before I can answer within the governed metric model.",
        clarificationQuestion: "Which brand, category, or business area should I analyze?",
        timeRange,
        appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
        freshness,
        metricDefinitions: [],
        relatedDashboards: [],
        suggestions: recommendedQuestions.slice(0, 3),
        traceability: buildAssistantTraceability(viewer, "performance", this.provider.providerName, [])
      };
    }

    const workflow = classifyAssistantWorkflow(request.prompt);
    if (workflow === "unsupported") {
      trace.record(eventNames.assistantQuery, {
        outcome: "governed-failure",
        ...actorAttributes(viewer),
        workflow
      });

      return {
        workflow,
        status: "unsupported",
        summary: "This question is outside the approved workflows for the current release.",
        timeRange,
        appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
        freshness,
        metricDefinitions: [],
        relatedDashboards: [],
        suggestions: recommendedQuestions.slice(0, 3),
        traceability: buildAssistantTraceability(viewer, workflow, this.provider.providerName, [])
      };
    }

    if (this.needsClarification(request.prompt, workflow)) {
      trace.record(eventNames.assistantQuery, {
        outcome: "clarification-required",
        ...actorAttributes(viewer),
        workflow
      });

      return {
        workflow,
        status: "clarification_required",
        summary: "I need one more detail before I can answer within the governed metric model.",
        clarificationQuestion: "Which brand, category, or business area should I analyze?",
        timeRange,
        appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
        freshness,
        metricDefinitions: [],
        relatedDashboards: [],
        suggestions: recommendedQuestions.slice(0, 3),
        traceability: buildAssistantTraceability(viewer, workflow, this.provider.providerName, [])
      };
    }

    const dashboardMap = {
      performance: await this.getPartnerDashboard(viewer, timeRange, appliedFilters, trace),
      promotions: await this.getPromotionDashboard(viewer, timeRange, appliedFilters, trace),
      inventory: await this.getAssortmentSupplyDashboard(viewer, timeRange, appliedFilters, trace),
      customers: await this.getCustomerInsightsDashboard(viewer, timeRange, appliedFilters, trace),
      benchmarking: await this.getPartnerDashboard(viewer, timeRange, appliedFilters, trace),
      reporting: await this.getPartnerDashboard(viewer, timeRange, appliedFilters, trace)
    } as const;

    const selected = dashboardMap[workflow];
    const response: AssistantResponse = {
      workflow,
      status: "answered",
      summary:
        workflow === "promotions"
          ? "Your top promotions are driving positive lift, with Friends & Family leading on incremental sales and ROI."
          : workflow === "inventory"
            ? "Inventory risk is concentrated in a small set of high-velocity SKUs, especially in Beauty."
            : workflow === "customers"
              ? "Loyalists remain the largest customer segment in the approved aggregate view, and repeat rate is improving."
              : workflow === "benchmarking"
                ? "Your products are outperforming category average in Beauty and Women's within the current scope."
                : workflow === "reporting"
                  ? "You can export the current governed report views directly from the Reports area."
                  : `${viewer.brandScope[0] ?? "Your brand"} is performing ahead of the prior period within the approved scope.`,
      chart: selected.charts[0],
      table: selected.tables[0],
      timeRange: selected.timeRange,
      appliedFilters: selected.appliedFilters,
      freshness: selected.freshness,
      metricDefinitions: selected.metricDefinitions,
      relatedDashboards:
        workflow === "promotions"
          ? [{ id: "promotion", label: "Promotion Performance", href: "/dashboards/promotion" }]
          : workflow === "inventory"
            ? [{ id: "assortment", label: "Assortment & Supply", href: "/dashboards/assortment-supply" }]
            : workflow === "customers"
              ? [{ id: "customers", label: "Customer Insights", href: "/dashboards/customers" }]
              : [{ id: "partner", label: "Supplier Dashboard", href: "/dashboards/partner" }],
      suggestions: recommendedQuestions.slice(1, 4),
      traceability: buildAssistantTraceability(
        viewer,
        workflow,
        this.provider.providerName,
        selected.metricDefinitions.map((metric) => metric.id)
      )
    };

    trace.record(eventNames.assistantQuery, {
      outcome: "completed",
      ...actorAttributes(viewer),
      workflow
    });

    return response;
  }

  async listReports(viewer: ViewerContext, trace: TraceContext): Promise<ReportsListResponse> {
    ensureModule(viewer, "reports");
    trace.record(eventNames.reportRead, { outcome: "started", route: "list", ...actorAttributes(viewer) });
    const reports = await this.provider.listReports(viewer);
    trace.record(eventNames.reportRead, { outcome: "completed", route: "list", ...actorAttributes(viewer) });
    return { reports };
  }

  async getReportDetail(
    viewer: ViewerContext,
    reportId: string,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<ReportDetailResponse> {
    ensureModule(viewer, "reports");
    const reports = await this.provider.listReports(viewer);
    const report = reports.find((candidate) => candidate.id === reportId);

    if (!report) {
      throw new ApiError(404, "NOT_FOUND", `Report "${reportId}" was not found.`);
    }

    trace.record(eventNames.reportRead, { outcome: "started", route: "detail", ...actorAttributes(viewer) });
    const preview = await this.buildReportPreview(viewer, report.module, timeRange, appliedFilters, trace);
    trace.record(eventNames.reportRead, { outcome: "completed", route: "detail", ...actorAttributes(viewer) });

    return {
      report,
      preview,
      timeRange,
      appliedFilters: [...appliedFilters, ...scopeFilters(viewer)],
      freshness,
      metricDefinitions: []
    };
  }

  private async buildReportPreview(
    viewer: ViewerContext,
    module: Module,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ): Promise<TableBlock> {
    switch (module) {
      case "executive_dashboard":
        return (await this.getExecutiveDashboard(viewer, timeRange, appliedFilters, trace)).categoryContribution;
      case "partner_dashboard":
        return (await this.getPartnerDashboard(viewer, timeRange, appliedFilters, trace)).benchmarkSummary;
      case "promotions":
        return (await this.getPromotionDashboard(viewer, timeRange, appliedFilters, trace)).topPromotions;
      case "assortment_supply":
        return (await this.getAssortmentSupplyDashboard(viewer, timeRange, appliedFilters, trace)).atRiskItems;
      case "customers":
        return ensureAggregateSafe(
          (await this.getCustomerInsightsDashboard(viewer, timeRange, appliedFilters, trace)).segmentSummary
        );
      default:
        throw new ApiError(400, "BAD_REQUEST", `Module "${module}" does not support report previews.`);
    }
  }

  async createExport(
    viewer: ViewerContext,
    reportId: string,
    payload: unknown,
    timeRange: TimeRange,
    appliedFilters: AppliedFilter[],
    trace: TraceContext
  ) {
    ensureModule(viewer, "reports");
    const request = createExportRequestSchema.parse(payload);
    if (request.format !== "csv") {
      throw new ApiError(400, "BAD_REQUEST", "Only CSV exports are supported.");
    }
    if (!viewer.access.exportFormats.includes(request.format)) {
      throw new ApiError(403, "FORBIDDEN", `Viewer is not entitled for ${request.format.toUpperCase()} exports.`);
    }

    const reportDetail = await this.getReportDetail(viewer, reportId, timeRange, appliedFilters, trace);
    trace.record(eventNames.exportCreated, { outcome: "started", reportId, ...actorAttributes(viewer) });
    const exportJob = this.exportStore.createExport(viewer, reportId, reportDetail.preview);
    trace.record(eventNames.exportCreated, { outcome: "completed", reportId, ...actorAttributes(viewer) });
    return exportJob;
  }

  getExport(viewer: ViewerContext, exportId: string, trace: TraceContext) {
    ensureModule(viewer, "reports");
    const exportRecord = this.exportStore.getExport(viewer, exportId);

    if (!exportRecord) {
      throw new ApiError(404, "NOT_FOUND", `Export "${exportId}" was not found.`);
    }

    trace.record(eventNames.exportRead, { outcome: "completed", exportId, ...actorAttributes(viewer) });
    return {
      export: exportRecord.metadata
    };
  }

  getExportContent(viewer: ViewerContext, exportId: string, trace: TraceContext) {
    ensureModule(viewer, "reports");
    const exportRecord = this.exportStore.getExport(viewer, exportId);

    if (!exportRecord) {
      throw new ApiError(404, "NOT_FOUND", `Export "${exportId}" was not found.`);
    }

    trace.record(eventNames.exportDownloaded, {
      outcome: "completed",
      exportId,
      ...actorAttributes(viewer)
    });

    return exportRecord;
  }

  getMetricDefinitions(ids: string[]): MetricDefinitionRef[] {
    return metricDefinitionsForIds(ids);
  }
}
