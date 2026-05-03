import { z } from "zod";

export const exchangeTaskSchema = z.object({
  task_id: z.string(),
  user_goal: z.string(),
  constraints: z.array(z.string()).default([]),
  context: z.record(z.string()).default({})
});

export type ExchangeTask = z.infer<typeof exchangeTaskSchema>;

export const executionPlanSchema = z.object({
  owner: z.string(),
  trace_id: z.string(),
  specialists: z.array(z.string()),
  notes: z.array(z.string())
});

export type ExecutionPlan = z.infer<typeof executionPlanSchema>;

export const roleSchema = z.enum(["admin", "partner"]);
export type Role = z.infer<typeof roleSchema>;

export const moduleSchema = z.enum([
  "home",
  "ai_assistant",
  "executive_dashboard",
  "partner_dashboard",
  "promotions",
  "assortment_supply",
  "customers",
  "reports",
  "admin"
]);
export type Module = z.infer<typeof moduleSchema>;

export const exportFormatSchema = z.literal("csv");
export type ExportFormat = z.infer<typeof exportFormatSchema>;

export const sessionAuthMethodSchema = z.enum(["demo_header", "sso", "password"]);
export type SessionAuthMethod = z.infer<typeof sessionAuthMethodSchema>;

export const sessionContextSchema = z.object({
  sessionId: z.string(),
  authMethod: sessionAuthMethodSchema,
  status: z.literal("active"),
  issuedAt: z.string(),
  expiresAt: z.string()
});
export type SessionContext = z.infer<typeof sessionContextSchema>;

export const legalAcknowledgementSchema = z.object({
  policyId: z.string(),
  policyVersion: z.string(),
  acknowledgedAt: z.string()
});
export type LegalAcknowledgement = z.infer<typeof legalAcknowledgementSchema>;

export const viewerAccessSchema = z.object({
  modules: z.array(moduleSchema),
  brandScope: z.array(z.string()),
  categoryScope: z.array(z.string()),
  exportFormats: z.array(exportFormatSchema)
});
export type ViewerAccess = z.infer<typeof viewerAccessSchema>;

export const viewerContextSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  tenantId: z.string(),
  tenantName: z.string(),
  role: roleSchema,
  modules: z.array(moduleSchema),
  brandScope: z.array(z.string()),
  categoryScope: z.array(z.string()),
  access: viewerAccessSchema,
  session: sessionContextSchema,
  legalAcknowledgements: z.array(legalAcknowledgementSchema)
});
export type ViewerContext = z.infer<typeof viewerContextSchema>;

export const timeRangeSchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  label: z.string().optional()
});
export type TimeRange = z.infer<typeof timeRangeSchema>;

export const appliedFilterSchema = z.object({
  field: z.string(),
  label: z.string(),
  values: z.array(z.string())
});
export type AppliedFilter = z.infer<typeof appliedFilterSchema>;

export const freshnessInfoSchema = z.object({
  asOf: z.string(),
  sla: z.string()
});
export type FreshnessInfo = z.infer<typeof freshnessInfoSchema>;

export const metricFormatSchema = z.enum(["currency", "number", "percent", "count", "ratio", "text"]);
export type MetricFormat = z.infer<typeof metricFormatSchema>;

export const metricDefinitionRefSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  format: metricFormatSchema
});
export type MetricDefinitionRef = z.infer<typeof metricDefinitionRefSchema>;

export const deltaDirectionSchema = z.enum(["positive", "negative", "neutral"]);
export type DeltaDirection = z.infer<typeof deltaDirectionSchema>;

export const kpiCardSchema = z.object({
  metricId: z.string(),
  label: z.string(),
  value: z.string(),
  comparisonLabel: z.string(),
  delta: z.string(),
  deltaDirection: deltaDirectionSchema
});
export type KpiCard = z.infer<typeof kpiCardSchema>;

export const insightSeveritySchema = z.enum(["info", "warning", "critical"]);
export type InsightSeverity = z.infer<typeof insightSeveritySchema>;

export const insightItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  severity: insightSeveritySchema
});
export type InsightItem = z.infer<typeof insightItemSchema>;

export const alertItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  severity: insightSeveritySchema
});
export type AlertItem = z.infer<typeof alertItemSchema>;

export const trendPointSchema = z.object({
  label: z.string(),
  value: z.number(),
  comparisonValue: z.number().optional()
});
export type TrendPoint = z.infer<typeof trendPointSchema>;

