import type {
  AlertItem,
  AssistantConversationSummary,
  AppliedFilter,
  ChartBlock,
  InsightItem,
  KpiCard,
  RecentReport,
  ReportSummary,
  TableBlock,
  TimeRange,
  ViewerContext
} from "@intelligence-exchange/shared";

export type ScopedRequest = {
  viewer: ViewerContext;
  timeRange: TimeRange;
  appliedFilters: AppliedFilter[];
};

export type DashboardSeed = {
  title: string;
  kpis: KpiCard[];
  insights: InsightItem[];
  alerts: AlertItem[];
  charts: ChartBlock[];
  tables: TableBlock[];
};

export type HomeSeed = {
  title: string;
  welcomeMessage: string;
  kpis: KpiCard[];
  quickInsights: InsightItem[];
  alerts: AlertItem[];
  recommendedActions: string[];
  recommendedQuestions: string[];
  recentReports: RecentReport[];
  favoriteDashboards: Array<{ id: string; label: string; href: string }>;
};

export interface RetailDataProvider {
  readonly providerName: string;
  getHomeSeed(input: ScopedRequest): Promise<HomeSeed>;
  getExecutiveDashboardSeed(input: ScopedRequest): Promise<DashboardSeed>;
  getPartnerDashboardSeed(input: ScopedRequest): Promise<DashboardSeed>;
  getPromotionDashboardSeed(input: ScopedRequest): Promise<DashboardSeed>;
  getAssortmentSupplySeed(input: ScopedRequest): Promise<DashboardSeed>;
  getCustomerInsightsSeed(input: ScopedRequest): Promise<DashboardSeed>;
  listReports(viewer: ViewerContext): Promise<ReportSummary[]>;
  listConversations(viewer: ViewerContext): Promise<AssistantConversationSummary[]>;
}
