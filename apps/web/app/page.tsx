"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { AssistantResponse, ChartBlock, DashboardLink, KpiCard, ReportSummary, TableBlock } from "@intelligence-exchange/shared";
import { defaultChartColors } from "@intelligence-exchange/shared";
import canonicalRetailMockData from "../../../fixtures/mock-data/canonical/macys-retail-canonical.json";
import governedBackendMockData from "../../../fixtures/mock-data/derived/governed-backend.json";
import { displayNameFromEmail, firstNameFromDisplayName, initialsFromDisplayName } from "./name-from-email";
import { UsHeatmap } from "./us-heatmap";

type ScreenId =
  | "sign-in"
  | "home"
  | "assistant"
  | "executive"
  | "supplier"
  | "promotion"
  | "assortment"
  | "customer"
  | "reports"
  | "dashboards.executive-overview"
  | "dashboards.sales-trends"
  | "dashboards.category-performance"
  | "dashboards.supplier-performance"
  | "promotions.supplier-dashboard"
  | "promotions.brand-performance"
  | "promotions.sku-performance"
  | "promotions.distribution"
  | "promotions.performance"
  | "promotions.calendar"
  | "promotions.funding-roi"
  | "assortment.inventory-overview"
  | "assortment.assortment"
  | "assortment.replenishment"
  | "assortment.new-arrivals"
  | "customers.overview"
  | "customers.segments"
  | "customers.behavior"
  | "customers.loyalty"
  | "reports.my-reports"
  | "reports.shared-with-me"
  | "reports.scheduled"
  | "data-studio.catalog"
  | "data-studio.metrics"
  | "data-studio.data-products"
  | "data-studio.access-requests"
  | "data-studio.workspace"
  | "settings.profile"
  | "settings.organization"
  | "settings.notifications"
  | "settings.preferences"
  | "settings.access-roles"
  | "settings.integrations"
  | "help.center"
  | "help.guided-workflows"
  | "help.contact-support"
  | "help.release-notes"
  | "help.governance-faq";

type LegacyScreenId = "executive" | "supplier" | "promotion" | "assortment" | "customer" | "reports";

type CanonicalScreenId = Exclude<ScreenId, LegacyScreenId>;

type RootNavId = "home" | "assistant" | "dashboards" | "promotions" | "assortment" | "customers" | "reports" | "data-studio" | "settings" | "help";

type Metric = {
  label: string;
  value: string;
  delta?: string;
  context?: string;
  tone?: "positive" | "negative" | "neutral";
};

type IconName =
  | "home"
  | "assistant"
  | "dashboard"
  | "promotions"
  | "assortment"
  | "customers"
  | "reports"
  | "data"
  | "settings"
  | "help"
  | "search"
  | "bell"
  | "filter"
  | "more"
  | "download"
  | "copy"
  | "lock"
  | "eye"
  | "chevron-down"
  | "chevron-left"
  | "question"
  | "send";

type NavItem = {
  navId?: RootNavId;
  target?: ScreenId;
  label: string;
  icon: IconName;
};

type SubnavItem = {
  label: string;
  target: ScreenId;
};

type RouteSpec = {
  path: string;
  hash: string;
  label: string;
  root: RootNavId | null;
  kind: "leaf" | "shell";
};

type Segment = {
  label: string;
  value: string;
  share?: string;
  size: number;
  color: string;
};

type DateRangeId = "mtd" | "last12" | "qtd";

type DateRangeScenario = {
  id: DateRangeId;
  label: string;
  context: string;
  multiplier: number;
  deltaBoost: number;
  trendLift: number;
};

type ReportRecord = {
  id: string;
  name: string;
  description: string;
  lastRun: string;
  createdBy: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  response?: AssistantResponse;
};

type ShellState = {
  label: string;
  tone: "loading" | "error" | "restricted" | "empty";
  description: string;
};

type TrendMetricId = "sales" | "units" | "margin" | "average-ticket";

type TrendMetricView = {
  id: TrendMetricId;
  label: string;
  legendLabel: string;
  comparisonLabel: string;
  color: string;
  formatValue: (value: number) => string;
  getValue: (row: WeeklySalesRow) => number;
};

type WeeklySalesRow = {
  week: string;
  brand: string;
  category: string;
  netSalesM: number;
  unitsSold: number;
  grossMarginPct: number;
  channelMix: {
    Digital: number;
    Store: number;
  };
};

type CategoryPerformanceRow = {
  category: string;
  netSalesM: number;
  growthPct: number;
  grossMarginPct: number;
  digitalMixPct: number;
  skuCount: number;
  subcategoryCount: number;
  exceptionCount: number;
};

type SupplierScopeSummary = {
  brand: string;
  netSalesM: number;
  growthPct: number;
  grossMarginPct: number;
  digitalMixPct: number;
  skuCount: number;
  exceptionCount: number;
  categoryCount: number;
};

const routeSpecs: Record<CanonicalScreenId, RouteSpec> = {
  "sign-in": { path: "/signin", hash: "sign-in", label: "Sign In", root: null, kind: "shell" },
  "home": { path: "/home", hash: "home", label: "Home", root: "home", kind: "leaf" },
  "assistant": { path: "/assistant", hash: "assistant", label: "AI Assistant", root: "assistant", kind: "leaf" },
  "dashboards.executive-overview": {
    path: "/dashboards/executive-overview",
    hash: "dashboards/executive-overview",
    label: "Executive Overview",
    root: "dashboards",
    kind: "leaf"
  },
  "dashboards.sales-trends": {
    path: "/dashboards/sales-trends",
    hash: "dashboards/sales-trends",
    label: "Sales & Trends",
    root: "dashboards",
    kind: "shell"
  },
  "dashboards.category-performance": {
    path: "/dashboards/category-performance",
    hash: "dashboards/category-performance",
    label: "Category Performance",
    root: "dashboards",
    kind: "shell"
  },
  "dashboards.supplier-performance": {
    path: "/dashboards/supplier-performance",
    hash: "dashboards/supplier-performance",
    label: "Supplier Performance",
    root: "dashboards",
    kind: "leaf"
  },
  "promotions.supplier-dashboard": {
    path: "/promotions/supplier-dashboard",
    hash: "promotions/supplier-dashboard",
    label: "Supplier Dashboard",
    root: "promotions",
    kind: "shell"
  },
  "promotions.brand-performance": {
    path: "/promotions/brand-performance",
    hash: "promotions/brand-performance",
    label: "Brand Performance",
    root: "promotions",
    kind: "shell"
  },
  "promotions.sku-performance": {
    path: "/promotions/sku-performance",
    hash: "promotions/sku-performance",
    label: "SKU Performance",
    root: "promotions",
    kind: "shell"
  },
  "promotions.distribution": {
    path: "/promotions/distribution",
    hash: "promotions/distribution",
    label: "Distribution",
    root: "promotions",
    kind: "shell"
  },
  "promotions.performance": {
    path: "/promotions/performance",
    hash: "promotions/performance",
    label: "Promotion Performance",
    root: "promotions",
    kind: "leaf"
  },
  "promotions.calendar": {
    path: "/promotions/calendar",
    hash: "promotions/calendar",
    label: "Promotion Calendar",
    root: "promotions",
    kind: "shell"
  },
  "promotions.funding-roi": {
    path: "/promotions/funding-roi",
    hash: "promotions/funding-roi",
    label: "Funding & ROI",
    root: "promotions",
    kind: "shell"
  },
  "assortment.inventory-overview": {
    path: "/assortment-supply/inventory-overview",
    hash: "assortment/inventory-overview",
    label: "Inventory Overview",
    root: "assortment",
    kind: "leaf"
  },
  "assortment.assortment": {
    path: "/assortment-supply/assortment",
    hash: "assortment/assortment",
    label: "Assortment",
    root: "assortment",
    kind: "shell"
  },
  "assortment.replenishment": {
    path: "/assortment-supply/replenishment",
    hash: "assortment/replenishment",
    label: "Replenishment",
    root: "assortment",
    kind: "shell"
  },
  "assortment.new-arrivals": {
    path: "/assortment-supply/new-arrivals",
    hash: "assortment/new-arrivals",
    label: "New Arrivals",
    root: "assortment",
    kind: "shell"
  },
  "customers.overview": {
    path: "/customers/overview",
    hash: "customers/overview",
    label: "Customer Overview",
    root: "customers",
    kind: "leaf"
  },
  "customers.segments": {
    path: "/customers/segments",
    hash: "customers/segments",
    label: "Segments",
    root: "customers",
    kind: "shell"
  },
  "customers.behavior": {
    path: "/customers/behavior",
    hash: "customers/behavior",
    label: "Behavior",
    root: "customers",
    kind: "shell"
  },
  "customers.loyalty": {
    path: "/customers/loyalty",
    hash: "customers/loyalty",
    label: "Loyalty",
    root: "customers",
    kind: "shell"
  },
  "reports.my-reports": {
    path: "/reports/my-reports",
    hash: "reports/my-reports",
    label: "My Reports",
    root: "reports",
    kind: "leaf"
  },
  "reports.shared-with-me": {
    path: "/reports/shared-with-me",
    hash: "reports/shared-with-me",
    label: "Shared With Me",
    root: "reports",
    kind: "shell"
  },
  "reports.scheduled": {
    path: "/reports/scheduled",
    hash: "reports/scheduled",
    label: "Scheduled",
    root: "reports",
    kind: "shell"
  },
  "data-studio.catalog": {
    path: "/data-studio/catalog",
    hash: "data-studio/catalog",
    label: "Data Catalog",
    root: "data-studio",
    kind: "shell"
  },
  "data-studio.metrics": {
    path: "/data-studio/metric-definitions",
    hash: "data-studio/metric-definitions",
    label: "Metric Definitions",
    root: "data-studio",
    kind: "shell"
  },
  "data-studio.data-products": {
    path: "/data-studio/data-products",
    hash: "data-studio/data-products",
    label: "Data Products",
    root: "data-studio",
    kind: "shell"
  },
  "data-studio.access-requests": {
    path: "/data-studio/access-requests",
    hash: "data-studio/access-requests",
    label: "Access Requests",
    root: "data-studio",
    kind: "shell"
  },
  "data-studio.workspace": {
    path: "/data-studio/workspace",
    hash: "data-studio/workspace",
    label: "Query / Export Workspace",
    root: "data-studio",
    kind: "shell"
  },
  "settings.profile": {
    path: "/settings/profile",
    hash: "settings/profile",
    label: "Profile",
    root: "settings",
    kind: "shell"
  },
  "settings.organization": {
    path: "/settings/organization",
    hash: "settings/organization",
    label: "Organization",
    root: "settings",
    kind: "shell"
  },
  "settings.notifications": {
    path: "/settings/notifications",
    hash: "settings/notifications",
    label: "Notifications",
    root: "settings",
    kind: "shell"
  },
  "settings.preferences": {
    path: "/settings/preferences",
    hash: "settings/preferences",
    label: "Preferences",
    root: "settings",
    kind: "shell"
  },
  "settings.access-roles": {
    path: "/settings/access-roles",
    hash: "settings/access-roles",
    label: "Access & Roles",
    root: "settings",
    kind: "shell"
  },
  "settings.integrations": {
    path: "/settings/integrations",
    hash: "settings/integrations",
    label: "Integrations",
    root: "settings",
    kind: "shell"
  },
  "help.center": {
    path: "/help/center",
    hash: "help/center",
    label: "Help Center",
    root: "help",
    kind: "shell"
  },
  "help.guided-workflows": {
    path: "/help/guided-workflows",
    hash: "help/guided-workflows",
    label: "Guided Workflows",
    root: "help",
    kind: "shell"
  },
  "help.contact-support": {
    path: "/help/contact-support",
    hash: "help/contact-support",
    label: "Contact Support",
    root: "help",
    kind: "shell"
  },
  "help.release-notes": {
    path: "/help/release-notes",
    hash: "help/release-notes",
    label: "Release Notes",
    root: "help",
    kind: "shell"
  },
  "help.governance-faq": {
    path: "/help/data-governance-faq",
    hash: "help/data-governance-faq",
    label: "Data Governance FAQ",
    root: "help",
    kind: "shell"
  }
};

const routeRegistryCompatibility = {
  signin: { hash: "sign-in" }
};

const navItems: NavItem[] = [
  { navId: "home", target: "home", label: "Home", icon: "home" },
  { navId: "assistant", target: "assistant", label: "AI Assistant", icon: "assistant" },
  { navId: "dashboards", target: "dashboards.executive-overview", label: "Dashboards", icon: "dashboard" },
  { navId: "promotions", target: "promotions.supplier-dashboard", label: "Promotions", icon: "promotions" },
  { navId: "assortment", target: "assortment.inventory-overview", label: "Assortment & Supply", icon: "assortment" },
  { navId: "customers", target: "customers.overview", label: "Customers", icon: "customers" },
  { navId: "reports", target: "reports.my-reports", label: "Reports", icon: "reports" },
  { navId: "data-studio", label: "Data Studio", icon: "data" },
  { navId: "settings", label: "Settings", icon: "settings" },
  { navId: "help", label: "Help & Support", icon: "help" }
];

const defaultRouteByRoot: Record<RootNavId, ScreenId> = {
  home: "home",
  assistant: "assistant",
  dashboards: "dashboards.executive-overview",
  promotions: "promotions.supplier-dashboard",
  assortment: "assortment.inventory-overview",
  customers: "customers.overview",
  reports: "reports.my-reports",
  "data-studio": "data-studio.catalog",
  settings: "settings.profile",
  help: "help.center"
};

const subnavItems: Record<Exclude<RootNavId, "home" | "assistant">, SubnavItem[]> = {
  dashboards: [
    { label: "Executive Overview", target: "dashboards.executive-overview" },
    { label: "Sales & Trends", target: "dashboards.sales-trends" },
    { label: "Category Performance", target: "dashboards.category-performance" },
    { label: "Supplier Performance", target: "dashboards.supplier-performance" }
  ],
  promotions: [
    { label: "Supplier Dashboard", target: "promotions.supplier-dashboard" },
    { label: "Brand Performance", target: "promotions.brand-performance" },
    { label: "SKU Performance", target: "promotions.sku-performance" },
    { label: "Distribution", target: "promotions.distribution" },
    { label: "Promotion Performance", target: "promotions.performance" },
    { label: "Promotion Calendar", target: "promotions.calendar" },
    { label: "Funding & ROI", target: "promotions.funding-roi" }
  ],
  assortment: [
    { label: "Inventory Overview", target: "assortment.inventory-overview" },
    { label: "Assortment", target: "assortment.assortment" },
    { label: "Replenishment", target: "assortment.replenishment" },
    { label: "New Arrivals", target: "assortment.new-arrivals" }
  ],
  customers: [
    { label: "Customer Overview", target: "customers.overview" },
    { label: "Segments", target: "customers.segments" },
    { label: "Behavior", target: "customers.behavior" },
    { label: "Loyalty", target: "customers.loyalty" }
  ],
  reports: [
    { label: "My Reports", target: "reports.my-reports" },
    { label: "Shared With Me", target: "reports.shared-with-me" },
    { label: "Scheduled", target: "reports.scheduled" }
  ],
  "data-studio": [
    { label: "Data Catalog", target: "data-studio.catalog" },
    { label: "Metric Definitions", target: "data-studio.metrics" },
    { label: "Data Products", target: "data-studio.data-products" },
    { label: "Access Requests", target: "data-studio.access-requests" },
    { label: "Query / Export Workspace", target: "data-studio.workspace" }
  ],
  settings: [
    { label: "Profile", target: "settings.profile" },
    { label: "Organization", target: "settings.organization" },
    { label: "Notifications", target: "settings.notifications" },
    { label: "Preferences", target: "settings.preferences" },
    { label: "Access & Roles", target: "settings.access-roles" },
    { label: "Integrations", target: "settings.integrations" }
  ],
  help: [
    { label: "Help Center", target: "help.center" },
    { label: "Guided Workflows", target: "help.guided-workflows" },
    { label: "Contact Support", target: "help.contact-support" },
    { label: "Release Notes", target: "help.release-notes" },
    { label: "Data Governance FAQ", target: "help.governance-faq" }
  ]
};