export const seriesSchema = z.object({
  id: z.string(),
  label: z.string(),
  points: z.array(trendPointSchema)
});
export type Series = z.infer<typeof seriesSchema>;

export const tableColumnKindSchema = z.enum([
  "currency",
  "number",
  "percent",
  "count",
  "ratio",
  "text",
  "date"
]);
export type TableColumnKind = z.infer<typeof tableColumnKindSchema>;

export const chartColorPaletteSchema = z.object({
  primary: z.string(),
  secondary: z.string(),
  positive: z.string(),
  negative: z.string(),
  neutral: z.string(),
  accent: z.string().default("#c8102e")
});
export type ChartColorPalette = z.infer<typeof chartColorPaletteSchema>;

export const defaultChartColors = {
  primary: "#c8102e",
  secondary: "#667085",
  positive: "#1e9c58",
  negative: "#d44848",
  neutral: "#2f5fb0",
  accent: "#c8102e"
} as const;

export const tableColumnSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: tableColumnKindSchema
});
export type TableColumn = z.infer<typeof tableColumnSchema>;

const tableCellValueSchema = z.union([z.string(), z.number(), z.null()]);
export type TableCellValue = z.infer<typeof tableCellValueSchema>;

export const tableRowSchema = z.record(tableCellValueSchema);
export type TableRow = z.infer<typeof tableRowSchema>;

export const chartBlockSchema = z.object({
  title: z.string(),
  series: z.array(seriesSchema)
});
export type ChartBlock = z.infer<typeof chartBlockSchema>;

export const tableBlockSchema = z.object({
  title: z.string(),
  columns: z.array(tableColumnSchema),
  rows: z.array(tableRowSchema)
});
export type TableBlock = z.infer<typeof tableBlockSchema>;

export const dashboardLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string()
});
export type DashboardLink = z.infer<typeof dashboardLinkSchema>;

const responseContextSchema = z.object({
  timeRange: timeRangeSchema,
  appliedFilters: z.array(appliedFilterSchema),
  freshness: freshnessInfoSchema,
  metricDefinitions: z.array(metricDefinitionRefSchema)
});

const dashboardBaseSchema = responseContextSchema.extend({
  title: z.string(),
  kpis: z.array(kpiCardSchema),
  insights: z.array(insightItemSchema),
  alerts: z.array(alertItemSchema),
  charts: z.array(chartBlockSchema),
  tables: z.array(tableBlockSchema)
});

export const recentReportSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  lastRunAt: z.string(),
  createdBy: z.string()
});
export type RecentReport = z.infer<typeof recentReportSchema>;

export const homeResponseSchema = responseContextSchema.extend({
  title: z.string(),
  welcomeMessage: z.string(),
  kpis: z.array(kpiCardSchema),
  quickInsights: z.array(insightItemSchema),
  alerts: z.array(alertItemSchema),
  recommendedActions: z.array(z.string()),
  recommendedQuestions: z.array(z.string()),
  recentReports: z.array(recentReportSchema),
  favoriteDashboards: z.array(dashboardLinkSchema)
});
export type HomeResponse = z.infer<typeof homeResponseSchema>;

export const executiveDashboardResponseSchema = dashboardBaseSchema.extend({
  categoryContribution: tableBlockSchema
});
export type ExecutiveDashboardResponse = z.infer<typeof executiveDashboardResponseSchema>;

export const partnerDashboardResponseSchema = dashboardBaseSchema.extend({
  benchmarkSummary: tableBlockSchema
});
export type PartnerDashboardResponse = z.infer<typeof partnerDashboardResponseSchema>;

export const promotionDashboardResponseSchema = dashboardBaseSchema.extend({
  topPromotions: tableBlockSchema
});
export type PromotionDashboardResponse = z.infer<typeof promotionDashboardResponseSchema>;

export const assortmentSupplyResponseSchema = dashboardBaseSchema.extend({
  atRiskItems: tableBlockSchema
});
export type AssortmentSupplyResponse = z.infer<typeof assortmentSupplyResponseSchema>;

export const customerInsightsResponseSchema = dashboardBaseSchema.extend({
  segmentSummary: tableBlockSchema
});
export type CustomerInsightsResponse = z.infer<typeof customerInsightsResponseSchema>;