const dateRangeScenarios: DateRangeScenario[] = [
  { id: "mtd", label: "Date Range: May 1 - May 12, 2024", context: "vs Apr 1 - Apr 12", multiplier: 1, deltaBoost: 0, trendLift: 0 },
  { id: "last12", label: "Date Range: Last 12 Weeks", context: "vs prior 12 weeks", multiplier: 1.18, deltaBoost: 1.7, trendLift: 8 },
  { id: "qtd", label: "Date Range: Q2 2024", context: "vs Q1 2024", multiplier: 2.86, deltaBoost: 3.1, trendLift: 14 }
];

const flatFilePersona = governedBackendMockData.personas["acme-partner"];
const flatFileHome = flatFilePersona.home;
const flatFileDashboards = flatFilePersona.dashboards;
const flatFileAssistant = flatFilePersona.assistant;
const flatFileReports = flatFilePersona.reports.list.reports as ReportSummary[];

function formatFixtureDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatFixtureDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function metricsFromKpis(kpis: KpiCard[]): Metric[] {
  return kpis.map((kpi) => ({
    label: kpi.label,
    value: kpi.value,
    delta: kpi.delta,
    context: kpi.comparisonLabel,
    tone: kpi.deltaDirection === "negative" ? "negative" : kpi.deltaDirection === "neutral" ? "neutral" : "positive"
  }));
}

function asTable(table: unknown): TableBlock {
  return table as TableBlock;
}

function asChart(chart: unknown): ChartBlock {
  return chart as ChartBlock;
}

function asKpis(kpis: unknown): KpiCard[] {
  return kpis as KpiCard[];
}

function tableRows(tableInput: unknown) {
  const table = asTable(tableInput);
  return table.rows.map((row) => table.columns.map((column) => String(row[column.id] ?? "")));
}

function numericSeries(tableInput: unknown, labelKey: string, valueKey: string) {
  const table = asTable(tableInput);
  const max = Math.max(...table.rows.map((row) => Number(row[valueKey] ?? 0)), 1);
  return table.rows.map((row) => ({
    label: String(row[labelKey] ?? ""),
    value: formatValue(row[valueKey]),
    width: Math.max(8, Math.round((Number(row[valueKey] ?? 0) / max) * 86))
  }));
}

function chartValues(screen: keyof typeof flatFileDashboards, seriesIndex = 0) {
  const chart = asChart(flatFileDashboards[screen].charts[0]);
  return chart.series[seriesIndex]?.points.map((point) => point.value) ?? [];
}

function comparisonValues(screen: keyof typeof flatFileDashboards) {
  const chart = asChart(flatFileDashboards[screen].charts[0]);
  return chart.series[0]?.points.map((point) => point.comparisonValue ?? point.value) ?? [];
}

function chartLabels(screen: keyof typeof flatFileDashboards) {
  const chart = asChart(flatFileDashboards[screen].charts[0]);
  return chart.series[0]?.points.map((point) => point.label) ?? [];
}

function normalizedTrend(values: number[], dateRange: DateRangeId) {
  const max = Math.max(...values, 1);
  return trendForScenario(values.map((value) => Math.max(8, (value / max) * 76)), dateRange);
}

function formatValue(value: unknown) {
  if (typeof value !== "number") {
    return String(value ?? "");
  }
  if (value >= 1000) {
    return value.toLocaleString();
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatCurrencyMillions(value: unknown) {
  return typeof value === "number" ? `$${value.toFixed(1)}M` : String(value ?? "");
}

function formatPercent(value: unknown) {
  return typeof value === "number" ? `${value.toFixed(1)}%` : String(value ?? "");
}

function formatRatio(value: unknown) {
  return typeof value === "number" ? `${value.toFixed(1)}x` : String(value ?? "");
}

const shellStates: ShellState[] = [
  {
    label: "Loading",
    tone: "loading",
    description: "Hold the workspace until the governed route or data is ready."
  },
  {
    label: "Error",
    tone: "error",
    description: "Show a direct recovery path when a destination cannot render."
  },
  {
    label: "Restricted",
    tone: "restricted",
    description: "Explain why access is blocked and what the user can do next."
  },
  {
    label: "Empty",
    tone: "empty",
    description: "Confirm that there is no result yet and keep the next action visible."
  }
];

function dashboardTarget(link: DashboardLink): ScreenId {
  switch (link.href) {
    case "/dashboards/partner":
      return "promotions.supplier-dashboard";
    case "/dashboards/promotion":
      return "promotions.performance";
    case "/dashboards/assortment-supply":
      return "assortment.inventory-overview";
    default:
      return "dashboards.executive-overview";
  }
}

function assistantResponseForPrompt(prompt: string): AssistantResponse {
  const normalized = prompt.toLowerCase();
  if (normalized.includes("raw") || normalized.includes("customer id") || normalized.includes("email")) {
    return flatFileAssistant.unsupportedSensitiveData as AssistantResponse;
  }
  if (normalized.includes("how did it") || normalized.includes("performance") || normalized.includes("brand perform")) {
    return flatFileAssistant.clarificationPerformance as AssistantResponse;
  }
  return flatFileAssistant.answeredPromotions as AssistantResponse;
}

function assistantStatusLabel(status: AssistantResponse["status"]) {
  if (status === "clarification_required") {
    return "Clarification required";
  }
  if (status === "unsupported") {
    return "Unsupported request";
  }
  return "Governed answer";
}

function assistantChartValues(response: AssistantResponse) {
  const points = response.chart?.series[0]?.points ?? [];
  const max = Math.max(...points.map((point) => point.value), 1);
  return points.map((point) => Math.max(8, (point.value / max) * 76));
}

function assistantChartLabels(response: AssistantResponse) {
  return response.chart?.series[0]?.points.map((point) => point.label) ?? [];
}

function assistantInsightSources(response: AssistantResponse) {
  const source = response.traceability.source;
  const categories = [
    ...source.allowedDimensions.map((dimension) => `Dimension: ${dimension}`),
    ...response.metricDefinitions.map((metric) => `Metric: ${metric.label}`),
    ...response.relatedDashboards.map((dashboard) => `Dashboard: ${dashboard.label}`)
  ];

  return categories.length > 0 ? categories : [`Source: ${source.dataProductId}`];
}

function fixtureReportToRecord(report: ReportSummary, userDisplayName: string): ReportRecord {
  return {
    id: report.id,
    name: report.name,
    description: report.description,
    lastRun: formatFixtureDateTime(report.lastRunAt),
    createdBy: report.createdBy === "John Smith" ? userDisplayName : report.createdBy
  };
}

const initialReports = (userDisplayName: string): ReportRecord[] => [
  ...flatFileReports.map((report) => fixtureReportToRecord(report, userDisplayName)),
  {
    id: "category-benchmark-report",
    name: "Category Benchmark Report",
    description: "Category performance vs benchmark",
    lastRun: "May 10, 2024, 12:10 PM",
    createdBy: userDisplayName
  }
];

const homeMetrics = metricsFromKpis(asKpis(flatFileHome.kpis));
const executiveMetrics = metricsFromKpis(asKpis(flatFileDashboards.executive.kpis));
const supplierMetrics = metricsFromKpis(asKpis(flatFileDashboards.partner.kpis));
const promotionMetrics = metricsFromKpis(asKpis(flatFileDashboards.promotions.kpis));
const assortmentMetrics = metricsFromKpis(asKpis(flatFileDashboards.assortmentSupply.kpis));
const customerMetrics = metricsFromKpis(asKpis(flatFileDashboards.customers.kpis));

const acmeBrandName = "Acme";
const acmeBrand = canonicalRetailMockData.brands.find((brand) => brand.name === acmeBrandName) ?? canonicalRetailMockData.brands[0];
const acmeBrandCategories = acmeBrand?.categories ?? [];
const acmeWeeklyRows = (canonicalRetailMockData.weeklySalesByBrandCategory as WeeklySalesRow[]).filter((row) => row.brand === acmeBrandName);
const acmeSkus = canonicalRetailMockData.skus.filter((sku) => sku.brand === acmeBrandName);
const acmeInventory = canonicalRetailMockData.inventoryStatus.filter((item) => item.brand === acmeBrandName);
const executiveTrendPoints = asChart(flatFileDashboards.executive.charts[0]).series[0]?.points ?? [];
const executiveTrendValues = executiveTrendPoints.map((point) => point.value);
const executiveComparisonValues = executiveTrendPoints.map((point) => point.comparisonValue ?? point.value);
const executiveComparisonRatios = executiveComparisonValues.map((value, index) => value / Math.max(executiveTrendValues[index], 1));
const executiveCategoryGrowth = new Map(
  flatFileDashboards.executive.categoryContribution.rows.map((row) => [String(row.category), Number(row.vsPrior)])
);

const trendMetricViews: Record<TrendMetricId, TrendMetricView> = {
  sales: {
    id: "sales",
    label: "Sales",
    legendLabel: "Net Sales",
    comparisonLabel: "Prior Period",
    color: "#c8102e",
    formatValue: (value) => formatCurrencyMillions(value),
    getValue: (row) => row.netSalesM
  },
  units: {
    id: "units",
    label: "Units",
    legendLabel: "Units Sold",
    comparisonLabel: "Prior Period",
    color: "#2f5fb0",
    formatValue: (value) => `${value.toFixed(1)}M`,
    getValue: (row) => row.unitsSold / 1000000
  },
  margin: {
    id: "margin",
    label: "Margin",
    legendLabel: "Gross Margin",
    comparisonLabel: "Prior Period",
    color: "#1e9c58",
    formatValue: (value) => `${value.toFixed(1)}%`,
    getValue: (row) => row.grossMarginPct
  },
  "average-ticket": {
    id: "average-ticket",
    label: "Avg Ticket",
    legendLabel: "Average Ticket",
    comparisonLabel: "Prior Period",
    color: "#7c3aed",
    formatValue: (value) => `$${value.toFixed(2)}`,
    getValue: (row) => row.netSalesM / Math.max(row.unitsSold / 1000000, 0.001)
  }
};

function average(values: number[]) {
  return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

function formatMetricAxis(value: number, view: TrendMetricView) {
  if (view.id === "sales") {
    return `$${value.toFixed(0)}M`;
  }
  if (view.id === "units") {
    return `${value.toFixed(1)}M`;
  }
  if (view.id === "margin") {
    return `${value.toFixed(0)}%`;
  }
  return `$${value.toFixed(2)}`;
}

function buildTrendSeries(rows: WeeklySalesRow[], view: TrendMetricView) {
  const values = rows.map((row) => view.getValue(row));
  const comparison = values.map((value, index) => value * (executiveComparisonRatios[index] ?? 1));
  const max = Math.max(...values, 1);
  return {
    values,
    comparison,
    labels: rows.map((row) => formatShortDate(row.week)),
    yLabels: [formatMetricAxis(max, view), formatMetricAxis(max / 2, view), formatMetricAxis(0, view)]
  };
}

function categoryPerformanceRows() {
  return acmeBrandCategories.map((category) => {
    const weeklyRows = acmeWeeklyRows.filter((row) => row.category === category).sort((left, right) => left.week.localeCompare(right.week));
    const currentSales = weeklyRows.reduce((sum, row) => sum + row.netSalesM, 0);
    const priorSales = weeklyRows.reduce((sum, row, index) => sum + row.netSalesM * (executiveComparisonRatios[index] ?? 1), 0);
    const currentGrowth = priorSales > 0 ? ((currentSales - priorSales) / priorSales) * 100 : 0;
    const exactGrowth = executiveCategoryGrowth.get(category);
    const categorySkus = acmeSkus.filter((sku) => sku.category === category);
    const categoryInventory = acmeInventory.filter((item) => item.category === category);

    return {
      category,
      netSalesM: currentSales,
      growthPct: exactGrowth ?? currentGrowth,
      grossMarginPct: average(weeklyRows.map((row) => row.grossMarginPct)),
      digitalMixPct: average(weeklyRows.map((row) => row.channelMix.Digital)) * 100,
      skuCount: categorySkus.length,
      subcategoryCount: new Set(categorySkus.map((sku) => sku.subcategory)).size,
      exceptionCount: categoryInventory.filter((item) => item.oosRatePct >= 9 || item.storesAtRisk >= 150).length
    } satisfies CategoryPerformanceRow;
  });
}

function categoryTrendRows(category: string) {
  return acmeWeeklyRows.filter((row) => row.category === category).sort((left, right) => left.week.localeCompare(right.week));
}

function categorySubcategoryRows(category: string) {
  const grouped = new Map<string, { items: number; coreItems: number; avgMsrp: number }>();
  for (const sku of acmeSkus.filter((item) => item.category === category)) {
    const existing = grouped.get(sku.subcategory) ?? { items: 0, coreItems: 0, avgMsrp: 0 };
    existing.items += 1;
    existing.coreItems += sku.lifecycleStatus === "core" ? 1 : 0;
    existing.avgMsrp += sku.msrp;
    grouped.set(sku.subcategory, existing);
  }

  return [...grouped.entries()]
    .map(([subcategory, summary]) => ({
      subcategory,
      items: summary.items,
      coreItems: summary.coreItems,
      avgMsrp: summary.avgMsrp / Math.max(summary.items, 1)
    }))
    .sort((left, right) => right.items - left.items);
}

function categorySkuRows(category: string) {
  return acmeSkus
    .filter((sku) => sku.category === category)
    .slice(0, 4)
    .map((sku) => [
      sku.id,
      sku.label,
      sku.subcategory,
      sku.lifecycleStatus,
      `$${sku.msrp.toFixed(0)}`
    ]);
}

function supplierScopeSummary() {
  const rows = categoryPerformanceRows();
  const currentSales = rows.reduce((sum, row) => sum + row.netSalesM, 0);
  const priorSales = currentSales * average(executiveComparisonRatios);
  return {
    brand: acmeBrandName,
    netSalesM: currentSales,
    growthPct: priorSales > 0 ? ((currentSales - priorSales) / priorSales) * 100 : 0,
    grossMarginPct: average(acmeWeeklyRows.map((row) => row.grossMarginPct)),
    digitalMixPct: average(acmeWeeklyRows.map((row) => row.channelMix.Digital)) * 100,
    skuCount: acmeSkus.length,
    exceptionCount: acmeInventory.filter((item) => item.oosRatePct >= 9 || item.storesAtRisk >= 150).length,
    categoryCount: acmeBrandCategories.length
  } satisfies SupplierScopeSummary;
}

function supplierCategoryRows() {
  return categoryPerformanceRows().map((row) => ({
    ...row,
    growth: `${row.growthPct >= 0 ? "+" : ""}${row.growthPct.toFixed(1)}%`
  }));
}

function SalesTrendsScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [selectedMetric, setSelectedMetric] = useState<TrendMetricId>("sales");
  const [selectedCategory, setSelectedCategory] = useState(acmeBrandCategories[0] ?? "Beauty");
  const metricView = trendMetricViews[selectedMetric];
  const rows = categoryTrendRows(selectedCategory);
  const trend = buildTrendSeries(rows, metricView);
  const latestIndex = Math.max(trend.values.length - 1, 0);
  const currentValue = trend.values[latestIndex] ?? 0;
  const comparisonValue = trend.comparison[latestIndex] ?? 0;
  const deltaPct = comparisonValue > 0 ? ((currentValue - comparisonValue) / comparisonValue) * 100 : 0;
  const selectedCategoryInventory = acmeInventory.filter((item) => item.category === selectedCategory);
  const selectedCategorySkus = acmeSkus.filter((sku) => sku.category === selectedCategory);

  return (
    <section className="screen-view screen-view-sales-trends">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Sales &amp; Trends</h1>
          <p>Comparison period: {currentDateRange(dateRange).context}. Chart-first metric switching with category scope and governed comparison context.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>View</span>
            <select aria-label="Trend metric" value={selectedMetric} onChange={(event) => setSelectedMetric(event.target.value as TrendMetricId)}>
              {Object.values(trendMetricViews).map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Category</span>
            <select aria-label="Trend category" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
              {acmeBrandCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Trend Explorer">
          <LineChart
            primary={trend.values}
            secondary={trend.comparison}
            primaryLabel={metricView.legendLabel}
            secondaryLabel={metricView.comparisonLabel}
            color={metricView.color}
            yLabels={trend.yLabels}
            xLabels={trend.labels}
          />
          <ListRows
            rows={[
              ["Current", metricView.formatValue(currentValue)],
              ["Prior", metricView.formatValue(comparisonValue)],
              ["Delta", `${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(1)}%`]
            ]}
          />
        </Panel>

        <Panel title="Anomalies and Next Actions">
          <BulletList
            items={[
              flatFileDashboards.executive.alerts[0]?.title ?? "No active anomalies in the selected scope.",
              flatFileDashboards.executive.insights[0]?.body ?? "Current trend remains within the governed view.",
              "Use the category drilldown to inspect the selected trend driver."
            ]}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("dashboards.category-performance")}>
            Open category performance
          </button>
        </Panel>

        <Panel title="Scope and Freshness">
          <ListRows
            rows={[
              ["Brand scope", acmeBrandName],
              ["Category scope", selectedCategory],
              ["Date range", currentDateRange(dateRange).label],
              ["Comparison", currentDateRange(dateRange).context],
              ["Freshness", `${formatFixtureDateTime(flatFileDashboards.executive.freshness.asOf)} ET`]
            ]}
            icon="filter"
          />
          <ListRows
            rows={[
              ["Subcategories", String(new Set(selectedCategorySkus.map((sku) => sku.subcategory)).size)],
              ["Visible SKUs", String(selectedCategorySkus.length)],
              ["At-risk items", String(selectedCategoryInventory.filter((item) => item.oosRatePct >= 9 || item.storesAtRisk >= 150).length)]
            ]}
            icon="search"
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("reports.my-reports")}>
            Open reports
          </button>
        </Panel>
      </div>
    </section>
  );
}

function CategoryPerformanceScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [selectedCategory, setSelectedCategory] = useState(acmeBrandCategories[0] ?? "Beauty");
  const categoryRows = categoryPerformanceRows();
  const selectedRows = categoryTrendRows(selectedCategory);
  const selectedView = buildTrendSeries(selectedRows, trendMetricViews.sales);
  const selectedSummary = categoryRows.find((row) => row.category === selectedCategory) ?? categoryRows[0];
  const selectedSubcategories = categorySubcategoryRows(selectedCategory);
  const selectedSkuRows = categorySkuRows(selectedCategory);

  return (
    <section className="screen-view screen-view-category-performance">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Category Performance</h1>
          <p>Drilldown stays within entitled category scope. Table-led drilldown across category, subcategory, and item scope within the entitled brand.</p>
        </div>
        <label>
          <span>Category</span>
          <select aria-label="Category" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
            {acmeBrandCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="content-grid">
        <Panel title="Category Contribution">
          <DataTable
            columns={["Category", "Brand", "Net Sales", "Growth", "Margin", "SKUs"]}
            rows={categoryRows.map((row) => [
              row.category,
              acmeBrandName,
              formatCurrencyMillions(row.netSalesM),
              `${row.growthPct >= 0 ? "+" : ""}${row.growthPct.toFixed(1)}%`,
              `${row.grossMarginPct.toFixed(1)}%`,
              String(row.skuCount)
            ])}
          />
          <ListRows
            rows={[
              ["Selected category", selectedCategory],
              ["Date range", currentDateRange(dateRange).label],
              ["Subcategories", String(selectedSummary?.subcategoryCount ?? 0)],
              ["Visible SKUs", String(selectedSummary?.skuCount ?? 0)],
              ["Current growth", `${selectedSummary?.growthPct >= 0 ? "+" : ""}${(selectedSummary?.growthPct ?? 0).toFixed(1)}%`]
            ]}
          />
        </Panel>

        <Panel title="Selected Category Trend">
          <LineChart
            primary={selectedView.values}
            secondary={selectedView.comparison}
            primaryLabel="Net Sales"
            secondaryLabel="Prior Period"
            color="#c8102e"
            yLabels={selectedView.yLabels}
            xLabels={selectedView.labels}
          />
          <ListRows
            rows={[
              ["Average margin", `${selectedSummary?.grossMarginPct.toFixed(1)}%`],
              ["Digital mix", `${selectedSummary?.digitalMixPct.toFixed(1)}%`],
              ["Exceptions", String(selectedSummary?.exceptionCount ?? 0)]
            ]}
            icon="dashboard"
          />
        </Panel>

        <Panel title="Subcategories and Items">
          <DataTable
            columns={["Subcategory", "Items", "Core", "Avg MSRP"]}
            rows={selectedSubcategories.map((row) => [
              row.subcategory,
              String(row.items),
              String(row.coreItems),
              `$${row.avgMsrp.toFixed(0)}`
            ])}
          />
          <DataTable columns={["SKU", "Label", "Lifecycle", "MSRP", "Cost"]} rows={selectedSkuRows} link="Open supplier performance" />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("dashboards.supplier-performance")}>
            Open supplier performance
          </button>
        </Panel>
      </div>
    </section>
  );
}

function SupplierPerformanceScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [selectedSupplier, setSelectedSupplier] = useState(acmeBrandName);
  const summary = supplierScopeSummary();
  const categoryRows = supplierCategoryRows();
  const topCategories = categoryRows.slice(0, 3);

  return (
    <section className="screen-view screen-view-supplier-performance">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Supplier Performance</h1>
          <p>Admin comparison with partner-scope restriction evidence. Partner-scoped supplier rollup with admin-only comparisons hidden by entitlement.</p>
        </div>
        <label>
          <span>Supplier</span>
          <select aria-label="Selected supplier" value={selectedSupplier} onChange={(event) => setSelectedSupplier(event.target.value)}>
            <option value={acmeBrandName}>{acmeBrandName}</option>
          </select>
        </label>
      </div>

      <div className="content-grid">
        <Panel title="Supplier Scope Ranking">
          <div className="supplier-summary-layout">
            <DataTable
              columns={["Supplier", "Brand Scope", "Net Sales", "Growth", "Margin", "Mix", "Exceptions"]}
              rows={[
                [
                  selectedSupplier,
                  `${summary.categoryCount} categories`,
                  formatCurrencyMillions(summary.netSalesM),
                  `${summary.growthPct >= 0 ? "+" : ""}${summary.growthPct.toFixed(1)}%`,
                  `${summary.grossMarginPct.toFixed(1)}%`,
                  `${summary.digitalMixPct.toFixed(1)}%`,
                  String(summary.exceptionCount)
                ]
              ]}
            />
            <MetricRow metrics={metricsForScenario(supplierMetrics, dateRange)} />
          </div>
          <ListRows
            rows={[
              ["Selected supplier", selectedSupplier],
              ["Visible categories", String(summary.categoryCount)],
              ["Visible SKUs", String(summary.skuCount)],
              ["Exceptions", String(summary.exceptionCount)]
            ]}
            icon="filter"
          />
        </Panel>

        <Panel title="Category Rollup">
          <DataTable
            columns={["Category", "Net Sales", "Growth", "Margin", "Exceptions"]}
            rows={topCategories.map((row) => [
              row.category,
              formatCurrencyMillions(row.netSalesM),
              row.growth,
              `${row.grossMarginPct.toFixed(1)}%`,
              String(row.exceptionCount)
            ])}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.supplier-dashboard")}>
            Open supplier dashboard
          </button>
        </Panel>

        <Panel title="Scope Notes and Reports">
          <BulletList
            items={[
              "Admin-only supplier comparisons remain hidden for this partner scope.",
              flatFileDashboards.partner.insights[0]?.body ?? "The entitled supplier continues to outperform the prior period.",
              flatFileReports[0]?.name ?? "No recent reports available"
            ]}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("reports.my-reports")}>
            Open reports
          </button>
        </Panel>
      </div>
    </section>
  );
}