export const assistantWorkflowSchema = z.enum([
  "performance",
  "promotions",
  "inventory",
  "customers",
  "benchmarking",
  "reporting",
  "unsupported"
]);
export type AssistantWorkflow = z.infer<typeof assistantWorkflowSchema>;

export const assistantConversationSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  workflow: assistantWorkflowSchema,
  lastMessageAt: z.string()
});
export type AssistantConversationSummary = z.infer<typeof assistantConversationSummarySchema>;

export const recentConversationsResponseSchema = z.object({
  conversations: z.array(assistantConversationSummarySchema),
  recommendedQuestions: z.array(z.string())
});
export type RecentConversationsResponse = z.infer<typeof recentConversationsResponseSchema>;

export const assistantQueryRequestSchema = z.object({
  prompt: z.string().min(3),
  conversationId: z.string().optional()
});
export type AssistantQueryRequest = z.infer<typeof assistantQueryRequestSchema>;

export const assistantStatusSchema = z.enum(["answered", "clarification_required", "unsupported"]);
export type AssistantStatus = z.infer<typeof assistantStatusSchema>;

export const assistantSourceSchema = z.object({
  dataProductId: z.string(),
  dataProductVersion: z.string(),
  semanticLayer: z.string(),
  provider: z.string(),
  metricIds: z.array(z.string()),
  allowedDimensions: z.array(z.string())
});
export type AssistantSource = z.infer<typeof assistantSourceSchema>;

export const assistantTraceabilitySchema = z.object({
  decisionPolicy: z.literal("approved-metrics-only"),
  source: assistantSourceSchema,
  scope: z.object({
    tenantId: z.string(),
    brandScope: z.array(z.string()),
    categoryScope: z.array(z.string())
  })
});
export type AssistantTraceability = z.infer<typeof assistantTraceabilitySchema>;

export const assistantResponseSchema = responseContextSchema.extend({
  workflow: assistantWorkflowSchema,
  status: assistantStatusSchema,
  summary: z.string(),
  clarificationQuestion: z.string().optional(),
  chart: chartBlockSchema.optional(),
  table: tableBlockSchema.optional(),
  relatedDashboards: z.array(dashboardLinkSchema),
  suggestions: z.array(z.string()),
  traceability: assistantTraceabilitySchema
});
export type AssistantResponse = z.infer<typeof assistantResponseSchema>;

export const reportSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  module: moduleSchema,
  createdBy: z.string(),
  lastRunAt: z.string(),
  exportFormats: z.array(exportFormatSchema)
});
export type ReportSummary = z.infer<typeof reportSummarySchema>;

export const reportsListResponseSchema = z.object({
  reports: z.array(reportSummarySchema)
});
export type ReportsListResponse = z.infer<typeof reportsListResponseSchema>;

export const reportDetailResponseSchema = responseContextSchema.extend({
  report: reportSummarySchema,
  preview: tableBlockSchema
});
export type ReportDetailResponse = z.infer<typeof reportDetailResponseSchema>;

export const createExportRequestSchema = z.object({
  format: exportFormatSchema
});
export type CreateExportRequest = z.infer<typeof createExportRequestSchema>;

export const exportStatusSchema = z.enum(["pending", "completed", "failed"]);
export type ExportStatus = z.infer<typeof exportStatusSchema>;

export const exportFileMetadataSchema = z.object({
  exportId: z.string(),
  reportId: z.string(),
  fileName: z.string(),
  format: exportFormatSchema,
  rowCount: z.number(),
  createdAt: z.string(),
  status: exportStatusSchema,
  downloadUrl: z.string().optional()
});
export type ExportFileMetadata = z.infer<typeof exportFileMetadataSchema>;

export const exportJobResponseSchema = z.object({
  export: exportFileMetadataSchema
});
export type ExportJobResponse = z.infer<typeof exportJobResponseSchema>;

export function successEnvelopeSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    ok: z.literal(true),
    traceId: z.string(),
    viewer: viewerContextSchema,
    data: dataSchema
  });
}

export const errorCodeSchema = z.enum([
  "UNAUTHORIZED",
  "FORBIDDEN",
  "BAD_REQUEST",
  "NOT_FOUND",
  "INTERNAL_ERROR"
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const errorEnvelopeSchema = z.object({
  ok: z.literal(false),
  traceId: z.string(),
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    details: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional()
  })
});
export type ErrorEnvelope = z.infer<typeof errorEnvelopeSchema>;