function currentDateRange(dateRange: DateRangeId) {
  return dateRangeScenarios.find((scenario) => scenario.id === dateRange) ?? dateRangeScenarios[0];
}

function nextDateRange(dateRange: DateRangeId): DateRangeId {
  const currentIndex = dateRangeScenarios.findIndex((scenario) => scenario.id === dateRange);
  return dateRangeScenarios[(currentIndex + 1) % dateRangeScenarios.length].id;
}

const legacyRouteAliases: Record<LegacyScreenId, CanonicalScreenId> = {
  executive: "dashboards.executive-overview",
  supplier: "promotions.supplier-dashboard",
  promotion: "promotions.performance",
  assortment: "assortment.inventory-overview",
  customer: "customers.overview",
  reports: "reports.my-reports"
};

function canonicalizeRoute(route: ScreenId): CanonicalScreenId {
  return route in legacyRouteAliases ? legacyRouteAliases[route as LegacyScreenId] : (route as CanonicalScreenId);
}

function routeClassName(route: ScreenId) {
  return canonicalizeRoute(route).replace(/[^a-z0-9]+/gi, "-");
}

function isValidWorkEmail(email: string) {
  const normalized = email.trim();
  if (normalized.length === 0) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

function useIsCompactNav() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const sync = () => setIsCompact(mediaQuery.matches);

    sync();
    mediaQuery.addEventListener("change", sync);
    return () => mediaQuery.removeEventListener("change", sync);
  }, []);

  return isCompact;
}

function canonicalRouteHash(route: ScreenId) {
  return routeSpecs[canonicalizeRoute(route)].hash;
}

function resolveRouteFromHash(hash: string): ScreenId | null {
  const normalized = hash.replace(/^#/, "");
  if (!normalized) {
    return null;
  }

  if (Object.prototype.hasOwnProperty.call(legacyRouteAliases, normalized)) {
    return legacyRouteAliases[normalized as LegacyScreenId];
  }

  const route = Object.entries(routeSpecs).find(([, spec]) => spec.hash === normalized)?.[0];
  return (route as CanonicalScreenId | undefined) ?? null;
}

function getRouteFromLocation() {
  if (typeof window === "undefined") {
    return "sign-in" as const;
  }

  const rawHash = window.location.hash.replace(/^#/, "");
  if (rawHash) {
    const routeFromHash = resolveRouteFromHash(window.location.hash);
    if (routeFromHash) {
      return routeFromHash;
    }
    return null;
  }

  const routeFromPath = Object.entries(routeSpecs).find(([, spec]) => window.location.pathname === spec.path)?.[0];
  if (routeFromPath) {
    return routeFromPath as CanonicalScreenId;
  }

  return null;
}

function getRootNav(route: ScreenId): RootNavId {
  const canonicalRoute = canonicalizeRoute(route);

  if (canonicalRoute === "home") {
    return "home";
  }
  if (canonicalRoute === "assistant") {
    return "assistant";
  }

  return routeSpecs[canonicalRoute].root ?? "home";
}

function getSubnav(route: ScreenId): { parent: RootNavId; active: string; items: SubnavItem[] } | null {
  const canonicalRoute = canonicalizeRoute(route);
  const root = getRootNav(canonicalRoute);
  if (root === "home" || root === "assistant") {
    return null;
  }

  const items = subnavItems[root];
  const activeItem = items.find((item) => item.target === canonicalRoute) ?? items[0];
  return {
    parent: root,
    active: activeItem.label,
    items
  };
}

function scaleNumber(value: number, scenario: DateRangeScenario) {
  return value * scenario.multiplier;
}

function formatScaledMetric(value: string, scenario: DateRangeScenario) {
  const numeric = Number.parseFloat(value.replace(/[$,%xKM]/g, ""));
  if (Number.isNaN(numeric)) {
    return value;
  }

  if (value.includes("%") || value.includes("x")) {
    const adjusted = numeric + scenario.deltaBoost;
    return value.includes("x") ? `${adjusted.toFixed(1)}x` : `${adjusted.toFixed(1)}%`;
  }

  if (value.includes("K")) {
    return `${Math.round(scaleNumber(numeric, scenario))}K`;
  }

  if (value.includes("M")) {
    const scaled = scaleNumber(numeric, scenario);
    return `${value.startsWith("$") ? "$" : ""}${scaled.toFixed(scaled >= 100 ? 1 : 1)}M`;
  }

  const scaled = scaleNumber(numeric, scenario);
  return value.startsWith("$") ? `$${scaled.toFixed(value.includes(".") ? 2 : 0)}` : Math.round(scaled).toLocaleString();
}

function formatScaledDelta(delta: string | undefined, scenario: DateRangeScenario) {
  if (!delta) {
    return delta;
  }

  const numeric = Number.parseFloat(delta.replace(/[+,%ppxd]/g, ""));
  if (Number.isNaN(numeric)) {
    return delta;
  }

  const adjusted = numeric + scenario.deltaBoost;
  if (delta.includes("pp")) {
    return `${adjusted >= 0 ? "+" : ""}${adjusted.toFixed(1)}pp`;
  }
  if (delta.includes("d")) {
    return `${adjusted >= 0 ? "+" : ""}${adjusted.toFixed(1)}d`;
  }
  return `${adjusted >= 0 ? "+" : ""}${adjusted.toFixed(1)}%`;
}

function metricsForScenario(metrics: Metric[], dateRange: DateRangeId) {
  const scenario = currentDateRange(dateRange);
  return metrics.map((metric) => ({
    ...metric,
    value: formatScaledMetric(metric.value, scenario),
    delta: formatScaledDelta(metric.delta, scenario),
    context: scenario.context
  }));
}

function trendForScenario(values: number[], dateRange: DateRangeId) {
  const scenario = currentDateRange(dateRange);
  return values.map((value, index) => Math.min(92, value + scenario.trendLift + index * (scenario.trendLift / 18)));
}

function heatmapValuesForScenario(dateRange: DateRangeId) {
  const scenario = currentDateRange(dateRange);
  const baseline: Record<string, number> = {
    California: 88,
    Texas: 82,
    Florida: 91,
    "New York": 79,
    Illinois: 66,
    Georgia: 74,
    Washington: 63,
    Arizona: 61,
    Pennsylvania: 69,
    "North Carolina": 72,
    Michigan: 58,
    Ohio: 57,
    Virginia: 64,
    Colorado: 55,
    Massachusetts: 62,
    Nevada: 60,
    Tennessee: 59,
    "New Jersey": 67,
    Maryland: 65,
    "District of Columbia": 71
  };

  return Object.fromEntries(
    [
      "Alabama",
      "Alaska",
      "Arizona",
      "Arkansas",
      "California",
      "Colorado",
      "Connecticut",
      "Delaware",
      "District of Columbia",
      "Florida",
      "Georgia",
      "Hawaii",
      "Idaho",
      "Illinois",
      "Indiana",
      "Iowa",
      "Kansas",
      "Kentucky",
      "Louisiana",
      "Maine",
      "Maryland",
      "Massachusetts",
      "Michigan",
      "Minnesota",
      "Mississippi",
      "Missouri",
      "Montana",
      "Nebraska",
      "Nevada",
      "New Hampshire",
      "New Jersey",
      "New Mexico",
      "New York",
      "North Carolina",
      "North Dakota",
      "Ohio",
      "Oklahoma",
      "Oregon",
      "Pennsylvania",
      "Rhode Island",
      "South Carolina",
      "South Dakota",
      "Tennessee",
      "Texas",
      "Utah",
      "Vermont",
      "Virginia",
      "Washington",
      "West Virginia",
      "Wisconsin",
      "Wyoming"
    ].map((stateName, index) => {
      const base = baseline[stateName] ?? 38 + ((index * 7) % 24);
      return [stateName, Math.min(96, Math.round(base + scenario.deltaBoost * 3))];
    })
  );
}

function MacyLogo({
  compact = false
}: Readonly<{
  compact?: boolean;
}>) {
  return (
    <div className={`macys-logo${compact ? " macys-logo-compact" : ""}`} aria-label="Macy's">
      <Image src="/generated/macys-wordmark-ref-b.png" alt="Macy's" width={325} height={95} className="macys-logo-image" priority />
    </div>
  );
}

function AppIcon({
  name,
  className
}: Readonly<{
  name: IconName;
  className?: string;
}>) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const
  };

  let shape: ReactNode;

  switch (name) {
    case "home":
      shape = (
        <>
          <path {...common} d="M3.75 8.75 10 4l6.25 4.75v6a1.25 1.25 0 0 1-1.25 1.25h-10A1.25 1.25 0 0 1 3.75 14.75Z" />
          <path {...common} d="M8 16v-3.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75V16" />
        </>
      );
      break;
    case "assistant":
      shape = (
        <>
          <path {...common} d="M10 3.25 11.15 6.7 14.75 7.85 11.15 9 10 12.5 8.85 9 5.25 7.85 8.85 6.7Z" />
          <path {...common} d="M4.5 4.5v1.5M15.5 14v1.5M14.75 4.75l1.1 1.1M4.15 14.15l1.1 1.1" />
        </>
      );
      break;
    case "dashboard":
      shape = (
        <>
          <rect {...common} x="3.5" y="3.5" width="5.5" height="5.5" rx="1" />
          <rect {...common} x="11" y="3.5" width="5.5" height="5.5" rx="1" />
          <rect {...common} x="3.5" y="11" width="5.5" height="5.5" rx="1" />
          <rect {...common} x="11" y="11" width="5.5" height="5.5" rx="1" />
        </>
      );
      break;
    case "promotions":
      shape = (
        <>
          <path {...common} d="m4 9.25 7.5-3.5v8.5L4 10.75Z" />
          <path {...common} d="M11.5 6.25h1.25A2.25 2.25 0 0 1 15 8.5v3a2.25 2.25 0 0 1-2.25 2.25H11.5" />
          <path {...common} d="M5.5 11v2.5A1.5 1.5 0 0 0 7 15h.75" />
        </>
      );
      break;
    case "assortment":
      shape = (
        <>
          <path {...common} d="M10 3.5 4.5 6.25 10 9l5.5-2.75Z" />
          <path {...common} d="M4.5 6.25V12L10 14.75 15.5 12V6.25" />
          <path {...common} d="M10 9v5.75" />
        </>
      );
      break;
    case "customers":
      shape = (
        <>
          <circle {...common} cx="7" cy="7.25" r="2.25" />
          <circle {...common} cx="13.5" cy="8" r="1.75" />
          <path {...common} d="M3.75 15a3.75 3.75 0 0 1 6.5-2.5" />
          <path {...common} d="M11.25 15a2.75 2.75 0 0 1 4.75-1.75" />
        </>
      );
      break;
    case "reports":
      shape = (
        <>
          <path {...common} d="M6 3.75h5.5l3 3v8.5A1.25 1.25 0 0 1 13.25 16.5h-7.5A1.25 1.25 0 0 1 4.5 15.25v-10A1.25 1.25 0 0 1 5.75 4Z" />
          <path {...common} d="M11.5 3.75V7h3" />
          <path {...common} d="M7 10.25h5M7 13h5" />
        </>
      );
      break;
    case "data":
      shape = (
        <>
          <ellipse {...common} cx="10" cy="5.5" rx="4.75" ry="2.25" />
          <path {...common} d="M5.25 5.5v6c0 1.25 2.1 2.25 4.75 2.25s4.75-1 4.75-2.25v-6" />
          <path {...common} d="M5.25 8.5c0 1.25 2.1 2.25 4.75 2.25s4.75-1 4.75-2.25" />
        </>
      );
      break;
    case "settings":
      shape = (
        <>
          <circle {...common} cx="10" cy="10" r="2.25" />
          <path {...common} d="M10 3.75v1.5M10 14.75v1.5M15.25 10h1.5M3.25 10h1.5M14.2 5.8l1.05-1.05M4.75 15.25l1.05-1.05M14.2 14.2l1.05 1.05M4.75 4.75 5.8 5.8" />
        </>
      );
      break;
    case "help":
      shape = (
        <>
          <circle {...common} cx="10" cy="10" r="6.25" />
          <path {...common} d="M8.25 8a1.92 1.92 0 1 1 3.15 1.47c-.8.64-1.4 1.08-1.4 2.03" />
          <circle cx="10" cy="14.2" r=".85" fill="currentColor" />
        </>
      );
      break;
    case "question":
      shape = (
        <>
          <circle {...common} cx="10" cy="10" r="6.25" />
          <path {...common} d="M8.25 8a1.92 1.92 0 1 1 3.15 1.47c-.8.64-1.4 1.08-1.4 2.03" />
          <circle cx="10" cy="14.2" r=".85" fill="currentColor" />
        </>
      );
      break;
    case "search":
      shape = (
        <>
          <circle {...common} cx="8.5" cy="8.5" r="4.5" />
          <path {...common} d="m12 12 4 4" />
        </>
      );
      break;
    case "bell":
      shape = (
        <>
          <path {...common} d="M6 8.25a4 4 0 1 1 8 0c0 3 .75 3.75 1.25 4.5h-10.5c.5-.75 1.25-1.5 1.25-4.5Z" />
          <path {...common} d="M8.25 14.25a1.75 1.75 0 0 0 3.5 0" />
        </>
      );
      break;
    case "filter":
      shape = (
        <>
          <path {...common} d="M3.5 5h13l-5 5.25v4.25l-3-1.5v-2.75Z" />
        </>
      );
      break;
    case "more":
      shape = (
        <>
          <circle cx="6" cy="10" r="1" fill="currentColor" />
          <circle cx="10" cy="10" r="1" fill="currentColor" />
          <circle cx="14" cy="10" r="1" fill="currentColor" />
        </>
      );
      break;
    case "download":
      shape = (
        <>
          <path {...common} d="M10 4.5v7" />
          <path {...common} d="m7.25 8.75 2.75 2.75 2.75-2.75" />
          <path {...common} d="M4.5 14.5h11" />
        </>
      );
      break;
    case "copy":
      shape = (
        <>
          <rect {...common} x="6.5" y="5.5" width="7.5" height="8.5" rx="1.2" />
          <path {...common} d="M5.25 11.75H4.5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v.75" />
        </>
      );
      break;
    case "lock":
      shape = (
        <>
          <rect {...common} x="5" y="8.5" width="10" height="7.5" rx="1.25" />
          <path {...common} d="M7.25 8.5V6.75a2.75 2.75 0 0 1 5.5 0V8.5" />
        </>
      );
      break;
    case "eye":
      shape = (
        <>
          <path {...common} d="M2.75 10s2.5-4 7.25-4 7.25 4 7.25 4-2.5 4-7.25 4-7.25-4-7.25-4Z" />
          <circle {...common} cx="10" cy="10" r="1.75" />
        </>
      );
      break;
    case "chevron-down":
      shape = <path {...common} d="m6.25 8.5 3.75 3.75 3.75-3.75" />;
      break;
    case "chevron-left":
      shape = <path {...common} d="m12.25 5.75-4.5 4.25 4.5 4.25" />;
      break;
    case "send":
      shape = (
        <>
          <path {...common} d="m5 10 9.5-5.25-2.25 10.5-2.1-4.15Z" />
          <path {...common} d="m5 10 5.15 1.1" />
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      {shape}
    </svg>
  );
}

function ScreenFrame({
  children,
  screen
}: Readonly<{
  children: ReactNode;
  screen?: ScreenId;
}>) {
  return (
    <div className={`screen-frame${screen ? ` screen-frame-${routeClassName(screen)}` : ""}`}>
      <div className="screen-canvas">{children}</div>
    </div>
  );
}

function NavRail({
  screen,
  compact = false,
  onNavigate
}: Readonly<{
  screen: ScreenId;
  compact?: boolean;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const activeRoot = getRootNav(screen);
  const subnav = getSubnav(screen);

  if (compact) {
    const rootOptions = navItems.filter((item) => item.navId).map((item) => ({
      value: item.navId as RootNavId,
      label: item.label
    }));

    return (
      <nav className="mobile-nav-rail" aria-label="Primary">
        <div className="mobile-nav-group">
          <label className="mobile-nav-field">
            <span>Section</span>
            <select
              aria-label="Primary section"
              value={activeRoot}
              onChange={(event) => {
                const selected = event.target.value as RootNavId;
                const target = defaultRouteByRoot[selected];
                onNavigate(target);
              }}
            >
              {rootOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {subnav ? (
            <label className="mobile-nav-field">
              <span>View</span>
              <select
                aria-label="Subnavigation view"
                value={subnav.active}
                onChange={(event) => {
                  const target = subnav.items.find((item) => item.label === event.target.value)?.target;
                  if (target) {
                    onNavigate(target);
                  }
                }}
              >
                {subnav.items.map((item) => (
                  <option key={item.label} value={item.label}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </nav>
    );
  }

  return (
    <aside className="nav-rail">
      <nav className="nav-list" aria-label="Primary">
        {navItems.map((item) => {
          const active = item.navId === activeRoot;
          const hasSubnav = item.navId ? item.navId in subnavItems : false;

          return (
            <div key={item.label} className="nav-group">
              <button
                type="button"
                className={`nav-link${active ? " nav-link-active" : ""}`}
                onClick={() => {
                  const target = item.target ?? (item.navId ? defaultRouteByRoot[item.navId] : null);
                  if (target) {
                    onNavigate(target);
                  }
                }}
              >
                <AppIcon name={item.icon} className="nav-link-icon" />
                <span>{item.label}</span>
                {hasSubnav ? <AppIcon name="chevron-down" className="nav-link-caret" /> : null}
              </button>

              {subnav && item.navId === subnav.parent ? (
                <div className="nav-sublist">
                  {subnav.items.map((subitem) => (
                    <button
                      key={subitem.label}
                      type="button"
                      className={`nav-sublink${subitem.label === subnav.active ? " nav-sublink-active" : ""}`}
                      onClick={() => {
                        onNavigate(subitem.target);
                      }}
                    >
                      {subitem.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      <button type="button" className="nav-collapse">
        <AppIcon name="chevron-left" className="nav-collapse-icon" />
        Collapse
      </button>
    </aside>
  );
}

function TopBar({
  screen,
  userDisplayName,
  dateRange,
  onCycleDateRange,
  onNavigate,
  onCreateReport
}: Readonly<{
  screen: ScreenId;
  userDisplayName: string;
  dateRange: DateRangeId;
  onCycleDateRange: () => void;
  onNavigate: (screen: ScreenId) => void;
  onCreateReport: () => void;
}>) {
  const initials = initialsFromDisplayName(userDisplayName);
  const scenario = currentDateRange(dateRange);
  const activeRoot = getRootNav(screen);
  const showSearch = screen === "home";
  const showFilters = activeRoot === "dashboards" || activeRoot === "promotions" || activeRoot === "assortment" || activeRoot === "customers";
  const isAssistant = screen === "assistant";

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <MacyLogo compact />
        <span className="top-bar-product">Intelligence Exchange</span>
      </div>

      <div className="top-bar-center">
        {showSearch ? (
          <button type="button" className="search-pill" onClick={() => onNavigate("assistant")}>
            <AppIcon name="search" className="ui-icon ui-icon-search" />
            <span>Search for insights, reports, or ask a question...</span>
          </button>
        ) : isAssistant ? (
          <div className="top-bar-spacer" />
        ) : showFilters ? (
          <div className="filter-bar">
            <button type="button" className="filter-range" onClick={onCycleDateRange}>
              {scenario.label}
            </button>
            <button type="button" className="top-bar-chip" onClick={onCycleDateRange}>
              <AppIcon name="filter" className="ui-icon ui-icon-inline" />
              Filters
            </button>
            <button type="button" className="top-bar-chip top-bar-chip-icon">
              <AppIcon name="more" className="ui-icon ui-icon-inline" />
            </button>
          </div>
        ) : null}
      </div>

      <div className="top-bar-right">
        <button type="button" className="top-bar-icon" aria-label="Notifications">
          <AppIcon name="bell" className="ui-icon" />
        </button>
        <button type="button" className="top-bar-icon" aria-label="Help">
          <AppIcon name="question" className="ui-icon" />
        </button>
        {screen === "home" ? (
          <button type="button" className="top-bar-action" onClick={() => onNavigate("assistant")}>
            <AppIcon name="assistant" className="ui-icon ui-icon-inline" />
            Ask AI Assistant
          </button>
        ) : null}
        {activeRoot === "reports" ? (
          <button type="button" className="top-bar-action top-bar-action-primary" onClick={onCreateReport}>
            Create New Report
          </button>
        ) : null}
        <div className="top-bar-user">
          <span className="top-bar-avatar">{initials}</span>
          <span className="top-bar-user-copy">
            <strong>{userDisplayName}</strong>
            <small>Acme Brands</small>
          </span>
        </div>
      </div>
    </header>
  );
}

function MetricRow({
  metrics
}: Readonly<{
  metrics: Metric[];
}>) {
  return (
    <div className={`metric-row metric-row-${metrics.length}`}>
      {metrics.map((metric) => (
        <article key={metric.label} className="metric-card">
          <span className="metric-label">{metric.label}</span>
          <div className="metric-value-row">
            <strong>{metric.value}</strong>
            {metric.delta ? <span className={`metric-delta metric-delta-${metric.tone ?? "positive"}`}>{metric.delta}</span> : null}
          </div>
          {metric.context ? <span className="metric-context">{metric.context}</span> : null}
        </article>
      ))}
    </div>
  );
}

function Panel({
  title,
  action,
  children,
  className
}: Readonly<{
  title?: string;
  action?: string;
  children: ReactNode;
  className?: string;
}>) {
  return (
    <section className={`panel-card${className ? ` ${className}` : ""}`}>
      {title || action ? (
        <div className="panel-head">
          {title ? <h3>{title}</h3> : <span />}
          {action ? <button type="button">{action}</button> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function ListRows({
  rows,
  icon
}: Readonly<{
  rows: Array<[string, string]>;
  icon?: IconName;
}>) {
  return (
    <div className={`list-rows${icon ? " list-rows-with-icons" : ""}`}>
      {rows.map(([label, value]) => (
        <div key={`${label}-${value}`}>
          {icon ? <AppIcon name={icon} className="list-row-icon" /> : null}
          <span>{label}</span>
          <span>{value}</span>
        </div>
      ))}
    </div>
  );
}

function BulletList({
  items
}: Readonly<{
  items: string[];
}>) {
  return (
    <ul className="bullet-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function IconTextList({
  items
}: Readonly<{
  items: Array<{ icon: IconName; text: string }>;
}>) {
  return (
    <div className="icon-text-list">
      {items.map((item) => (
        <div key={item.text} className="icon-text-row">
          <AppIcon name={item.icon} className="icon-text-icon" />
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

function AssistantGovernedAnswer({
  response,
  onNavigate
}: Readonly<{
  response: AssistantResponse;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const source = response.traceability.source;
  const scope = response.traceability.scope;
  const metricLabels = response.metricDefinitions.map((metric) => metric.label);

  return (
    <article className={`assistant-answer assistant-answer-${response.status}`}>
      <div className="assistant-answer-head">
        <span>{assistantStatusLabel(response.status)}</span>
        <small>{response.traceability.decisionPolicy}</small>
      </div>
      <p>{response.summary}</p>

      {response.clarificationQuestion ? (
        <div className="assistant-clarification">
          <strong>{response.clarificationQuestion}</strong>
        </div>
      ) : null}

      <div className="assistant-insights">
        <strong>Insights</strong>
        <p>Data source categories used to answer this question:</p>
        <div>
          {assistantInsightSources(response).map((sourceCategory) => (
            <span key={sourceCategory}>{sourceCategory}</span>
          ))}
        </div>
      </div>

      {response.chart ? (
        <div className="assistant-answer-block">
          <h3>{response.chart.title}</h3>
          <div className="assistant-context-preview">
            {response.chart.series[0]?.points.slice(0, 4).map((point) => (
              <span key={point.label}>
                {point.label}: {formatValue(point.value)}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {response.table ? (
        <div className="assistant-answer-block">
          <h3>{response.table.title}</h3>
          <div className="assistant-context-preview">
            {response.table.rows.slice(0, 3).map((row) => (
              <span key={String(row[response.table?.columns[0]?.id ?? "row"])}>
                {response.table?.columns.map((column) => `${column.label}: ${formatValue(row[column.id])}`).join(" | ")}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {response.relatedDashboards.length > 0 ? (
        <div className="assistant-link-row" aria-label="Related dashboards">
          {response.relatedDashboards.map((dashboard) => (
            <button key={dashboard.id} type="button" onClick={() => onNavigate(dashboardTarget(dashboard))}>
              <AppIcon name="dashboard" className="assistant-link-icon" />
              {dashboard.label}
            </button>
          ))}
        </div>
      ) : null}

      {response.suggestions.length > 0 ? (
        <div className="assistant-suggestions">
          <strong>Suggested next questions</strong>
          {response.suggestions.map((suggestion) => (
            <span key={suggestion}>{suggestion}</span>
          ))}
        </div>
      ) : null}

      <div className="assistant-traceability">
        <span>Source: {source.dataProductId}</span>
        <span>Version: {source.dataProductVersion}</span>
        <span>Provider: {source.provider}</span>
        <span>Semantic layer: {source.semanticLayer}</span>
        <span>Tenant: {scope.tenantId}</span>
        {metricLabels.length > 0 ? <span>Metrics: {metricLabels.join(", ")}</span> : <span>Metrics: none until clarified</span>}
      </div>
    </article>
  );
}

function LineChart({
  primary,
  secondary,
  xLabels,
  yLabels,
  primaryLabel,
  secondaryLabel,
  color,
  title: chartTitle
}: Readonly<{
  primary: number[];
  secondary?: number[];
  xLabels?: string[];
  yLabels?: string[];
  primaryLabel?: string;
  secondaryLabel?: string;
  color?: string;
  title?: string;
}>) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const lineColor = color ?? defaultChartColors.primary;
  const toPath = (values: number[]) =>
    values.map((value, index) => `${(index / (values.length - 1)) * 100},${100 - value}`).join(" ");
  const points = (values: number[]) =>
    values.map((value, index) => ({ x: (index / (values.length - 1)) * 100, y: 100 - value }));

  const chartDescription = [
    chartTitle || "Line chart",
    primaryLabel ? `${primaryLabel}: ${Math.round(primary[primary.length - 1])}%` : null,
    secondaryLabel ? `${secondaryLabel}: ${Math.round(secondary?.[secondary.length - 1] || 0)}%` : null,
    xLabels?.length ? `X-axis: ${xLabels[0]} to ${xLabels[xLabels.length - 1]}` : null
  ].filter(Boolean).join(". ");

  const handlePointFocus = (index: number) => setHoveredIndex(index);
  const handlePointBlur = () => setHoveredIndex(null);

  return (
    <div className="chart-frame" role="group" aria-labelledby={chartTitle ? `chart-title-${chartTitle.replace(/\s+/g, '-')}` : undefined}>
      {chartTitle && <span id={`chart-title-${chartTitle.replace(/\s+/g, '-')}`} className="sr-only">{chartDescription}</span>}
      {primaryLabel || secondaryLabel ? (
        <div className="chart-legend" aria-hidden="true">
          {primaryLabel ? (
            <span>
              <i className="chart-legend-line chart-legend-primary" style={{ background: lineColor }} />
              {primaryLabel}
            </span>
          ) : null}
          {secondaryLabel ? (
            <span>
              <i className="chart-legend-line chart-legend-secondary" />
              {secondaryLabel}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="chart-body">
        {yLabels ? (
          <div className="chart-y-labels" aria-hidden="true">
            {yLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        ) : null}
        <div className="chart-plot-wrap">
          <svg viewBox="0 0 100 100" className="chart-svg" preserveAspectRatio="none" role="img" aria-label={chartDescription}>
            <title>{chartDescription}</title>
            {[18, 42, 66, 90].map((y) => (
              <line key={y} x1="0" y1={y} x2="100" y2={y} className="chart-grid" />
            ))}
            {secondary ? <polyline points={toPath(secondary)} className="chart-line-secondary" /> : null}
            {secondary
              ? points(secondary).map((point, i) => (
                  <circle
                    key={`s-${point.x}-${point.y}`}
                    cx={point.x}
                    cy={point.y}
                    r="1.1"
                    className="chart-point-secondary"
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                ))
              : null}
            <polyline points={toPath(primary)} className="chart-line-primary" style={{ stroke: lineColor }} />
            {points(primary).map((point, i) => (
              <circle
                key={`p-${point.x}-${point.y}`}
                cx={point.x}
                cy={point.y}
                r={hoveredIndex === i ? "2" : "1.2"}
                className={`chart-point-primary${hoveredIndex === i ? " chart-point-hovered" : ""}`}
                style={{ fill: lineColor }}
                tabIndex={0}
                onFocus={() => handlePointFocus(i)}
                onBlur={handlePointBlur}
                onMouseEnter={() => handlePointFocus(i)}
                onMouseLeave={handlePointBlur}
                aria-label={`${xLabels?.[i] || `Point ${i + 1}`}: ${Math.round(primary[i])}%`}
              />
            ))}
          </svg>
          {hoveredIndex !== null && (
            <div className="chart-tooltip" aria-hidden="true">
              <strong>{xLabels?.[hoveredIndex] || `Point ${hoveredIndex + 1}`}</strong>
              <span>{Math.round(primary[hoveredIndex])}%</span>
              {secondary && secondary[hoveredIndex] !== undefined && (
                <span className="chart-tooltip-secondary">{Math.round(secondary[hoveredIndex])}%</span>
              )}
            </div>
          )}
          {xLabels ? (
            <div className="chart-x-labels" aria-hidden="true">
              {xLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DataTable({
  columns,
  rows,
  link
}: Readonly<{
  columns: string[];
  rows: string[][];
  link?: string;
}>) {
  return (
    <div className="mini-table">
      <div className="mini-table-row mini-table-head" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((column) => (
          <span key={column}>{column}</span>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.join("-")} className="mini-table-row" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {row.map((cell, index) => (
            <span key={`${cell}-${index}`} className={cell.startsWith("+") ? "mini-table-positive" : ""}>
              {cell}
            </span>
          ))}
        </div>
      ))}
      {link ? (
        <button type="button" className="panel-footer-link mini-table-link">
          {link}
        </button>
      ) : null}
    </div>
  );
}

function ExecutiveTrendChart({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <div className="exec-chart">
      <div className="exec-chart-legend">
        <span className="exec-legend-item">
          <span className="exec-legend-line exec-legend-line-solid" />
          Net Sales
        </span>
        <span className="exec-legend-item">
          <span className="exec-legend-line exec-legend-line-dashed" />
          Prior Period
        </span>
      </div>

      <div className="exec-chart-body">
        <div className="exec-chart-y">
          <span>$150M</span>
          <span>$100M</span>
          <span>$50M</span>
          <span>$0</span>
        </div>

        <div className="exec-chart-plot">
          <LineChart
            primary={normalizedTrend(chartValues("executive"), dateRange)}
            secondary={normalizedTrend(comparisonValues("executive"), dateRange)}
          />
          <div className="exec-chart-x">
            <span>Apr 28</span>
            <span>May 2</span>
            <span>May 6</span>
            <span>May 8</span>
            <span>May 10</span>
            <span>May 12</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DonutChart({
  segments,
  title
}: Readonly<{
  segments: Segment[];
  title?: string;
}>) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const gradient = segments
    .map((segment, index) => {
      const start = segments.slice(0, index).reduce((sum, current) => sum + current.size, 0);
      const end = start + segment.size;
      return `${segment.color} ${start}% ${end}%`;
    })
    .join(", ");

  const totalValue = segments.reduce((sum, s) => sum + parseFloat(s.value.replace(/[^0-9.-]/g, "") || "0"), 0);
  const chartDescription = title
    ? `${title}. ${segments.length} segments: ${segments.map(s => `${s.label}: ${s.share || Math.round(s.size)}%`).join(", ")}. Total: ${totalValue.toLocaleString()}`
    : `Donut chart with ${segments.length} segments`;

  return (
    <div className="donut-layout" role="img" aria-label={chartDescription}>
      <div className="donut-ring" style={{ background: `conic-gradient(${gradient})` }} role="presentation" aria-hidden="true" />
      <div className="donut-legend" aria-hidden="true">
        {segments.map((segment, i) => (
          <div
            key={segment.label}
            className={`donut-legend-row${hoveredIndex === i ? " donut-legend-row-hovered" : ""}`}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <span className="donut-legend-dot" style={{ background: segment.color }} />
            <span>{segment.label}</span>
            <span>{segment.share ?? ""}</span>
            <span>{segment.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarList({
  rows,
  color,
  title
}: Readonly<{
  rows: Array<{ label: string; value: string; width: number }>;
  color?: string;
  title?: string;
}>) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const barColor = color ?? defaultChartColors.neutral;
  const chartDescription = title
    ? `${title}. ${rows.length} bars: ${rows.map(r => `${r.label}: ${r.value}`).join(", ")}`
    : `Bar chart with ${rows.length} items`;

  return (
    <div className="bar-list" role="list" aria-label={chartDescription}>
      {rows.map((row, i) => (
        <div
          key={row.label}
          className={`bar-list-row${hoveredIndex === i ? " bar-list-row-hovered" : ""}`}
          role="listitem"
          aria-label={`${row.label}: ${row.value}`}
          onMouseEnter={() => setHoveredIndex(i)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <span>{row.label}</span>
          <div className="bar-list-track">
            <div className="bar-list-fill" style={{ width: `${row.width}%`, background: barColor }} />
          </div>
          <span>{row.value}</span>
        </div>
      ))}
    </div>
  );
}

function CategoryTable({
  rows
}: Readonly<{
  rows: Array<{ label: string; value: string; delta: string }>;
}>) {
  return (
    <div className="category-table">
      <div className="category-table-head">
        <span>Category</span>
        <span>Net Sales</span>
        <span>vs Prior Period</span>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="category-table-row">
          <span>{row.label}</span>
          <span>{row.value}</span>
          <span>{row.delta}</span>
        </div>
      ))}
    </div>
  );
}

function PromotionCategoryTable({
  rows
}: Readonly<{
  rows: Array<{ label: string; sales: string; lift: string; roi: string; width: number }>;
}>) {
  return (
    <div className="promotion-category-table">
      <div className="promotion-category-head">
        <span>Category</span>
        <span>Incremental Sales</span>
        <span>Lift %</span>
        <span>ROI</span>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="promotion-category-row">
          <span>{row.label}</span>
          <span className="promotion-category-bar-cell">
            <i style={{ width: `${row.width}%` }} />
            <b>{row.sales}</b>
          </span>
          <span>{row.lift}</span>
          <span>{row.roi}</span>
        </div>
      ))}
    </div>
  );
}

function AlertList({
  items
}: Readonly<{
  items: string[];
}>) {
  return (
    <div className="alert-list">
      {items.map((item) => (
        <div key={item} className="alert-row">
          <span className="alert-icon">!</span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

function RouteShellScreen({
  route,
  userDisplayName
}: Readonly<{
  route: ScreenId;
  userDisplayName: string;
}>) {
  const routeSpec = routeSpecs[canonicalizeRoute(route)];
  const root = routeSpec.root ? routeSpec.root.replace("-", " ") : "entry";

  return (
    <section className={`screen-view screen-view-shell screen-view-${routeClassName(route)}`}>
      <div className="view-title analytics-view-title">
        <h1>{routeSpec.label}</h1>
        <p>{routeSpec.kind === "shell" ? "Navigation shell connected for this destination." : "Route destination connected."}</p>
      </div>

      <div className="shell-state-layout">
        <Panel title="Route Details">
          <BulletList
            items={[
              `Route ID ${route}`,
              `Top-level section ${root}`,
              "This screen is reachable from the primary nav and refresh restores the route state."
            ]}
          />
        </Panel>

        <Panel title="Shell States">
          <div className="shell-state-grid">
            {shellStates.map((state) => (
              <article key={state.label} className={`shell-state-card shell-state-card-${state.tone}`}>
                <strong>{state.label}</strong>
                <p>{state.description}</p>
              </article>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function HomeScreen({
  dateRange,
  onNavigate,
  userDisplayName
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
  userDisplayName: string;
}>) {
  const firstName = firstNameFromDisplayName(userDisplayName);

  return (
    <section className="screen-view screen-view-home">
      <div className="view-title">
        <h1>Welcome back, {firstName}!</h1>
        <p>{flatFileHome.welcomeMessage}</p>
      </div>

      <MetricRow metrics={metricsForScenario(homeMetrics, dateRange)} />

      <div className="content-grid">
        <Panel title="Quick Insights">
          <IconTextList
            items={[
              ...flatFileHome.quickInsights.map((insight) => ({ icon: "dashboard" as const, text: insight.body })),
              ...flatFileHome.alerts.map((alert) => ({ icon: "promotions" as const, text: alert.title }))
            ]}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("dashboards.executive-overview")}>
            View all insights
          </button>
        </Panel>

        <Panel title="Recommended Actions">
          <IconTextList
            items={flatFileHome.recommendedActions.map((text, index) => ({
              icon: (["reports", "assortment", "customers"] as const)[index % 3],
              text
            }))}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.performance")}>
            View all actions
          </button>
        </Panel>

        <Panel title="Recent Reports">
          <ListRows
            icon="reports"
            rows={flatFileHome.recentReports.map((report) => [report.name, formatFixtureDate(report.lastRunAt)])}
          />
        </Panel>

        <Panel title="Favorite Dashboards" action="View all">
          <div className="favorite-links">
            {flatFileHome.favoriteDashboards.map((dashboard) => (
              <button key={dashboard.id} type="button" onClick={() => onNavigate(dashboardTarget(dashboard))}>
                <AppIcon name="dashboard" className="favorite-link-icon" />
                {dashboard.label}
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function AssistantScreen({
  userDisplayName,
  onNavigate
}: Readonly<{
  userDisplayName: string;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const initials = initialsFromDisplayName(userDisplayName);
  const firstName = firstNameFromDisplayName(userDisplayName);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const prompts = flatFileAssistant.conversations.recommendedQuestions;
  const submitQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }
    setMessages((current) => [
      ...current,
      { role: "user", text: trimmed },
      {
        role: "assistant",
        text: assistantResponseForPrompt(trimmed).summary,
        response: assistantResponseForPrompt(trimmed)
      }
    ]);
    setDraft("");
  };

  return (
    <section className="screen-view screen-view-assistant">
      <div className="view-title">
        <div className="assistant-title-row">
          <h1>Macy&apos;s Intelligence Assistant</h1>
          <span className="beta-tag">BETA</span>
        </div>
        <div>
          <p>Ask anything about your business. I&apos;ll find the answers.</p>
        </div>
      </div>

      <div className="assistant-layout">
        <Panel className="assistant-main-panel">
          <div className="assistant-hero">
            <span className="assistant-avatar assistant-avatar-muted">{initials}</span>
            <div className="assistant-bubble">
              Hi {firstName}! I can help you explore your data, answer questions, and generate insights. Here are some
              popular questions to get started.
            </div>
          </div>

          {messages.length > 0 ? (
            <div className="assistant-thread">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}-${message.text}`} className={`assistant-message assistant-message-${message.role}`}>
                  {message.response ? <AssistantGovernedAnswer response={message.response} onNavigate={onNavigate} /> : message.text}
                </div>
              ))}
            </div>
          ) : null}

          {messages.length === 0 ? (
            <>
              <div className="assistant-prompt-grid">
                {prompts.map((prompt) => (
                  <button key={prompt} type="button" className="assistant-prompt" onClick={() => submitQuestion(prompt)}>
                    <AppIcon name="assistant" className="assistant-prompt-icon" />
                    {prompt}
                  </button>
                ))}
              </div>

              <button type="button" className="assistant-more-link">
                See more question ideas
              </button>
            </>
          ) : null}

          <form
            className="assistant-input-row"
            onSubmit={(event) => {
              event.preventDefault();
              submitQuestion(draft);
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question about your data..."
              aria-label="Ask a question about your data"
            />
            <button type="submit" className="assistant-send">
              <AppIcon name="send" className="assistant-send-icon" />
            </button>
          </form>

          <p className="assistant-footnote">AI responses may include mistakes. Please verify important information.</p>
        </Panel>

        <div className="assistant-side">
          <Panel title="Recent Conversations">
            <ListRows
              rows={flatFileAssistant.conversations.conversations.map((conversation) => [
                conversation.title,
                formatFixtureDate(conversation.lastMessageAt)
              ])}
            />
            <button type="button" className="panel-footer-link">
              View all conversations
            </button>
          </Panel>

          <Panel title="Need ideas?">
            <p className="muted-copy">Browse all recommended questions and workflows.</p>
            <button type="button" className="outline-button">
              Explore all
            </button>
          </Panel>
        </div>
      </div>
    </section>
  );
}

function ExecutiveScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-executive">
      <div className="view-title analytics-view-title">
        <h1>Executive Overview</h1>
      </div>
      <MetricRow metrics={metricsForScenario(executiveMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Sales Trend">
          <ExecutiveTrendChart dateRange={dateRange} />
        </Panel>
        <Panel title="Sales by Category">
          <DonutChart
            segments={[
              { label: "Women's", share: "34.6%", value: "$44.6M", size: 34, color: "#c8102e" },
              { label: "Beauty", share: "18.7%", value: "$31.7M", size: 18, color: "#f5a524" },
              { label: "Men's", share: "16.3%", value: "$21.1M", size: 16, color: "#2f5fb0" },
              { label: "Home", share: "14.2%", value: "$18.9M", size: 14, color: "#6a82b8" },
              { label: "Shoes", share: "9.2%", value: "$13.6M", size: 10, color: "#d5dbe7" },
              { label: "Jewelry", share: "7.0%", value: "$9.0M", size: 8, color: "#f4c6d0" }
            ]}
          />
        </Panel>
        <Panel title="Top Performing Categories">
          <CategoryTable
            rows={flatFileDashboards.executive.categoryContribution.rows.map((row) => ({
              label: String(row.category),
              value: formatCurrencyMillions(row.netSales),
              delta: `+${formatPercent(row.vsPrior)}`
            }))}
          />
        </Panel>
        <Panel title="At Risk Alerts" action="View all alerts">
          <AlertList items={flatFileDashboards.executive.alerts.map((alert) => alert.title)} />
        </Panel>
      </div>
    </section>
  );
}

function SupplierScreen({
  dateRange,
  title = "Supplier Performance"
}: Readonly<{
  dateRange: DateRangeId;
  title?: string;
}>) {
  return (
    <section className="screen-view screen-view-supplier">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>{title}</h1>
        </div>
        <label>
          <span>Brand</span>
          <select aria-label="Brand">
            <option>Acme Brands</option>
          </select>
        </label>
      </div>
      <MetricRow metrics={metricsForScenario(supplierMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Sales Over Time">
          <LineChart
            primary={normalizedTrend(chartValues("partner"), dateRange)}
            secondary={normalizedTrend(comparisonValues("partner"), dateRange)}
            primaryLabel="Net Sales"
            secondaryLabel="Prior Year"
            yLabels={["$10M", "$5M", "$0"]}
            xLabels={chartLabels("partner")}
          />
        </Panel>
        <Panel title="Sales by Category">
          <BarList rows={numericSeries(flatFileDashboards.partner.benchmarkSummary, "category", "netSales")} />
        </Panel>
        <Panel title="Top SKUs">
          <DataTable
            columns={flatFileDashboards.partner.tables[1].columns.map((column) => column.label)}
            rows={tableRows(flatFileDashboards.partner.tables[1])}
            link="View all SKUs"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList items={flatFileDashboards.partner.insights.map((insight) => insight.body)} />
        </Panel>
      </div>
    </section>
  );
}

function PromotionScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-promotion">
      <div className="view-title analytics-view-title">
        <h1>Promotion Performance</h1>
      </div>
      <MetricRow metrics={metricsForScenario(promotionMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Incremental Sales Over Time">
          <LineChart
            primary={normalizedTrend(chartValues("promotions"), dateRange)}
            yLabels={["$3M", "$2M", "$1M"]}
            xLabels={chartLabels("promotions")}
          />
        </Panel>
        <Panel title="Top Promotions">
          <DataTable
            columns={["Promotion", "Incremental Sales", "ROI"]}
            rows={flatFileDashboards.promotions.topPromotions.rows.map((row) => [
              String(row.promotion),
              formatCurrencyMillions(row.incrementalSales),
              formatRatio(row.roi)
            ])}
            link="View all promotions"
          />
        </Panel>
        <Panel title="Promotion Performance by Category">
          <PromotionCategoryTable
            rows={flatFileDashboards.promotions.topPromotions.rows.map((row) => ({
              label: String(row.promotion),
              sales: formatCurrencyMillions(row.incrementalSales),
              lift: formatPercent(row.lift),
              roi: formatRatio(row.roi),
              width: Math.max(20, Math.round(Number(row.lift ?? 0) * 4))
            }))}
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              ...flatFileDashboards.promotions.insights.map((insight) => insight.body),
              ...flatFileDashboards.promotions.alerts.map((alert) => alert.title)
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

const brandPerformanceRows = [
  { brand: "Acme Brands", netSales: 42.3, growth: "+8.2%", margin: 32.1, lift: 14.3, roi: 3.2 },
  { brand: "Global Co", netSales: 31.7, growth: "+5.1%", margin: 28.4, lift: 9.8, roi: 2.4 },
  { brand: "Prime Goods", netSales: 28.9, growth: "+12.3%", margin: 35.2, lift: 18.7, roi: 4.1 },
  { brand: "Sunrise Inc", netSales: 22.4, growth: "+3.2%", margin: 26.8, lift: 6.5, roi: 1.9 },
  { brand: "Metro Corp", netSales: 18.6, growth: "+7.8%", margin: 30.1, lift: 11.2, roi: 2.8 }
];

const skuPerformanceRows = [
  { sku: "SKU-001", name: "Acme Pro Widget", category: "Electronics", sales: 245000, units: 1230, lift: 18.2, roi: 3.8 },
  { sku: "SKU-002", name: "Acme Ultra Item", category: "Home", sales: 189000, units: 945, lift: 14.5, roi: 3.1 },
  { sku: "SKU-003", name: "Acme Basic Good", category: "Apparel", sales: 156000, units: 2340, lift: 8.9, roi: 2.2 },
  { sku: "SKU-004", name: "Acme Premium Set", category: "Beauty", sales: 142000, units: 710, lift: 22.1, roi: 4.5 },
  { sku: "SKU-005", name: "Acme Value Pack", category: "Food", sales: 128000, units: 3200, lift: 12.3, roi: 2.9 }
];

const distributionRows = [
  { region: "Northeast", stores: 142, coverage: 94, sales: 18.3, growth: "+5.2%" },
  { region: "Southeast", stores: 98, coverage: 87, sales: 12.7, growth: "+7.1%" },
  { region: "Midwest", stores: 76, coverage: 78, sales: 9.4, growth: "+3.8%" },
  { region: "Southwest", stores: 64, coverage: 82, sales: 7.2, growth: "+9.4%" },
  { region: "West Coast", stores: 58, coverage: 91, sales: 14.8, growth: "+6.3%" }
];

const promotionEvents = [
  { id: "1", name: "Memorial Day Sale", start: "May 27, 2024", end: "May 29, 2024", status: "completed", roi: 3.2 },
  { id: "2", name: "Summer Kickoff", start: "Jun 1, 2024", end: "Jun 15, 2024", status: "active", roi: 2.8 },
  { id: "3", name: "Independence Day", start: "Jul 4, 2024", end: "Jul 6, 2024", status: "scheduled", roi: null },
  { id: "4", name: "Back to School", start: "Aug 15, 2024", end: "Sep 5, 2024", status: "scheduled", roi: null },
  { id: "5", name: "Labor Day", start: "Sep 2, 2024", end: "Sep 4, 2024", status: "scheduled", roi: null }
];

const fundingData = {
  totalBudget: 2500000,
  used: 1875000,
  available: 625000,
  campaigns: [
    { name: "Memorial Day", spend: 320000, salesLift: 420000, roi: 3.1 },
    { name: "Summer Kickoff", spend: 280000, salesLift: 340000, roi: 2.8 },
    { name: "Spring Season", spend: 450000, salesLift: 620000, roi: 2.9 },
    { name: "Q1 Marketing", spend: 520000, salesLift: 780000, roi: 3.2 },
    { name: "Holiday Prep", spend: 305000, salesLift: 410000, roi: 3.0 }
  ]
};

function BrandPerformanceScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-brand-performance">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Brand Performance</h1>
          <p>Brand-level promotion performance with lift and ROI metrics across partner scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Time Period</span>
            <select aria-label="Time period">
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>Year to Date</option>
            </select>
          </label>
        </div>
      </div>
      <MetricRow metrics={metricsForScenario(promotionMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Brand Rankings by ROI">
          <DataTable
            columns={["Brand", "Net Sales", "Growth", "Margin", "Lift", "ROI"]}
            rows={brandPerformanceRows.map((row) => [
              row.brand,
              formatCurrencyMillions(row.netSales),
              row.growth,
              `${row.margin}%`,
              formatPercent(row.lift),
              formatRatio(row.roi)
            ])}
          />
        </Panel>
        <Panel title="Brand Performance Distribution">
          <BarList
            rows={brandPerformanceRows.map((row, index) => ({
              label: row.brand,
              value: formatCurrencyMillions(row.netSales),
              width: Math.max(20, Math.round(row.netSales * 2))
            }))}
          />
        </Panel>
        <Panel title="Top Performing Brands">
          <ListRows
            rows={brandPerformanceRows.slice(0, 3).map((row) => [row.brand, `${row.roi}x ROI`])}
            icon="promotions"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "Acme Brands leads with 14.3% lift and 3.2x ROI, outperforming category average.",
              "Prime Goods shows strongest growth at +12.3% with premium margins.",
              "Partner scope restricts Global Co visibility to brand-level metrics only."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SkuPerformanceScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const [sortBy, setSortBy] = useState<"sales" | "lift" | "roi">("sales");
  const sortedRows = [...skuPerformanceRows].sort((a, b) => {
    if (sortBy === "sales") return b.sales - a.sales;
    if (sortBy === "lift") return b.lift - a.lift;
    return b.roi - a.roi;
  });

  return (
    <section className="screen-view screen-view-sku-performance">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>SKU Performance</h1>
          <p>Individual SKU promotion effectiveness within partner brand scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Sort By</span>
            <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value as "sales" | "lift" | "roi")}>
              <option value="sales">Net Sales</option>
              <option value="lift">Lift</option>
              <option value="roi">ROI</option>
            </select>
          </label>
          <label>
            <span>Category</span>
            <select aria-label="Category">
              <option>All Categories</option>
              <option>Electronics</option>
              <option>Home</option>
              <option>Apparel</option>
              <option>Beauty</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Top SKUs by Performance">
          <DataTable
            columns={["SKU", "Name", "Category", "Net Sales", "Units", "Lift", "ROI"]}
            rows={sortedRows.map((row) => [
              row.sku,
              row.name,
              row.category,
              formatCurrencyMillions(row.sales),
              String(row.units),
              formatPercent(row.lift),
              formatRatio(row.roi)
            ])}
          />
        </Panel>
        <Panel title="SKU Performance Distribution">
          <BarList
            rows={sortedRows.map((row) => ({
              label: row.sku,
              value: formatCurrencyMillions(row.sales),
              width: Math.max(20, Math.round((row.sales / 250000) * 80))
            }))}
          />
        </Panel>
        <Panel title="Category Breakdown">
          <ListRows
            rows={[
              ["Electronics", "$245K"],
              ["Home", "$189K"],
              ["Apparel", "$156K"],
              ["Beauty", "$142K"],
              ["Food", "$128K"]
            ]}
            icon="promotions"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "SKU-001 (Acme Pro Widget) leads with $245K sales and 3.8x ROI.",
              "Beauty category shows highest lift (22.1%) despite lower volume.",
              "Partner scope filters out competitor SKUs, showing Acme portfolio only."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function DistributionScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const totalStores = distributionRows.reduce((sum, r) => sum + r.stores, 0);
  const avgCoverage = Math.round(distributionRows.reduce((sum, r) => sum + r.coverage, 0) / distributionRows.length);
  const totalSales = distributionRows.reduce((sum, r) => sum + r.sales, 0);

  return (
    <section className="screen-view screen-view-distribution">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Distribution</h1>
          <p>Store coverage and geographic distribution of promotions within partner scope.</p>
        </div>
        <label>
          <span>Region</span>
          <select aria-label="Region">
            <option>All Regions</option>
            <option>Northeast</option>
            <option>Southeast</option>
            <option>Midwest</option>
            <option>Southwest</option>
            <option>West Coast</option>
          </select>
        </label>
      </div>
      <div className="content-grid">
        <Panel title="Coverage by Region">
          <DataTable
            columns={["Region", "Stores", "Coverage %", "Net Sales", "Growth"]}
            rows={distributionRows.map((row) => [
              row.region,
              String(row.stores),
              `${row.coverage}%`,
              formatCurrencyMillions(row.sales),
              row.growth
            ])}
          />
        </Panel>
        <Panel title="Regional Sales Distribution">
          <BarList
            rows={distributionRows.map((row) => ({
              label: row.region,
              value: formatCurrencyMillions(row.sales),
              width: Math.max(20, Math.round((row.sales / 20) * 80))
            }))}
          />
        </Panel>
        <Panel title="Coverage Summary">
          <ListRows
            rows={[
              ["Total Stores", String(totalStores)],
              ["Avg Coverage", `${avgCoverage}%`],
              ["Total Sales", formatCurrencyMillions(totalSales)],
              ["Top Region", "Northeast"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              `Northeast leads with ${distributionRows[0].coverage}% coverage and $18.3M in sales.`,
              "West Coast shows highest growth potential with 91% coverage.",
              "Partner scope restricts visibility to regions with Acme distribution agreements."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function PromotionCalendarScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-promotion-calendar">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Promotion Calendar</h1>
          <p>Scheduled and historical promotion events within partner scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>View</span>
            <select aria-label="View">
              <option>Calendar</option>
              <option>List</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select aria-label="Status">
              <option>All</option>
              <option>Active</option>
              <option>Scheduled</option>
              <option>Completed</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Upcoming Promotions">
          <DataTable
            columns={["Promotion", "Start Date", "End Date", "Status", "ROI"]}
            rows={promotionEvents.map((event) => [
              event.name,
              event.start,
              event.end,
              event.status.charAt(0).toUpperCase() + event.status.slice(1),
              event.roi ? formatRatio(event.roi) : "-"
            ])}
          />
        </Panel>
        <Panel title="Active Promotions">
          <ListRows
            rows={promotionEvents.filter((e) => e.status === "active").map((e) => [e.name, `Ends ${e.end}`])}
            icon="promotions"
          />
        </Panel>
        <Panel title="Scheduled Promotions">
          <ListRows
            rows={promotionEvents.filter((e) => e.status === "scheduled").map((e) => [e.name, `Starts ${e.start}`])}
            icon="question"
          />
        </Panel>
        <Panel title="Performance Summary">
          <ListRows
            rows={[
              ["Completed", "1"],
              ["Active", "1"],
              ["Scheduled", "3"],
              ["Avg ROI", "3.0x"]
            ]}
            icon="question"
          />
        </Panel>
      </div>
    </section>
  );
}

function FundingRoiScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const usedPct = (fundingData.used / fundingData.totalBudget) * 100;

  return (
    <section className="screen-view screen-view-funding-roi">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Funding &amp; ROI</h1>
          <p>Promotion spend tracking and return on investment within partner scope.</p>
        </div>
        <label>
          <span>Campaign</span>
          <select aria-label="Campaign">
            <option>All Campaigns</option>
            {fundingData.campaigns.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="content-grid">
        <Panel title="Budget Overview">
          <div className="budget-summary">
            <div className="budget-bar">
              <div className="budget-bar-used" style={{ width: `${usedPct}%` }} />
            </div>
            <ListRows
              rows={[
                ["Total Budget", formatCurrencyMillions(fundingData.totalBudget)],
                ["Used", formatCurrencyMillions(fundingData.used)],
                ["Available", formatCurrencyMillions(fundingData.available)],
                ["Utilization", `${usedPct.toFixed(0)}%`]
              ]}
            />
          </div>
        </Panel>
        <Panel title="Campaign ROI">
          <DataTable
            columns={["Campaign", "Spend", "Sales Lift", "ROI"]}
            rows={fundingData.campaigns.map((campaign) => [
              campaign.name,
              formatCurrencyMillions(campaign.spend),
              formatCurrencyMillions(campaign.salesLift),
              formatRatio(campaign.roi)
            ])}
          />
        </Panel>
        <Panel title="Top Performing Campaigns">
          <ListRows
            rows={fundingData.campaigns.sort((a, b) => b.roi - a.roi).slice(0, 3).map((c) => [c.name, `${c.roi}x ROI`])}
            icon="promotions"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              `Total spend: $1.88M with $4.3M attributed sales lift (2.3x multiplier).`,
              "Q1 Marketing campaign delivered highest absolute ROI at 3.2x.",
              "Partner scope restricts visibility to Acme-funded promotions only."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function AssortmentScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-assortment">
      <div className="view-title analytics-view-title">
        <h1>Inventory Overview</h1>
      </div>
      <MetricRow metrics={metricsForScenario(assortmentMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Inventory by Category">
          <DonutChart
            segments={[
              { label: "Women's", share: "43.7%", value: "$36.4M", size: 36, color: "#c8102e" },
              { label: "Men's", share: "17.3%", value: "$15.8M", size: 17, color: "#2f5fb0" },
              { label: "Home", share: "16.3%", value: "$13.1M", size: 16, color: "#6a82b8" },
              { label: "Beauty", share: "14.3%", value: "$12.7M", size: 14, color: "#f5a524" },
              { label: "Shoes", share: "6.0%", value: "$5.1M", size: 6, color: "#d5dbe7" },
              { label: "Jewelry", share: "2.8%", value: "$2.4M", size: 11, color: "#8bb6e8" }
            ]}
          />
        </Panel>
        <Panel title="Top Items at Risk (OOS)">
          <DataTable
            columns={["SKU", "Store Count", "OOS %"]}
            rows={flatFileDashboards.assortmentSupply.atRiskItems.rows.map((row) => [
              String(row.sku),
              formatValue(row.storeCount),
              formatPercent(row.oosRate)
            ])}
            link="View all at risk items"
          />
        </Panel>
        <Panel title="Inventory Trend">
          <LineChart
            primary={normalizedTrend(chartValues("assortmentSupply"), dateRange)}
            secondary={normalizedTrend(comparisonValues("assortmentSupply"), dateRange)}
            primaryLabel="On Hand Value"
            secondaryLabel="In Stock %"
            yLabels={["$150M", "$100M", "$0"]}
            xLabels={chartLabels("assortmentSupply")}
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              ...flatFileDashboards.assortmentSupply.insights.map((insight) => insight.body),
              ...flatFileDashboards.assortmentSupply.alerts.map((alert) => alert.title)
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

const customerSegments = [
  { id: "SEG-001", name: "Loyal Spenders", count: 45230, sales: 28.4, avgOrder: 628, growth: "+12.3%" },
  { id: "SEG-002", name: "Frequent Browsers", count: 89450, sales: 18.2, avgOrder: 203, growth: "+8.7%" },
  { id: "SEG-003", name: "Occasional Shoppers", count: 156780, sales: 12.8, avgOrder: 82, growth: "+5.2%" },
  { id: "SEG-004", name: "At-Risk Churners", count: 32100, sales: 4.2, avgOrder: 131, growth: "-3.1%" },
  { id: "SEG-005", name: "New Acquisitions", count: 67890, sales: 8.9, avgOrder: 131, growth: "+22.4%" }
];

const customerBehaviorMetrics = {
  purchaseFrequency: { current: 3.2, prior: 2.8, change: "+14.3%" },
  avgOrderValue: { current: 189, prior: 172, change: "+9.9%" },
  basketSize: { current: 2.4, prior: 2.1, change: "+14.3%" },
  conversionRate: { current: 4.2, prior: 3.8, change: "+10.5%" },
  churnRate: { current: 2.1, prior: 2.4, change: "-12.5%" }
};

const loyaltyTiers = [
  { tier: "Platinum", members: 8920, sales: 18.3, avgSpend: 2052, retention: 98.2 },
  { tier: "Gold", members: 34500, sales: 22.8, avgSpend: 661, retention: 94.5 },
  { tier: "Silver", members: 89200, sales: 18.2, avgSpend: 204, retention: 87.3 },
  { tier: "Bronze", members: 156780, sales: 12.4, avgSpend: 79, retention: 72.1 }
];

function CustomerSegmentsScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-customer-segments">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Customer Segments</h1>
          <p>Aggregate customer segments within privacy-compliant scope.</p>
        </div>
        <label>
          <span>Segment Type</span>
          <select aria-label="Segment type">
            <option>All Segments</option>
            <option>Loyal Spenders</option>
            <option>Frequent Browsers</option>
            <option>Occasional Shoppers</option>
          </select>
        </label>
      </div>
      <div className="content-grid">
        <Panel title="Customer Segments (Aggregated)">
          <DataTable
            columns={["Segment", "Customers", "Net Sales", "Avg Order", "Growth"]}
            rows={customerSegments.map((seg) => [
              seg.name,
              seg.count.toLocaleString(),
              formatCurrencyMillions(seg.sales),
              `$${seg.avgOrder}`,
              seg.growth
            ])}
          />
        </Panel>
        <Panel title="Segment Distribution">
          <BarList
            rows={customerSegments.map((seg) => ({
              label: seg.name.length > 15 ? seg.name.slice(0, 15) + "..." : seg.name,
              value: formatCurrencyMillions(seg.sales),
              width: Math.max(20, Math.round((seg.sales / 30) * 80))
            }))}
          />
        </Panel>
        <Panel title="Segment Insights">
          <BulletList
            items={[
              "Loyal Spenders (45K customers) drive 28.4% of revenue with highest AOV.",
              "New Acquisitions show +22.4% growth, indicating strong funnel performance.",
              "Privacy threshold applied: segments below 10K suppressed from view."
            ]}
          />
        </Panel>
        <Panel title="Privacy Compliance">
          <ListRows
            rows={[
              ["PII Mode", "Aggregate Only"],
              ["Suppressed Segments", "2"],
              ["Minimum Threshold", "10,000"],
              ["Export Restricted", "Yes"]
            ]}
            icon="lock"
          />
        </Panel>
      </div>
    </section>
  );
}

function CustomerBehaviorScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const metrics = Object.entries(customerBehaviorMetrics).map(([key, val]) => ({
    key: key.replace(/([A-Z])/g, " $1").trim(),
    ...val
  }));

  return (
    <section className="screen-view screen-view-customer-behavior">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Customer Behavior</h1>
          <p>Aggregate behavior metrics within privacy-compliant scope.</p>
        </div>
        <label>
          <span>Time Period</span>
          <select aria-label="Time period">
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
            <option>Year to Date</option>
          </select>
        </label>
      </div>
      <MetricRow
        metrics={[
          { label: "Purchase Frequency", value: "3.2x", delta: "+14.3%", tone: "positive" },
          { label: "Avg Order Value", value: "$189", delta: "+9.9%", tone: "positive" },
          { label: "Conversion Rate", value: "4.2%", delta: "+10.5%", tone: "positive" }
        ]}
      />
      <div className="content-grid">
        <Panel title="Behavior Metrics">
          <DataTable
            columns={["Metric", "Current", "Prior", "Change"]}
            rows={metrics.map((m) => [
              m.key,
              typeof m.current === "number" && m.key.includes("Rate") ? `${m.current}%` : String(m.current),
              typeof m.prior === "number" && m.key.includes("Rate") ? `${m.prior}%` : String(m.prior),
              m.change
            ])}
          />
        </Panel>
        <Panel title="Trend Analysis">
          <LineChart
            primary={[2.8, 2.9, 3.0, 3.1, 3.2]}
            primaryLabel="Purchase Frequency"
            yLabels={["2.5", "3.0", "3.5"]}
            xLabels={["Jan", "Feb", "Mar", "Apr", "May"]}
          />
        </Panel>
        <Panel title="Privacy Compliance">
          <ListRows
            rows={[
              ["Individual Records", "Suppressed"],
              ["Behavioral Trends", "Visible"],
              ["Time Granularity", "Monthly"],
              ["Location Data", "Region Only"]
            ]}
            icon="lock"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "Purchase frequency improved 14.3% period-over-period.",
              "Churn rate decreased 12.5%, indicating improved retention.",
              "All metrics use aggregate-only data per privacy requirements."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function CustomerLoyaltyScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const totalMembers = loyaltyTiers.reduce((sum, t) => sum + t.members, 0);
  const totalSales = loyaltyTiers.reduce((sum, t) => sum + t.sales, 0);

  return (
    <section className="screen-view screen-view-customer-loyalty">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Customer Loyalty</h1>
          <p>Loyalty program tiers and metrics within privacy-compliant scope.</p>
        </div>
        <label>
          <span>Tier</span>
          <select aria-label="Tier">
            <option>All Tiers</option>
            <option>Platinum</option>
            <option>Gold</option>
            <option>Silver</option>
            <option>Bronze</option>
          </select>
        </label>
      </div>
      <MetricRow
        metrics={[
          { label: "Total Members", value: String(totalMembers), delta: "+8.2%", tone: "positive" },
          { label: "Program Revenue", value: formatCurrencyMillions(totalSales), delta: "+12.3%", tone: "positive" },
          { label: "Avg Retention", value: "87.8%", delta: "+2.1%", tone: "positive" }
        ]}
      />
      <div className="content-grid">
        <Panel title="Loyalty Tiers">
          <DataTable
            columns={["Tier", "Members", "Net Sales", "Avg Spend", "Retention %"]}
            rows={loyaltyTiers.map((tier) => [
              tier.tier,
              tier.members.toLocaleString(),
              formatCurrencyMillions(tier.sales),
              `$${tier.avgSpend}`,
              `${tier.retention}%`
            ])}
          />
        </Panel>
        <Panel title="Tier Distribution">
          <DonutChart
            segments={loyaltyTiers.map((tier, i) => ({
              label: tier.tier,
              value: `${((tier.members / totalMembers) * 100).toFixed(1)}%`,
              share: `${((tier.members / totalMembers) * 100).toFixed(1)}%`,
              size: Math.round((tier.members / totalMembers) * 100),
              color: ["#c8102e", "#2f5fb0", "#6a82b8", "#f5a524"][i]
            }))}
          />
        </Panel>
        <Panel title="Top Tier Performance">
          <ListRows
            rows={[
              ["Platinum Members", "8,920"],
              ["Platinum Revenue", "$18.3M"],
              ["Platinum Retention", "98.2%"]
            ]}
            icon="promotions"
          />
        </Panel>
        <Panel title="Privacy Compliance">
          <ListRows
            rows={[
              ["Member Data", "Aggregated"],
              ["Tier Transitions", "Visible"],
              ["Individual History", "Hidden"],
              ["Points Balance", "Hidden"]
            ]}
            icon="lock"
          />
        </Panel>
      </div>
    </section>
  );
}

function CustomerScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const [selectedState, setSelectedState] = useState("Florida");
  const heatmapValues = heatmapValuesForScenario(dateRange);

  return (
    <section className="screen-view screen-view-customer">
      <div className="view-title analytics-view-title">
        <h1>Customer Overview</h1>
      </div>
      <MetricRow metrics={metricsForScenario(customerMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Customers Over Time">
          <LineChart
            primary={normalizedTrend(chartValues("customers"), dateRange)}
            color="#2f5fb0"
            yLabels={["6M", "4M", "2M"]}
            xLabels={chartLabels("customers")}
          />
        </Panel>
        <Panel title="Top Segments by Sales" className="customer-combined-panel">
          <DataTable
            columns={["Segment", "% of Sales", "vs Prior Period"]}
            rows={flatFileDashboards.customers.segmentSummary.rows.map((row) => [
              String(row.segment),
              formatPercent(row.salesShare),
              `+${formatPercent(row.vsPrior)}`
            ])}
            link="View all segments"
          />
          <div className="customer-map-section">
            <h3>Top Customer Locations</h3>
            <UsHeatmap values={heatmapValues} selectedState={selectedState} onStateSelect={setSelectedState} />
          </div>
        </Panel>
        <Panel title="Insights">
          <BulletList items={flatFileDashboards.customers.insights.map((insight) => insight.body)} />
        </Panel>
      </div>
    </section>
  );
}

const sharedReports = [
  { id: "RPT-101", name: "Q1 Sales Summary", owner: "John Smith", shared: "Apr 10, 2024", access: "Edit" },
  { id: "RPT-102", name: "Category Performance", owner: "Sarah Johnson", shared: "Apr 8, 2024", access: "View" },
  { id: "RPT-103", name: "Regional Trends", owner: "Mike Chen", shared: "Apr 5, 2024", access: "Edit" },
  { id: "RPT-104", name: "Inventory Forecast", owner: "Emily Davis", shared: "Apr 1, 2024", access: "View" }
];

const scheduledReports = [
  { id: "SCH-001", name: "Weekly Sales Digest", frequency: "Weekly", nextRun: "May 6, 2024", recipients: 3, status: "Active" },
  { id: "SCH-002", name: "Monthly KPI Summary", frequency: "Monthly", nextRun: "Jun 1, 2024", recipients: 5, status: "Active" },
  { id: "SCH-003", name: "Daily Inventory Alert", frequency: "Daily", nextRun: "May 3, 2024", recipients: 2, status: "Active" },
  { id: "SCH-004", name: "Quarterly Business Review", frequency: "Quarterly", nextRun: "Jul 1, 2024", recipients: 8, status: "Paused" }
];

function SharedReportsScreen({
  reports,
  onRunReport
}: Readonly<{
  reports: ReportRecord[];
  onRunReport: (name: string) => void;
}>) {
  return (
    <section className="screen-view screen-view-shared-reports">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Shared With Me</h1>
          <p>Reports shared by other users within partner scope.</p>
        </div>
        <label>
          <span>Filter</span>
          <select aria-label="Filter">
            <option>All Access</option>
            <option>Can Edit</option>
            <option>Can View</option>
          </select>
        </label>
      </div>
      <div className="content-grid">
        <Panel title="Shared Reports">
          <DataTable
            columns={["Report", "Owner", "Shared Date", "Access"]}
            rows={sharedReports.map((r) => [
              r.name,
              r.owner,
              r.shared,
              r.access
            ])}
          />
        </Panel>
        <Panel title="Recently Shared">
          <ListRows
            rows={sharedReports.slice(0, 3).map((r) => [r.name, r.shared])}
            icon="reports"
          />
        </Panel>
        <Panel title="Access Summary">
          <ListRows
            rows={[
              ["Can Edit", "2"],
              ["Can View", "2"],
              ["Total Shared", "4"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "John Smith shared 3 reports with you this month.",
              "All shared reports respect partner scope boundaries.",
              "Edit access allows running but not modifying report definitions."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function ScheduledReportsScreen({
  reports,
  onRunReport
}: Readonly<{
  reports: ReportRecord[];
  onRunReport: (name: string) => void;
}>) {
  return (
    <section className="screen-view screen-view-scheduled-reports">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Scheduled Reports</h1>
          <p>Automated report delivery within partner scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Status</span>
            <select aria-label="Status">
              <option>All</option>
              <option>Active</option>
              <option>Paused</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Scheduled Reports">
          <DataTable
            columns={["Report Name", "Frequency", "Next Run", "Recipients", "Status"]}
            rows={scheduledReports.map((r) => [
              r.name,
              r.frequency,
              r.nextRun,
              String(r.recipients),
              r.status
            ])}
          />
        </Panel>
        <Panel title="Active Schedules">
          <ListRows
            rows={scheduledReports.filter((r) => r.status === "Active").map((r) => [r.name, r.frequency])}
            icon="question"
          />
        </Panel>
        <Panel title="Upcoming Runs">
          <ListRows
            rows={[
              ["Daily Inventory Alert", "Tomorrow 8:00 AM"],
              ["Weekly Sales Digest", "May 6, 2024"],
              ["Monthly KPI Summary", "Jun 1, 2024"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "3 active schedules delivering reports to 10 recipients total.",
              "Partner scope restricts schedule visibility to own + shared schedules.",
              "Paused schedule can be resumed from report detail."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function ReportsScreen({
  reports,
  onRunReport
}: Readonly<{
  reports: ReportRecord[];
  onRunReport: (name: string) => void;
}>) {
  return (
    <section className="screen-view screen-view-reports">
      <div className="view-title">
        <h1>My Reports</h1>
      </div>
      <Panel title="Report Library">
        <table className="report-table">
          <thead>
            <tr>
              <th>Report Name</th>
              <th>Description</th>
              <th>Last Run</th>
              <th>Created By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td>{row.description}</td>
                <td>{row.lastRun}</td>
                <td>{row.createdBy}</td>
                <td>
                  <div className="report-actions">
                    <button type="button" aria-label={`Duplicate ${row.name}`}>
                      <AppIcon name="copy" className="report-action-icon" />
                    </button>
                    <button type="button" aria-label={`Run ${row.name}`} onClick={() => onRunReport(row.name)}>
                      <AppIcon name="download" className="report-action-icon" />
                    </button>
                    <button type="button" aria-label={`More actions for ${row.name}`}>
                      <AppIcon name="more" className="report-action-icon" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-table-footer">
          <span>Showing 1 to 6 of 12 reports</span>
          <div className="report-pagination" aria-label="Report pages">
            <button type="button" aria-label="Previous page">‹</button>
            <button type="button" className="report-page-active">1</button>
            <button type="button">2</button>
            <button type="button" aria-label="Next page">›</button>
          </div>
        </div>
      </Panel>
    </section>
  );
}

const assortmentHierarchyRows = [
  { category: "Women's", subcategories: 42, skus: 2840, sales: 36.4, growth: "+8.2%", atRisk: 124 },
  { category: "Men's", subcategories: 28, skus: 1890, sales: 15.8, growth: "+5.1%", atRisk: 67 },
  { category: "Home", subcategories: 35, skus: 2100, sales: 13.1, growth: "+3.8%", atRisk: 89 },
  { category: "Beauty", subcategories: 22, skus: 1450, sales: 12.7, growth: "+12.3%", atRisk: 45 },
  { category: "Shoes", subcategories: 18, skus: 980, sales: 5.1, growth: "+2.1%", atRisk: 34 },
  { category: "Jewelry", subcategories: 15, skus: 720, sales: 2.4, growth: "+6.7%", atRisk: 18 }
];

const replenishmentQueue = [
  { sku: "SKU-A001", name: "Women's Classic Tee", location: "DC-East", qty: 450, urgency: "high", eta: "2 days" },
  { sku: "SKU-A002", name: "Men's Performance Shorts", location: "DC-Central", qty: 320, urgency: "medium", eta: "5 days" },
  { sku: "SKU-A003", name: "Home Collection Blanket", location: "DC-West", qty: 180, urgency: "high", eta: "1 day" },
  { sku: "SKU-A004", name: "Beauty Serum Premium", location: "DC-East", qty: 95, urgency: "critical", eta: "same day" },
  { sku: "SKU-A005", name: "Kids Denim Jacket", location: "DC-Central", qty: 280, urgency: "low", eta: "7 days" }
];

const newArrivalsCohorts = [
  { id: "SPRING-001", name: "Spring Collection A", launch: "Mar 15, 2024", skus: 245, sales: 89.3, status: "live" },
  { id: "SPRING-002", name: "Spring Collection B", launch: "Apr 1, 2024", skus: 189, sales: 56.2, status: "live" },
  { id: "SPRING-003", name: "Spring Collection C", launch: "Apr 20, 2024", skus: 156, sales: 23.1, status: "growing" },
  { id: "SUMMER-001", name: "Summer Preview", launch: "May 15, 2024", skus: 312, sales: 0, status: "launching" }
];

function AssortmentScreen2({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-assortment-detail">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Assortment</h1>
          <p>Category hierarchy and SKU count within partner brand scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Category</span>
            <select aria-label="Category">
              <option>All Categories</option>
              <option>Women's</option>
              <option>Men's</option>
              <option>Home</option>
              <option>Beauty</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Category Hierarchy">
          <DataTable
            columns={["Category", "Subcategories", "SKUs", "Net Sales", "Growth", "At-Risk"]}
            rows={assortmentHierarchyRows.map((row) => [
              row.category,
              String(row.subcategories),
              String(row.skus),
              formatCurrencyMillions(row.sales),
              row.growth,
              String(row.atRisk)
            ])}
          />
        </Panel>
        <Panel title="Category Distribution">
          <BarList
            rows={assortmentHierarchyRows.map((row) => ({
              label: row.category,
              value: formatCurrencyMillions(row.sales),
              width: Math.max(20, Math.round((row.sales / 40) * 80))
            }))}
          />
        </Panel>
        <Panel title="At-Risk Summary">
          <ListRows
            rows={[
              ["Total At-Risk SKUs", "377"],
              ["Critical (48h)", "89"],
              ["High (7d)", "156"],
              ["Medium (14d)", "132"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "Women's leads with $36.4M and 124 at-risk SKUs requiring attention.",
              "Beauty shows strongest growth (+12.3%) despite smaller assortment.",
              "Partner scope filters to Acme brand SKUs only."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function ReplenishmentScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  const [filterUrgency, setFilterUrgency] = useState<string>("all");
  const filteredRows = filterUrgency === "all" ? replenishmentQueue : replenishmentQueue.filter((r) => r.urgency === filterUrgency);

  return (
    <section className="screen-view screen-view-replenishment">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Replenishment</h1>
          <p>Stock replenishment queue within partner scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Urgency</span>
            <select aria-label="Urgency" value={filterUrgency} onChange={(e) => setFilterUrgency(e.target.value)}>
              <option value="all">All Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Replenishment Queue">
          <DataTable
            columns={["SKU", "Name", "Location", "Qty", "Urgency", "ETA"]}
            rows={filteredRows.map((row) => [
              row.sku,
              row.name,
              row.location,
              String(row.qty),
              row.urgency.charAt(0).toUpperCase() + row.urgency.slice(1),
              row.eta
            ])}
          />
        </Panel>
        <Panel title="Urgency Breakdown">
          <ListRows
            rows={[
              ["Critical", String(replenishmentQueue.filter((r) => r.urgency === "critical").length)],
              ["High", String(replenishmentQueue.filter((r) => r.urgency === "high").length)],
              ["Medium", String(replenishmentQueue.filter((r) => r.urgency === "medium").length)],
              ["Low", String(replenishmentQueue.filter((r) => r.urgency === "low").length)]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Distribution Center Status">
          <ListRows
            rows={[
              ["DC-East", "3 orders pending"],
              ["DC-Central", "1 order pending"],
              ["DC-West", "1 order pending"]
            ]}
            icon="question"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "Beauty Serum Premium requires same-day replenishment (critical).",
              "DC-East has highest volume with 3 pending orders.",
              "Partner scope restricts visibility to Acme distribution centers."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function NewArrivalsScreen({
  dateRange
}: Readonly<{
  dateRange: DateRangeId;
}>) {
  return (
    <section className="screen-view screen-view-new-arrivals">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>New Arrivals</h1>
          <p>Launch cohorts and new SKU introductions within partner scope.</p>
        </div>
        <label>
          <span>Status</span>
          <select aria-label="Status">
            <option>All Statuses</option>
            <option>Live</option>
            <option>Growing</option>
            <option>Launching</option>
          </select>
        </label>
      </div>
      <div className="content-grid">
        <Panel title="Launch Cohorts">
          <DataTable
            columns={["Cohort ID", "Name", "Launch Date", "SKUs", "Net Sales", "Status"]}
            rows={newArrivalsCohorts.map((cohort) => [
              cohort.id,
              cohort.name,
              cohort.launch,
              String(cohort.skus),
              cohort.sales > 0 ? formatCurrencyMillions(cohort.sales) : "-",
              cohort.status.charAt(0).toUpperCase() + cohort.status.slice(1)
            ])}
          />
        </Panel>
        <Panel title="Active Launches">
          <ListRows
            rows={newArrivalsCohorts.filter((c) => c.status !== "launching").map((c) => [c.name, c.status])}
            icon="promotions"
          />
        </Panel>
        <Panel title="Upcoming Launches">
          <ListRows
            rows={newArrivalsCohorts.filter((c) => c.status === "launching").map((c) => [c.name, c.launch])}
            icon="question"
          />
        </Panel>
        <Panel title="Performance Summary">
          <ListRows
            rows={[
              ["Total Launched", "3"],
              ["Total SKUs", "590"],
              ["Avg Sales/Cohort", "$56.2K"],
              ["Conversion Rate", "12.3%"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              "Spring Collection A leads with $89.3K in first 60 days.",
              "Summer Preview launching May 15 with 312 SKUs.",
              "Partner scope filters to Acme brand launches only."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function RouteContent({
  screen,
  dateRange,
  reports,
  onNavigate,
  onRunReport,
  userDisplayName
}: Readonly<{
  screen: ScreenId;
  dateRange: DateRangeId;
  reports: ReportRecord[];
  onNavigate: (screen: ScreenId) => void;
  onRunReport: (name: string) => void;
  userDisplayName: string;
}>) {
  const canonicalScreen = canonicalizeRoute(screen);

  switch (canonicalScreen) {
    case "home":
      return <HomeScreen dateRange={dateRange} onNavigate={onNavigate} userDisplayName={userDisplayName} />;
    case "assistant":
      return <AssistantScreen userDisplayName={userDisplayName} onNavigate={onNavigate} />;
    case "dashboards.executive-overview":
      return <ExecutiveScreen dateRange={dateRange} />;
    case "dashboards.sales-trends":
      return <SalesTrendsScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "dashboards.category-performance":
      return <CategoryPerformanceScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "dashboards.supplier-performance":
      return <SupplierPerformanceScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "promotions.supplier-dashboard":
      return <SupplierScreen dateRange={dateRange} title="Supplier Dashboard" />;
    case "promotions.brand-performance":
      return <BrandPerformanceScreen dateRange={dateRange} />;
    case "promotions.sku-performance":
      return <SkuPerformanceScreen dateRange={dateRange} />;
    case "promotions.distribution":
      return <DistributionScreen dateRange={dateRange} />;
    case "promotions.performance":
      return <PromotionScreen dateRange={dateRange} />;
    case "promotions.calendar":
      return <PromotionCalendarScreen dateRange={dateRange} />;
    case "promotions.funding-roi":
      return <FundingRoiScreen dateRange={dateRange} />;
    case "assortment.inventory-overview":
      return <AssortmentScreen dateRange={dateRange} />;
    case "assortment.assortment":
      return <AssortmentScreen2 dateRange={dateRange} />;
    case "assortment.replenishment":
      return <ReplenishmentScreen dateRange={dateRange} />;
    case "assortment.new-arrivals":
      return <NewArrivalsScreen dateRange={dateRange} />;
    case "customers.overview":
      return <CustomerScreen dateRange={dateRange} />;
    case "customers.segments":
      return <CustomerSegmentsScreen dateRange={dateRange} />;
    case "customers.behavior":
      return <CustomerBehaviorScreen dateRange={dateRange} />;
    case "customers.loyalty":
      return <CustomerLoyaltyScreen dateRange={dateRange} />;
    case "reports.my-reports":
      return <ReportsScreen reports={reports} onRunReport={onRunReport} />;
    case "reports.shared-with-me":
      return <SharedReportsScreen reports={reports} onRunReport={onRunReport} />;
    case "reports.scheduled":
      return <ScheduledReportsScreen reports={reports} onRunReport={onRunReport} />;
    default:
      return <RouteShellScreen route={screen} userDisplayName={userDisplayName} />;
  }
}

function SignInScreen({
  authError,
  intendedRouteLabel,
  onSignIn
}: Readonly<{
  authError: string | null;
  intendedRouteLabel: string;
  onSignIn: (email: string) => void;
}>) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="app-shell app-shell-signin">
      <ScreenFrame screen="sign-in">
        <main className="signin-screen">
          <section className="signin-visual">
            <Image
              src="/generated/signin-hero-ref.png"
              alt="Department store exterior"
              width={868}
              height={1244}
              priority
              className="signin-visual-image"
            />
          </section>

          <section className="signin-panel">
            <MacyLogo />
            <div className="signin-copy">
              <h1>Intelligence Exchange</h1>
              <p>Smarter insights. Stronger partnerships.</p>
            </div>

            <label className="signin-field">
              <span>Work email</span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && onSignIn(email)}
                placeholder="Enter your work email"
                aria-invalid={authError ? "true" : undefined}
              />
            </label>

            {authError ? (
              <p role="alert" className="signin-error">
                {authError}
              </p>
            ) : null}

            <label className="signin-field">
              <span>Password</span>
              <div className="signin-password">
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && onSignIn(email)}
                  placeholder="Enter your password"
                />
                <AppIcon name="eye" className="signin-inline-icon" />
              </div>
            </label>

            <label className="signin-check">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button type="button" className="signin-primary" onClick={() => onSignIn(email)}>
              Sign In
            </button>

            <p className="signin-access">
              You will return to {intendedRouteLabel} after sign-in.
            </p>

            <div className="signin-divider">or sign in with</div>

            <button type="button" className="signin-secondary" onClick={() => onSignIn(email)}>
              <AppIcon name="lock" className="signin-inline-icon" />
              Sign in with SSO
            </button>

            <div className="signin-links">
              <div>
                Need access? <button type="button">Request access</button>
              </div>
              <button type="button">Forgot password?</button>
            </div>

            <p className="signin-legal">© 2024 Macy&apos;s, Inc. All rights reserved.</p>
          </section>
        </main>
      </ScreenFrame>
    </div>
  );
}

function AppShell({
  screen,
  userDisplayName,
  dateRange,
  reports,
  onCycleDateRange,
  onCreateReport,
  onRunReport,
  onNavigate
}: Readonly<{
  screen: ScreenId;
  userDisplayName: string;
  dateRange: DateRangeId;
  reports: ReportRecord[];
  onCycleDateRange: () => void;
  onCreateReport: () => void;
  onRunReport: (name: string) => void;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const compactNav = useIsCompactNav();
  const activeRoot = getRootNav(screen);
  const shellClass = activeRoot === "home" || activeRoot === "assistant" ? "workspace-shell-search" : "workspace-shell-analytics";

  return (
    <div className="app-shell">
      <ScreenFrame screen={screen}>
        <div className={`workspace ${shellClass}`}>
          <TopBar
            screen={screen}
            userDisplayName={userDisplayName}
            dateRange={dateRange}
            onCycleDateRange={onCycleDateRange}
            onNavigate={onNavigate}
            onCreateReport={onCreateReport}
          />
          <div className="workspace-body">
            <NavRail screen={screen} compact={compactNav} onNavigate={onNavigate} />
            <div className="workspace-main">
              <main className={`workspace-content workspace-content-${routeClassName(screen)}`}>
                <RouteContent
                  screen={screen}
                  dateRange={dateRange}
                  reports={reports}
                  onNavigate={onNavigate}
                  onRunReport={onRunReport}
                  userDisplayName={userDisplayName}
                />
              </main>
            </div>
          </div>
        </div>
      </ScreenFrame>
    </div>
  );
}

export default function HomePage() {
  const [screen, setScreen] = useState<ScreenId>("sign-in");
  const [hasSignedIn, setHasSignedIn] = useState(false);
  const [intendedRoute, setIntendedRoute] = useState<ScreenId>("home");
  const [userDisplayName, setUserDisplayName] = useState("John Smith");
  const [authError, setAuthError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeId>("mtd");
  const [reports, setReports] = useState<ReportRecord[]>(() => initialReports("John Smith"));

  useEffect(() => {
    const previousMargin = document.body.style.margin;
    const previousOverflowX = document.body.style.overflowX;
    document.body.style.margin = "0";
    document.body.style.overflowX = "hidden";

    return () => {
      document.body.style.margin = previousMargin;
      document.body.style.overflowX = previousOverflowX;
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      const nextScreen = getRouteFromLocation();
      const requestedProtectedRoute = nextScreen && nextScreen !== "sign-in" ? nextScreen : null;

      if (hasSignedIn) {
        const nextRoute = "home";
        setScreen(nextRoute);
        window.history.replaceState(null, "", `#${canonicalRouteHash(nextRoute)}`);
        return;
      }

      if (requestedProtectedRoute) {
        setIntendedRoute(requestedProtectedRoute);
      } else if (!nextScreen) {
        setIntendedRoute("home");
      }

      setScreen("sign-in");
      if (window.location.hash !== "#sign-in") {
        window.history.replaceState(null, "", `#${canonicalRouteHash("sign-in")}`);
      }
    };

    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [hasSignedIn]);

  const navigate = (next: ScreenId) => {
    setScreen(next);
    window.history.replaceState(null, "", `#${canonicalRouteHash(next)}`);
  };

  const createReport = () => {
    setReports((current) => [
      {
        id: `ad-hoc-insights-report-${current.length + 1}`,
        name: `Ad Hoc Insights Report ${current.length + 1}`,
        description: "Generated from current dashboard state",
        lastRun: "Not scheduled",
        createdBy: userDisplayName
      },
      ...current
    ]);
    navigate("reports.my-reports");
  };

  const runReport = (name: string) => {
    setReports((current) =>
      current.map((report) =>
        report.name === name ? { ...report, lastRun: "Just now" } : report
      )
    );
  };

  if (screen === "sign-in") {
    return (
      <SignInScreen
        authError={authError}
        intendedRouteLabel={routeSpecs[canonicalizeRoute(intendedRoute)].label}
        onSignIn={(email) => {
          const normalizedEmail = email.trim();
          if (!isValidWorkEmail(normalizedEmail)) {
            setAuthError("Enter a valid work email address.");
            return;
          }

          const nextDisplayName = displayNameFromEmail(normalizedEmail);
          const nextRoute = intendedRoute === "sign-in" ? "home" : intendedRoute;
          setAuthError(null);
          setHasSignedIn(true);
          setUserDisplayName(nextDisplayName);
          setReports(initialReports(nextDisplayName));
          navigate(nextRoute);
        }}
      />
    );
  }

  return (
    <AppShell
      screen={screen}
      userDisplayName={userDisplayName}
      dateRange={dateRange}
      reports={reports}
      onCycleDateRange={() => setDateRange((current) => nextDateRange(current))}
      onCreateReport={createReport}
      onRunReport={runReport}
      onNavigate={navigate}
    />
  );
}
