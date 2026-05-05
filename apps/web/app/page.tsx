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
  | "plus"
  | "pencil"
  | "pause"
  | "play"
  | "refresh"
  | "trash"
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
  module: string;
  lastRun: string;
  createdBy: string;
  exportFormats: string[];
  status: string;
  sourceReportId?: string;
};

type ScheduledReportStatus = "Active" | "Paused";

type ScheduledReportRecord = {
  id: string;
  name: string;
  frequency: string;
  nextRun: string;
  recipients: number;
  status: ScheduledReportStatus;
  lastDelivery: string;
  retryCount: number;
  retryEvidence: string[];
};

type ScheduledReportDraft = {
  name: string;
  frequency: string;
  nextRun: string;
  recipients: string;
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
const flatFileReportDetail = flatFilePersona.reports.details["brand-performance-report"];
const flatFileReportExport = flatFilePersona.reports.exports["brand-performance-report"].export;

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

function trendAxisBounds(values: number[], comparison: number[] = []) {
  const finiteValues = [...values, ...comparison].filter((value) => Number.isFinite(value));
  if (finiteValues.length === 0) {
    return { lower: 0, upper: 1 };
  }

  const min = Math.min(...finiteValues);
  const max = Math.max(...finiteValues);
  const span = Math.max(max - min, Math.abs(max) * 0.1, Math.abs(min) * 0.1, 1);
  const padding = span * 0.25;

  return {
    lower: min - padding,
    upper: max + padding
  };
}

function trendAxisLabels(values: number[], comparison: number[] = [], formatAxis: (value: number) => string) {
  const { lower, upper } = trendAxisBounds(values, comparison);
  const middle = lower + (upper - lower) / 2;

  return [formatAxis(upper), formatAxis(middle), formatAxis(lower)];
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

function formatCurrencyAmount(value: unknown) {
  if (typeof value !== "number") {
    return String(value ?? "");
  }
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
}

function formatPercent(value: unknown) {
  return typeof value === "number" ? `${value.toFixed(1)}%` : String(value ?? "");
}

function formatSignedPercent(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function formatSignedCurrencyAmount(value: number) {
  return `${value >= 0 ? "+" : ""}${formatCurrencyAmount(Math.abs(value))}`;
}

function formatSignedRatio(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}x`;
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
    module: report.module,
    lastRun: formatFixtureDateTime(report.lastRunAt),
    createdBy: report.createdBy === "John Smith" ? userDisplayName : report.createdBy,
    exportFormats: [...report.exportFormats],
    status: "Ready"
  };
}

const initialReports = (userDisplayName: string): ReportRecord[] => [
  ...flatFileReports.map((report) => fixtureReportToRecord(report, userDisplayName)),
  {
    id: "category-benchmark-report",
    name: "Category Benchmark Report",
    description: "Category performance vs benchmark",
    module: "custom",
    lastRun: "May 10, 2024, 12:10 PM",
    createdBy: userDisplayName,
    exportFormats: ["csv"],
    status: "Draft"
  }
];

function reportModuleLabel(module: string) {
  switch (module) {
    case "executive_dashboard":
      return "Executive Dashboard";
    case "partner_dashboard":
      return "Partner Dashboard";
    case "promotions":
      return "Promotions";
    case "assortment_supply":
      return "Assortment & Supply";
    case "customers":
      return "Customers";
    case "custom":
      return "Custom";
    default:
      return module.replace(/_/g, " ").replace(/\b\w/g, (match) => match.toUpperCase());
  }
}

function reportExportFormatsLabel(exportFormats: string[]) {
  return exportFormats.length > 0 ? exportFormats.map((format) => format.toUpperCase()).join(", ") : "No export entitlement";
}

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
  return {
    values,
    comparison,
    labels: rows.map((row) => formatShortDate(row.week)),
    yLabels: trendAxisLabels(values, comparison, (value) => formatMetricAxis(value, view))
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
    .slice(0, 2)
    .map((sku) => [
      sku.id,
      sku.label,
      sku.lifecycleStatus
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

type DataStudioRoute =
  | "data-studio.catalog"
  | "data-studio.metrics"
  | "data-studio.data-products"
  | "data-studio.access-requests"
  | "data-studio.workspace";

type SettingsRoute =
  | "settings.profile"
  | "settings.organization"
  | "settings.notifications"
  | "settings.preferences"
  | "settings.access-roles"
  | "settings.integrations";

type HelpRoute =
  | "help.center"
  | "help.guided-workflows"
  | "help.contact-support"
  | "help.release-notes"
  | "help.governance-faq";

type WorkspaceSource = "catalog" | "products" | "requests";

const acmeCategoryRows = categoryPerformanceRows();
const acmeTenant = canonicalRetailMockData.tenants.find((tenant) => tenant.id === "tenant-acme") ?? canonicalRetailMockData.tenants[0];
const macysTenant = canonicalRetailMockData.tenants.find((tenant) => tenant.id === "tenant-macys") ?? canonicalRetailMockData.tenants[1];
const acmePartnerUsers = canonicalRetailMockData.users.filter((user) => user.brandScope.includes(acmeBrandName));
const macysAdminUser = canonicalRetailMockData.users.find((user) => user.role === "admin") ?? canonicalRetailMockData.users[0];
const acmeAnalystUser = acmePartnerUsers.find((user) => user.name !== "John Smith") ?? acmePartnerUsers[0] ?? canonicalRetailMockData.users[0];
const johnSmithUser = canonicalRetailMockData.users.find((user) => user.name === "John Smith") ?? canonicalRetailMockData.users[0];
const catalogFreshnessLabel = formatFixtureDateTime(canonicalRetailMockData.metadata.asOf);
const governedMetricDefinitions = flatFileAssistant.answeredPromotions.metricDefinitions;
const relatedDashboardLabels = flatFileAssistant.answeredPromotions.relatedDashboards.map((dashboard) => dashboard.label);

const dataStudioCatalogRows = acmeCategoryRows.map((row) => ({
  dataset: `${acmeBrandName} ${row.category} Catalog`,
  owner: acmeAnalystUser.name,
  steward: macysAdminUser.name,
  status: row.exceptionCount > 0 ? "Review" : "Certified",
  freshness: catalogFreshnessLabel,
  access: row.exceptionCount > 0 ? "Restricted" : "Granted",
  records: `${acmeSkus.filter((sku) => sku.category === row.category).length} SKUs`
}));

const dataStudioProductRows = acmeCategoryRows.map((row) => ({
  name: `${row.category} Performance Product`,
  owner: acmeAnalystUser.name,
  cadence: row.exceptionCount > 0 ? "Daily" : "Hourly",
  consumers: Math.max(1, Math.round(row.skuCount / 3)),
  status: row.exceptionCount > 0 ? "Review" : "Published",
  scope: `${row.skuCount} SKUs`
}));

const dataStudioAccessRequestRows = [
  {
    requester: acmeAnalystUser.name,
    asset: "Acme Beauty Catalog",
    reason: "Prepare the weekly brand review and export a governed sample.",
    status: "Awaiting review",
    age: "18 min",
    reviewer: macysAdminUser.name
  },
  {
    requester: johnSmithUser.name,
    asset: "Query / Export Workspace",
    reason: "Run an ad hoc export for the May trading readout.",
    status: "Approved",
    age: "1 hr",
    reviewer: macysAdminUser.name
  },
  {
    requester: acmePartnerUsers[0]?.name ?? acmeAnalystUser.name,
    asset: "Metric Definitions",
    reason: "Validate approved formulas before promotion planning.",
    status: "Restricted",
    age: "3 hr",
    reviewer: "Governance"
  }
];

const settingsRoleRows = [
  ["Partner Analyst", "Scoped", "Scoped", "Scoped", "Scoped", "No"],
  ["Partner Admin", "Scoped", "Scoped", "Scoped", "Full", "No"],
  ["Macy's Admin", "Full", "Full", "Full", "Full", "Full"]
];

const integrationRows = [
  ["Warehouse share", "Connected", "Hourly", "Macy's Admin"],
  ["Email digest", "Connected", "Daily", johnSmithUser.name],
  ["Support queue", "Connected", "Real-time", "Governance"],
  ["Webhook export", "Paused", "Manual", acmeAnalystUser.name]
];

const notificationRows = [
  ["Catalog approvals", "Email", "Immediate"],
  ["Access request updates", "Email + in-app", "Immediate"],
  ["Release notes", "Email", "Weekly"],
  ["Governance reminders", "In-app", "Daily"],
  ["Workspace query exports", "Email", "On completion"]
];

const helpWorkflowRows = [
  ["Request access", "5 min", "Catalog -> Access Requests -> Review queue"],
  ["Publish a data product", "10 min", "Metrics -> Definitions -> Product publish"],
  ["Validate a metric", "8 min", "Metrics -> Definition -> Workspace check"],
  ["Escalate a support case", "3 min", "Help -> Contact support -> Submit"]
];

const releaseNoteRows = [
  ["2024.05.12", "Data catalog workflow launch", "Catalog, metrics, and access review screens now ship with guided mock data."],
  ["2024.05.03", "Workspace export updates", "Query history and export state now stay visible during review."],
  ["2024.04.26", "Help center overhaul", "Workflow entry points now route directly to support and governance content."]
];

const governanceFaqItems = [
  {
    question: "What is the approved brand scope?",
    answer: `${acmeBrandName} only, with category access limited to ${acmeBrandCategories.join(", ")}.`
  },
  {
    question: "Who approves access requests?",
    answer: `${macysAdminUser.name} owns approvals, with governance escalation for restricted assets.`
  },
  {
    question: "How often do catalog records refresh?",
    answer: "The demo data refreshes from the fixture time stamp shown in each screen header and summary panel."
  },
  {
    question: "Which routes handle support?",
    answer: "Use Help Center for guided entry points or Contact Support for an active case and escalation path."
  }
];

function DataStudioCatalogScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  const catalogMetrics = [
    { label: "Catalog items", value: String(dataStudioCatalogRows.length), delta: "+1", context: "Curated for Acme scope" },
    { label: "Certified", value: String(dataStudioCatalogRows.filter((row) => row.status === "Certified").length), delta: "+2", context: "Governed and ready" },
    { label: "In review", value: String(dataStudioCatalogRows.filter((row) => row.status === "Review").length), delta: "-1", tone: "neutral" as const, context: "Needs steward check" },
    { label: "Open requests", value: String(dataStudioAccessRequestRows.filter((row) => row.status === "Awaiting review").length), delta: "+1", context: "Awaiting approval" }
  ];

  return (
    <section className="screen-view screen-view-data-studio screen-view-data-studio-catalog">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Data Catalog</h1>
          <p>Discover governed datasets, owners, and freshness before you request access or publish a downstream product.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.workspace")}>
          Open workspace
        </button>
      </div>

      <MetricRow metrics={catalogMetrics} />

      <div className="content-grid">
        <Panel title="Catalog inventory">
          <DataTable
            columns={["Dataset", "Owner", "Steward", "Status", "Freshness", "Access", "Records"]}
            rows={dataStudioCatalogRows.map((row) => [
              row.dataset,
              row.owner,
              row.steward,
              row.status,
              row.freshness,
              row.access,
              row.records
            ])}
          />
        </Panel>

        <Panel title="Publishing queue">
          <ListRows
            rows={dataStudioCatalogRows.slice(0, 3).map((row) => [row.dataset, row.status === "Certified" ? "Ready to publish" : "Steward review needed"])}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.access-requests")}>
            Review access requests
          </button>
        </Panel>

        <Panel title="Coverage and freshness">
          <CompactFacts
            items={[
              ["Source brands", acmeBrandName],
              ["Categories in scope", String(acmeBrandCategories.length)],
              ["Catalog freshness", catalogFreshnessLabel],
              ["Product steward", acmeAnalystUser.name],
              ["Governance owner", macysAdminUser.name],
              ["Active requests", String(dataStudioAccessRequestRows.length)]
            ]}
          />
        </Panel>

        <Panel title="Governance notes">
          <BulletList
            items={[
              "Catalog entries stay limited to the Acme brand scope.",
              "Restricted categories stay visible, but access remains pending until steward approval.",
              "The workspace is the next step for approved exports and ad hoc query work."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function DataStudioMetricsScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  const metrics = [
    { label: "Metric definitions", value: String(governedMetricDefinitions.length), delta: "+5", context: "Approved and discoverable" },
    { label: "Related dashboards", value: String(relatedDashboardLabels.length), delta: "+2", context: "Downstream consumers" },
    { label: "Freshness checks", value: "Daily", delta: "Stable", tone: "neutral" as const, context: "Verified against fixture time" },
    { label: "Pending edits", value: "0", delta: "0", tone: "neutral" as const, context: "No draft changes in flight" }
  ];

  return (
    <section className="screen-view screen-view-data-studio screen-view-data-studio-metrics">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Metric Definitions</h1>
          <p>Review approved formulas, traceability, and downstream dashboard usage before a metric reaches production.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.catalog")}>
          Back to catalog
        </button>
      </div>

      <MetricRow metrics={metrics} />

      <div className="content-grid">
        <Panel title="Approved definitions">
          <DataTable
            columns={["Metric", "Description", "Format", "State"]}
            rows={governedMetricDefinitions.map((metric) => [
              metric.label,
              metric.description,
              metric.format.toUpperCase(),
              "Approved"
            ])}
          />
        </Panel>

        <Panel title="Change control">
          <BulletList
            items={[
              "Formula changes require governance review before they move into the catalog.",
              "Metric traceability links back to the approved data source and downstream dashboards.",
              "Any pending edits should remain visible until the steward closes the review."
            ]}
          />
        </Panel>

        <Panel title="Operational usage">
          <CompactFacts
            items={[
              ["Governed definitions", String(governedMetricDefinitions.length)],
              ["Dashboards using them", String(relatedDashboardLabels.length)],
              ["Traceability status", "Complete"],
              ["Next review", "Weekly"],
              ["Primary workflow", "Approve -> publish -> monitor"],
              ["Owner", macysAdminUser.name]
            ]}
          />
        </Panel>

        <Panel title="Related dashboards">
          <ListRows rows={relatedDashboardLabels.map((label, index) => [label, index === 0 ? "Primary consumer" : "Secondary consumer"])} />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.workspace")}>
            Validate in workspace
          </button>
        </Panel>
      </div>
    </section>
  );
}

function DataStudioDataProductsScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [selectedProduct, setSelectedProduct] = useState(dataStudioProductRows[0]?.name ?? "");
  const selectedRow = dataStudioProductRows.find((row) => row.name === selectedProduct) ?? dataStudioProductRows[0];
  const productMetrics = [
    { label: "Published products", value: String(dataStudioProductRows.length), delta: "+3", context: "One per category" },
    { label: "Consumers", value: String(dataStudioProductRows.reduce((sum, row) => sum + row.consumers, 0)), delta: "+4", context: "Downstream teams" },
    { label: "Review state", value: "Stable", delta: "0", tone: "neutral" as const, context: "No broken contracts" },
    { label: "SLA breaches", value: "0", delta: "0", tone: "neutral" as const, context: "Within target" }
  ];

  return (
    <section className="screen-view screen-view-data-studio screen-view-data-studio-data-products">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Data Products</h1>
          <p>Package datasets into consumable products with a clear owner, refresh cadence, and downstream contract.</p>
        </div>
        <label>
          <span>Product</span>
          <select aria-label="Selected product" value={selectedProduct} onChange={(event) => setSelectedProduct(event.target.value)}>
            {dataStudioProductRows.map((row) => (
              <option key={row.name} value={row.name}>
                {row.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <MetricRow metrics={productMetrics} />

      <div className="content-grid">
        <Panel title="Product registry">
          <DataTable
            columns={["Product", "Owner", "Cadence", "Consumers", "Status", "Scope"]}
            rows={dataStudioProductRows.map((row) => [
              row.name,
              row.owner,
              row.cadence,
              String(row.consumers),
              row.status,
              row.scope
            ])}
          />
        </Panel>

        <Panel title="Selected product">
          <CompactFacts
            items={[
              ["Product", selectedRow?.name ?? ""],
              ["Owner", selectedRow?.owner ?? ""],
              ["Cadence", selectedRow?.cadence ?? ""],
              ["Consumers", String(selectedRow?.consumers ?? 0)],
              ["Status", selectedRow?.status ?? ""],
              ["Scope", selectedRow?.scope ?? ""]
            ]}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.access-requests")}>
            Review pending access
          </button>
        </Panel>

        <Panel title="Publishing checklist">
          <BulletList
            items={[
              "Confirm the source catalog and owner are correct.",
              "Verify the product remains inside the Acme category scope.",
              "Publish only after freshness, retention, and access rules are clear."
            ]}
          />
        </Panel>

        <Panel title="Downstream consumers">
          <ListRows
            rows={dataStudioProductRows.slice(0, 3).map((row) => [row.name, `${row.consumers} active consumers`])}
          />
        </Panel>
      </div>
    </section>
  );
}

function DataStudioAccessRequestsScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [selectedRequest, setSelectedRequest] = useState(dataStudioAccessRequestRows[0]?.requester ?? "");
  const selectedRow = dataStudioAccessRequestRows.find((row) => row.requester === selectedRequest) ?? dataStudioAccessRequestRows[0];
  const requestMetrics = [
    { label: "Open requests", value: String(dataStudioAccessRequestRows.filter((row) => row.status !== "Approved").length), delta: "+2", context: "Awaiting review" },
    { label: "Approved", value: String(dataStudioAccessRequestRows.filter((row) => row.status === "Approved").length), delta: "+1", context: "Ready to use" },
    { label: "Restricted", value: String(dataStudioAccessRequestRows.filter((row) => row.status === "Restricted").length), delta: "1", tone: "neutral" as const, context: "Governance queue" },
    { label: "Median age", value: "1 hr", delta: "-12 min", context: "Since submission" }
  ];

  return (
    <section className="screen-view screen-view-data-studio screen-view-data-studio-access-requests">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Access Requests</h1>
          <p>Track pending access requests, the assigned reviewer, and the approval path before anything leaves the governed workspace.</p>
        </div>
        <label>
          <span>Request</span>
          <select aria-label="Selected request" value={selectedRequest} onChange={(event) => setSelectedRequest(event.target.value)}>
            {dataStudioAccessRequestRows.map((row) => (
              <option key={row.requester} value={row.requester}>
                {row.requester}
              </option>
            ))}
          </select>
        </label>
      </div>

      <MetricRow metrics={requestMetrics} />

      <div className="content-grid">
        <Panel title="Request queue">
          <DataTable
            columns={["Requester", "Asset", "Reason", "Status", "Age"]}
            rows={dataStudioAccessRequestRows.map((row) => [row.requester, row.asset, row.reason, row.status, row.age])}
          />
        </Panel>

        <Panel title="Selected request">
          <CompactFacts
            items={[
              ["Requester", selectedRow?.requester ?? ""],
              ["Asset", selectedRow?.asset ?? ""],
              ["Reviewer", selectedRow?.reviewer ?? ""],
              ["Status", selectedRow?.status ?? ""],
              ["Age", selectedRow?.age ?? ""],
              ["Recommended action", selectedRow?.status === "Approved" ? "No action" : "Review now"]
            ]}
          />
          <div className="workflow-button-row">
            <button type="button" className="top-bar-chip">
              Approve
            </button>
            <button type="button" className="top-bar-chip">
              Deny
            </button>
          </div>
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.metrics")}>
            Validate metric governance
          </button>
        </Panel>

        <Panel title="Approval guidance">
          <BulletList
            items={[
              "Approve only if the requester stays inside Acme brand scope and category scope.",
              "Restricted assets must stay in the governance queue until steward review is complete.",
              "Use the workspace to verify output before elevating access for export or publishing."
            ]}
          />
        </Panel>

        <Panel title="Role checks">
          <DataTable
            columns={["Role", "Scope", "Decision", "Reviewer"]}
            rows={[
              [acmeAnalystUser.name, "Acme scoped", "Limited", macysAdminUser.name],
              [johnSmithUser.name, "Brand owner", "Approved", macysAdminUser.name],
              [macysAdminUser.name, "Admin", "Full", "Self-managed"]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function DataStudioWorkspaceScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [source, setSource] = useState<WorkspaceSource>("catalog");
  const queryTemplates: Record<WorkspaceSource, string> = {
    catalog: `select dataset, owner, status, freshness
from data_catalog
where brand = '${acmeBrandName}'
order by status desc, dataset;`,
    products: `select product, cadence, consumers
from data_products
where scope like '%SKUs%'
order by consumers desc;`,
    requests: `select requester, asset, status
from access_requests
where status <> 'Approved'
order by age desc;`
  };
  const queryResults = {
    catalog: dataStudioCatalogRows.slice(0, 3).map((row) => [row.dataset, row.owner, row.status, row.freshness]),
    products: dataStudioProductRows.slice(0, 3).map((row) => [row.name, row.cadence, String(row.consumers), row.status]),
    requests: dataStudioAccessRequestRows.map((row) => [row.requester, row.asset, row.status, row.age])
  };
  const workspaceMetrics = [
    { label: "Queries run", value: "18", delta: "+4", context: "Today" },
    { label: "Saved snippets", value: "6", delta: "+1", context: "Reusable query templates" },
    { label: "Exported rows", value: "1.2K", delta: "+320", context: "This session" },
    { label: "Last refresh", value: "2 min", delta: "Live", tone: "neutral" as const, context: "Connected to fixture data" }
  ];

  return (
    <section className="screen-view screen-view-data-studio screen-view-data-studio-workspace">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Query / Export Workspace</h1>
          <p>Compose a governed query, preview the result set, and keep the export path visible while you work.</p>
        </div>
        <label>
          <span>Source</span>
          <select aria-label="Workspace source" value={source} onChange={(event) => setSource(event.target.value as typeof source)}>
            <option value="catalog">Catalog</option>
            <option value="products">Products</option>
            <option value="requests">Access requests</option>
          </select>
        </label>
      </div>

      <MetricRow metrics={workspaceMetrics} />

      <div className="content-grid">
        <Panel title="Query editor" className="panel-span-2">
          <div className="workflow-form-grid workflow-form-grid-editor">
            <label className="workflow-field workflow-field-span-2">
              <span>SQL</span>
              <textarea
                className="workflow-textarea"
                value={queryTemplates[source]}
                readOnly
                rows={6}
                aria-label="SQL query"
              />
            </label>

            <div className="workflow-button-row workflow-button-row-tight">
              <button type="button" className="top-bar-chip top-bar-chip-icon">
                <AppIcon name="play" className="ui-icon ui-icon-inline" />
                Run query
              </button>
              <button type="button" className="top-bar-chip top-bar-chip-icon">
                <AppIcon name="copy" className="ui-icon ui-icon-inline" />
                Save snippet
              </button>
              <button type="button" className="top-bar-chip top-bar-chip-icon">
                <AppIcon name="download" className="ui-icon ui-icon-inline" />
                Export CSV
              </button>
            </div>
          </div>
        </Panel>

        <Panel title="Result preview">
          <DataTable
            columns={["Row", "Field 1", "Field 2", "Field 3", "Field 4"]}
            rows={queryResults[source].map((row, index) => [String(index + 1), ...row])}
          />
        </Panel>

        <Panel title="Saved queries">
          <ListRows
            rows={[
              ["Catalog freshness", "3 columns, used for governance review"],
              ["Product publish check", "Validates cadence and consumer count"],
              ["Request queue export", "Pulls pending requests for approvals"]
            ]}
          />
          <button type="button" className="panel-footer-link" onClick={() => onNavigate("data-studio.catalog")}>
            Open catalog
          </button>
        </Panel>

        <Panel title="Execution trace">
          <BulletList
            items={[
              "Query templates stay scoped to the Acme partner data set.",
              "The export path stays visible until the result set is reviewed.",
              "Use the access request queue when the query needs broader permission."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function DataStudioScreen({
  route,
  onNavigate
}: Readonly<{
  route: DataStudioRoute;
  onNavigate: (screen: ScreenId) => void;
}>) {
  switch (route) {
    case "data-studio.catalog":
      return <DataStudioCatalogScreen onNavigate={onNavigate} />;
    case "data-studio.metrics":
      return <DataStudioMetricsScreen onNavigate={onNavigate} />;
    case "data-studio.data-products":
      return <DataStudioDataProductsScreen onNavigate={onNavigate} />;
    case "data-studio.access-requests":
      return <DataStudioAccessRequestsScreen onNavigate={onNavigate} />;
    case "data-studio.workspace":
      return <DataStudioWorkspaceScreen onNavigate={onNavigate} />;
  }

  return null;
}

function SettingsProfileScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-profile">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Profile</h1>
          <p>Keep the active user identity, contact details, and scope aligned with the current partner account.</p>
        </div>
        <button type="button" className="panel-footer-link">
          Sync from SSO
        </button>
      </div>

      <div className="content-grid">
        <Panel title="Identity">
          <form className="workflow-form-grid">
            <label className="workflow-field">
              <span>Display name</span>
              <input className="workflow-input" defaultValue={johnSmithUser.name} />
            </label>
            <label className="workflow-field">
              <span>Email</span>
              <input className="workflow-input" defaultValue={johnSmithUser.email} />
            </label>
            <label className="workflow-field">
              <span>Role</span>
              <select className="workflow-select" defaultValue={johnSmithUser.role}>
                <option value="partner">Partner</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="workflow-field">
              <span>Primary brand scope</span>
              <input className="workflow-input" defaultValue={johnSmithUser.brandScope.join(", ")} />
            </label>
          </form>
        </Panel>

        <Panel title="Access scope">
          <CompactFacts
            items={[
              ["Tenant", acmeTenant.name],
              ["Brand scope", johnSmithUser.brandScope.join(", ")],
              ["Category scope", johnSmithUser.categoryScope.join(", ")],
              ["Last synced", catalogFreshnessLabel],
              ["Status", "Active"],
              ["Support contact", macysAdminUser.name]
            ]}
          />
        </Panel>

        <Panel title="Recent activity">
          <BulletList
            items={[
              "Profile synced from the Acme partner identity record.",
              "Workspace exports remain tied to the current user scope.",
              "Approval comments and support requests should use the active display name."
            ]}
          />
        </Panel>

        <Panel title="Quick actions">
          <ListRows
            rows={[
              ["Change password", "Managed by SSO"],
              ["Request elevated access", "Sent to governance"],
              ["Open help center", "Workflow entry point"]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsOrganizationScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-organization">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Organization</h1>
          <p>Review tenant details, brand scope, and the approval path that governs the Acme partner account.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Tenant details">
          <CompactFacts
            items={[
              ["Tenant", acmeTenant.name],
              ["Type", acmeTenant.type],
              ["Partner tier", acmeTenant.partnerTier],
              ["Brands in scope", String(acmeBrandCategories.length)],
              ["Owner", macysAdminUser.name],
              ["Last audit", catalogFreshnessLabel]
            ]}
          />
        </Panel>

        <Panel title="Brand scope">
          <DataTable
            columns={["Brand", "Categories", "Tenant"]}
            rows={canonicalRetailMockData.brands
              .filter((brand) => brand.tenantId === acmeTenant.id)
              .map((brand) => [brand.name, brand.categories.join(", "), acmeTenant.name])}
          />
        </Panel>

        <Panel title="Approval chain">
          <BulletList
            items={[
              `${acmeAnalystUser.name} prepares the request.`,
              `${macysAdminUser.name} reviews and approves access.`,
              "Governance steps in when the request crosses brand or category scope."
            ]}
          />
        </Panel>

        <Panel title="Organization notes">
          <ListRows
            rows={[
              ["Source of truth", "Canonical fixture data"],
              ["Scope refresh", "On sign-in and route change"],
              ["Audit trail", "Visible in support and access workflows"]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsNotificationsScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-notifications">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Notifications</h1>
          <p>Choose which workflow events should notify the user and how those updates should arrive.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Delivery channels">
          <div className="workflow-form-grid">
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>Email for approvals</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>In-app for access updates</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>Email for release notes</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" />
              <span>SMS for urgent support</span>
            </label>
          </div>
        </Panel>

        <Panel title="Event matrix">
          <DataTable columns={["Event", "Channel", "Cadence"]} rows={notificationRows} />
        </Panel>

        <Panel title="Delivery cadence">
          <CompactFacts
            items={[
              ["Default frequency", "Immediate"],
              ["Quiet hours", "10 PM - 7 AM"],
              ["Digest window", "Weekly"],
              ["Fallback channel", "In-app"],
              ["Owner", acmeAnalystUser.name],
              ["Support contact", macysAdminUser.name]
            ]}
          />
        </Panel>

        <Panel title="Alerts">
          <BulletList
            items={[
              "Approvals and access updates stay high priority.",
              "Release notes are batched into a weekly digest.",
              "Governance reminders should stay visible in the in-app feed."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsPreferencesScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-preferences">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Preferences</h1>
          <p>Set the default working style for the demo so the UI remembers the right habits while you move between routes.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Workspace defaults">
          <form className="workflow-form-grid">
            <label className="workflow-field">
              <span>Default date range</span>
              <select className="workflow-select" defaultValue="mtd">
                <option value="mtd">Month to date</option>
                <option value="qtd">Quarter to date</option>
                <option value="last12">Last 12 weeks</option>
              </select>
            </label>
            <label className="workflow-field">
              <span>Display density</span>
              <select className="workflow-select" defaultValue="compact">
                <option value="compact">Compact</option>
                <option value="comfortable">Comfortable</option>
              </select>
            </label>
            <label className="workflow-field">
              <span>Theme</span>
              <select className="workflow-select" defaultValue="light">
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label className="workflow-field">
              <span>Export format</span>
              <select className="workflow-select" defaultValue="csv">
                <option value="csv">CSV</option>
                <option value="xlsx">XLSX</option>
                <option value="json">JSON</option>
              </select>
            </label>
          </form>
        </Panel>

        <Panel title="Privacy and controls">
          <div className="workflow-form-grid">
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>Mask sensitive fields in previews</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>Require confirmation before exports</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" />
              <span>Show beta workflows</span>
            </label>
            <label className="workflow-check-row">
              <input type="checkbox" defaultChecked />
              <span>Keep route state on refresh</span>
            </label>
          </div>
        </Panel>

        <Panel title="Defaults summary">
          <CompactFacts
            items={[
              ["Date range", "Month to date"],
              ["Density", "Compact"],
              ["Theme", "Light"],
              ["Export", "CSV"],
              ["Masking", "Enabled"],
              ["Refresh", "Persisted"]
            ]}
          />
        </Panel>

        <Panel title="Preferences notes">
          <BulletList
            items={[
              "Compact density keeps the workflow views legible in the 505 by 311 demo frame.",
              "Masked previews help keep the workspace safe when you test exports.",
              "Refresh persistence makes route switching feel stable during the demo."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsAccessRolesScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-access-roles">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Access & Roles</h1>
          <p>Compare the permission model across partner and admin roles so approval paths remain explicit.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Permission matrix">
          <DataTable columns={["Role", "Catalog", "Metrics", "Products", "Requests", "Support"]} rows={settingsRoleRows} />
        </Panel>

        <Panel title="Role summaries">
          <ListRows
            rows={[
              ["Partner Analyst", "Views and requests inside scoped brand access"],
              ["Partner Admin", "Publishes products and reviews queue items"],
              ["Macy's Admin", "Full governance and approval control"]
            ]}
          />
        </Panel>

        <Panel title="Escalation path">
          <BulletList
            items={[
              "Start with the partner analyst for scoped access issues.",
              "Escalate to Macy's Admin when a request exceeds partner scope.",
              "Use governance when a change affects catalog, metrics, or export policy."
            ]}
          />
        </Panel>

        <Panel title="Review notes">
          <CompactFacts
            items={[
              ["Approver", macysAdminUser.name],
              ["Partner contact", acmeAnalystUser.name],
              ["Governed areas", "Catalog, metrics, products, requests"],
              ["Support channel", "Help center"],
              ["Audit trail", "Visible"],
              ["Last change", catalogFreshnessLabel]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsIntegrationsScreen() {
  return (
    <section className="screen-view screen-view-settings screen-view-settings-integrations">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Integrations</h1>
          <p>Keep every connected system visible so export, support, and warehouse sync remain explainable.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="Connected systems">
          <DataTable columns={["Integration", "Status", "Cadence", "Owner"]} rows={integrationRows} />
        </Panel>

        <Panel title="Sync state">
          <CompactFacts
            items={[
              ["Warehouse share", "Connected"],
              ["Email digest", "Connected"],
              ["Support queue", "Connected"],
              ["Webhook export", "Paused"],
              ["Last sync", "2 min ago"],
              ["Next review", "Weekly"]
            ]}
          />
        </Panel>

        <Panel title="Integration actions">
          <ListRows
            rows={[
              ["Warehouse share", "Ready for downstream reporting"],
              ["Email digest", "Delivered to the active user"],
              ["Support queue", "Routed into governance"],
              ["Webhook export", "Needs re-enable confirmation"]
            ]}
          />
        </Panel>

        <Panel title="Notes">
          <BulletList
            items={[
              "Integrations are demo-ready, not live connected systems.",
              "Paused exports should stay obvious until the user re-enables them.",
              "The support queue stays connected to route-specific help content."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SettingsScreen({
  route
}: Readonly<{
  route: SettingsRoute;
}>) {
  switch (route) {
    case "settings.profile":
      return <SettingsProfileScreen />;
    case "settings.organization":
      return <SettingsOrganizationScreen />;
    case "settings.notifications":
      return <SettingsNotificationsScreen />;
    case "settings.preferences":
      return <SettingsPreferencesScreen />;
    case "settings.access-roles":
      return <SettingsAccessRolesScreen />;
    case "settings.integrations":
      return <SettingsIntegrationsScreen />;
  }

  return null;
}

function HelpCenterScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  return (
    <section className="screen-view screen-view-help screen-view-help-center">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Help Center</h1>
          <p>Find the fastest path to the right workflow, support lane, or governance reference for the current task.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("help.contact-support")}>
          Contact support
        </button>
      </div>

      <div className="content-grid">
        <Panel title="Search help" className="panel-span-2">
          <label className="workflow-field workflow-field-span-2">
            <span>Search topics</span>
            <input className="workflow-input" defaultValue="How do I request access?" />
          </label>
        </Panel>

        <Panel title="Popular workflows">
          <ListRows
            rows={[
              ["Data Catalog", "Find governed datasets and owners"],
              ["Access Requests", "Review and approve pending requests"],
              ["Workspace", "Run queries and export approved results"],
              ["Governance FAQ", "Read policy answers and guardrails"]
            ]}
          />
        </Panel>

        <Panel title="Quick routes">
          <div className="workflow-button-row workflow-button-row-wrap">
            <button type="button" className="top-bar-chip" onClick={() => onNavigate("data-studio.catalog")}>
              Data Catalog
            </button>
            <button type="button" className="top-bar-chip" onClick={() => onNavigate("settings.notifications")}>
              Notifications
            </button>
            <button type="button" className="top-bar-chip" onClick={() => onNavigate("help.guided-workflows")}>
              Guided Workflows
            </button>
            <button type="button" className="top-bar-chip" onClick={() => onNavigate("help.governance-faq")}>
              Governance FAQ
            </button>
          </div>
        </Panel>

        <Panel title="Support snapshot">
          <CompactFacts
            items={[
              ["Current tenant", acmeTenant.name],
              ["Primary contact", macysAdminUser.name],
              ["Open requests", String(dataStudioAccessRequestRows.length)],
              ["Release notes", String(releaseNoteRows.length)],
              ["Workflow guides", String(helpWorkflowRows.length)],
              ["FAQ items", String(governanceFaqItems.length)]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function HelpGuidedWorkflowsScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  return (
    <section className="screen-view screen-view-help screen-view-help-guided-workflows">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Guided Workflows</h1>
          <p>Step through the core support and governance tasks in the same sequence the demo routes expect.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("help.center")}>
          Back to help center
        </button>
      </div>

      <div className="content-grid">
        <Panel title="Workflow index">
          <DataTable columns={["Workflow", "Time", "Path"]} rows={helpWorkflowRows} />
        </Panel>

        <Panel title="Request access">
          <BulletList
            items={[
              "Open the data catalog and choose the dataset you need.",
              "Submit the request with a clear business reason.",
              "Wait for the approval queue to resolve before exporting data."
            ]}
          />
        </Panel>

        <Panel title="Publish a data product">
          <BulletList
            items={[
              "Validate the source catalog and product owner.",
              "Confirm cadence, consumers, and freshness are correct.",
              "Publish only after governance marks the product ready."
            ]}
          />
        </Panel>

        <Panel title="Validate a metric">
          <BulletList
            items={[
              "Open Metric Definitions and review the approved formula.",
              "Check the related dashboard and workspace result set.",
              "Escalate to governance if the metric has a formula change."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function HelpContactSupportScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  return (
    <section className="screen-view screen-view-help screen-view-help-contact-support">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Contact Support</h1>
          <p>Capture the request with enough context for governance, partner support, or product help to pick it up quickly.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("help.release-notes")}>
          View release notes
        </button>
      </div>

      <div className="content-grid">
        <Panel title="Open a case">
          <form className="workflow-form-grid">
            <label className="workflow-field">
              <span>Category</span>
              <select className="workflow-select" defaultValue="governance">
                <option value="governance">Governance</option>
                <option value="workspace">Workspace</option>
                <option value="access">Access</option>
                <option value="release">Release issue</option>
              </select>
            </label>
            <label className="workflow-field">
              <span>Severity</span>
              <select className="workflow-select" defaultValue="medium">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="workflow-field workflow-field-span-2">
              <span>Summary</span>
              <input className="workflow-input" defaultValue="Need help approving a data catalog request" />
            </label>
            <label className="workflow-field workflow-field-span-2">
              <span>Details</span>
              <textarea className="workflow-textarea" defaultValue="Include the asset name, requester, and any access or export concern." rows={5} />
            </label>
          </form>
        </Panel>

        <Panel title="Open cases">
          <DataTable
            columns={["Case", "Status", "Owner", "Age"]}
            rows={[
              ["CASE-1042", "Open", macysAdminUser.name, "2 hr"],
              ["CASE-1041", "Waiting on reply", acmeAnalystUser.name, "5 hr"],
              ["CASE-1038", "Resolved", "Governance", "1 day"]
            ]}
          />
        </Panel>

        <Panel title="Escalation path">
          <CompactFacts
            items={[
              ["Primary route", "Help center"],
              ["Escalation owner", macysAdminUser.name],
              ["Partner contact", acmeAnalystUser.name],
              ["Support queue", "Connected"],
              ["Workflow guides", String(helpWorkflowRows.length)],
              ["Policy entries", String(governanceFaqItems.length)]
            ]}
          />
        </Panel>

        <Panel title="Support notes">
          <BulletList
            items={[
              "Include the route, asset, and reason when you submit the case.",
              "Governance handles access and policy questions.",
              "The help center should be the first stop for task-specific guidance."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function HelpReleaseNotesScreen({
  onNavigate
}: Readonly<{
  onNavigate: (screen: ScreenId) => void;
}>) {
  return (
    <section className="screen-view screen-view-help screen-view-help-release-notes">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Release Notes</h1>
          <p>Track what changed in the workflow surface so demo users can see the current state without hunting for context.</p>
        </div>
        <button type="button" className="panel-footer-link" onClick={() => onNavigate("help.governance-faq")}>
          Governance FAQ
        </button>
      </div>

      <div className="content-grid">
        <Panel title="Release timeline" className="panel-span-2">
          <DataTable columns={["Version", "Theme", "Highlights"]} rows={releaseNoteRows} />
        </Panel>

        <Panel title="Current release">
          <CompactFacts
            items={[
              ["Version", releaseNoteRows[0][0]],
              ["Primary theme", releaseNoteRows[0][1]],
              ["Route coverage", "Data studio, settings, help"],
              ["Update cadence", "Weekly"],
              ["Owner", macysAdminUser.name],
              ["As of", catalogFreshnessLabel]
            ]}
          />
        </Panel>

        <Panel title="Recent changes">
          <BulletList
            items={[
              "Catalog and access routes now land on workflow content instead of shell placeholders.",
              "Settings screens now carry demo-ready controls and summaries.",
              "Help routes now point to task-oriented support content."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function HelpGovernanceFaqScreen() {
  return (
    <section className="screen-view screen-view-help screen-view-help-governance-faq">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Data Governance FAQ</h1>
          <p>Keep the policy answers visible so partner users can stay within scope while they work through the workflow.</p>
        </div>
      </div>

      <div className="content-grid">
        <Panel title="FAQ" className="panel-span-2">
          <div className="workflow-faq-list">
            {governanceFaqItems.map((item) => (
              <details key={item.question} className="workflow-faq-item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </Panel>

        <Panel title="Policy summary">
          <BulletList
            items={[
              "Keep the Acme brand scope in view during every data studio workflow.",
              "Use approvals and reviewer names for every change that crosses a governed boundary.",
              "Open support when the request needs help, not when the data contract changes."
            ]}
          />
        </Panel>

        <Panel title="Useful routes">
          <ListRows
            rows={[
              ["Data Catalog", "Discover approved datasets"],
              ["Access Requests", "Review pending requests"],
              ["Contact Support", "Start a governed case"],
              ["Release Notes", "Check the latest workflow changes"]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function HelpScreen({
  route,
  onNavigate
}: Readonly<{
  route: HelpRoute;
  onNavigate: (screen: ScreenId) => void;
}>) {
  switch (route) {
    case "help.center":
      return <HelpCenterScreen onNavigate={onNavigate} />;
    case "help.guided-workflows":
      return <HelpGuidedWorkflowsScreen onNavigate={onNavigate} />;
    case "help.contact-support":
      return <HelpContactSupportScreen onNavigate={onNavigate} />;
    case "help.release-notes":
      return <HelpReleaseNotesScreen onNavigate={onNavigate} />;
    case "help.governance-faq":
      return <HelpGovernanceFaqScreen />;
  }

  return null;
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

        <Panel
          title="Anomalies and Next Actions"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("dashboards.category-performance")}>
              Open category performance
            </button>
          }
        >
          <BulletList
            items={[
              flatFileDashboards.executive.alerts[0]?.title ?? "No active anomalies in the selected scope.",
              flatFileDashboards.executive.insights[0]?.body ?? "Current trend remains within the governed view.",
              "Use the category drilldown to inspect the selected trend driver."
            ]}
          />
        </Panel>

        <Panel
          title="Scope and Freshness"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("reports.my-reports")}>
              Open reports
            </button>
          }
        >
          <CompactFacts
            items={[
              ["Brand scope", acmeBrandName],
              ["Category scope", selectedCategory],
              ["Date range", currentDateRange(dateRange).label],
              ["Freshness", `${formatFixtureDateTime(flatFileDashboards.executive.freshness.asOf)} ET`],
              ["Subcategories", String(new Set(selectedCategorySkus.map((sku) => sku.subcategory)).size)],
              ["Visible SKUs", String(selectedCategorySkus.length)],
              ["At-risk items", String(selectedCategoryInventory.filter((item) => item.oosRatePct >= 9 || item.storesAtRisk >= 150).length)]
            ]}
          />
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
            rows={categoryRows.slice(0, 4).map((row) => [
              row.category,
              acmeBrandName,
              formatCurrencyMillions(row.netSalesM),
              `${row.growthPct >= 0 ? "+" : ""}${row.growthPct.toFixed(1)}%`,
              `${row.grossMarginPct.toFixed(1)}%`,
              String(row.skuCount)
            ])}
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
            rows={selectedSubcategories.slice(0, 2).map((row) => [
              row.subcategory,
              String(row.items),
              String(row.coreItems),
              `$${row.avgMsrp.toFixed(0)}`
            ])}
          />
          <DataTable columns={["SKU", "Label", "Lifecycle"]} rows={selectedSkuRows} />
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
          <CompactFacts
            items={[
              ["Selected supplier", selectedSupplier],
              ["Visible categories", String(summary.categoryCount)],
              ["Visible SKUs", String(summary.skuCount)],
              ["Exceptions", String(summary.exceptionCount)]
            ]}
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
      <Image
        src="/generated/macys-wordmark-ref-c.png"
        alt="Macy's"
        width={360}
        height={120}
        sizes="(max-width: 1100px) 94px, 166px"
        className="macys-logo-image"
        priority
        unoptimized
      />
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
    case "plus":
      shape = <path {...common} d="M10 4.75v10.5M4.75 10h10.5" />;
      break;
    case "pencil":
      shape = (
        <>
          <path {...common} d="m5.5 13.5 1.25-3.5 6.5-6.5 2 2-6.5 6.5Z" />
          <path {...common} d="m11.25 5.75 2 2" />
        </>
      );
      break;
    case "pause":
      shape = (
        <>
          <rect {...common} x="6" y="4.75" width="2.5" height="10.5" rx=".75" />
          <rect {...common} x="11.5" y="4.75" width="2.5" height="10.5" rx=".75" />
        </>
      );
      break;
    case "play":
      shape = <path {...common} d="m7 5.5 7 4.5-7 4.5Z" />;
      break;
    case "refresh":
      shape = (
        <>
          <path {...common} d="M14.5 6.25v3.25h-3.25" />
          <path {...common} d="M5.5 13.75a5.5 5.5 0 0 1 9.5-5.5" />
          <path {...common} d="M5.5 13.75v-3.25h3.25" />
        </>
      );
      break;
    case "trash":
      shape = (
        <>
          <path {...common} d="M6 6.5h8l-.65 8.25A1.25 1.25 0 0 1 12.1 16H7.9a1.25 1.25 0 0 1-1.25-1.25L6 6.5Z" />
          <path {...common} d="M8.25 4.75h3.5A1.25 1.25 0 0 1 13 6v.5H7v-.5a1.25 1.25 0 0 1 1.25-1.25Z" />
          <path {...common} d="M4.75 6.5h10.5" />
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
  footer,
  children,
  className
}: Readonly<{
  title?: string;
  action?: string;
  footer?: ReactNode;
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
      <div className="panel-body">{children}</div>
      {footer ? <div className="panel-footer">{footer}</div> : null}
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

function CompactFacts({
  items
}: Readonly<{
  items: Array<[string, string]>;
}>) {
  return (
    <div className="compact-facts">
      {items.map(([label, value]) => (
        <div key={`${label}-${value}`} className="compact-fact">
          <span>{label}</span>
          <strong>{value}</strong>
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
  const domain = trendAxisBounds(primary, secondary ?? []);
  const range = Math.max(domain.upper - domain.lower, 1);
  const scaleValue = (value: number) => 8 + ((value - domain.lower) / range) * 76;
  const formatPointValue = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1));
  const coordinatePoints = (values: number[]) => {
    const denominator = Math.max(values.length - 1, 1);
    return values
      .map((value, index) => ({
        x: values.length === 1 ? 50 : (index / denominator) * 100,
        y: 100 - scaleValue(value)
      }))
      .filter((point) => Number.isFinite(point.y));
  };
  const toPath = (values: number[]) =>
    coordinatePoints(values).map((point) => `${point.x},${point.y}`).join(" ");
  const points = coordinatePoints;

  const chartDescription = [
    chartTitle || "Line chart",
    primaryLabel ? `${primaryLabel}: ${formatPointValue(primary[primary.length - 1] ?? 0)}` : null,
    secondaryLabel ? `${secondaryLabel}: ${formatPointValue(secondary?.[secondary.length - 1] ?? 0)}` : null,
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
                aria-label={`${xLabels?.[i] || `Point ${i + 1}`}: ${formatPointValue(primary[i] ?? 0)}`}
              />
            ))}
          </svg>
          {hoveredIndex !== null && (
            <div className="chart-tooltip" aria-hidden="true">
              <strong>{xLabels?.[hoveredIndex] || `Point ${hoveredIndex + 1}`}</strong>
              <span>{formatPointValue(primary[hoveredIndex] ?? 0)}</span>
              {secondary && secondary[hoveredIndex] !== undefined && (
                <span className="chart-tooltip-secondary">{formatPointValue(secondary[hoveredIndex] ?? 0)}</span>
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
  const values = chartValues("executive");
  const comparison = comparisonValues("executive");
  const axisLabels = trendAxisLabels(values, comparison, (value) => formatCurrencyMillions(value));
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
          {axisLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="exec-chart-plot">
          <LineChart
            primary={values}
            secondary={comparison}
            yLabels={axisLabels}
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
  rows,
  labelHeader = "Category"
}: Readonly<{
  rows: Array<{ label: string; sales: string; lift: string; roi: string; width: number }>;
  labelHeader?: string;
}>) {
  return (
    <div className="promotion-category-table">
      <div className="promotion-category-head">
        <span>{labelHeader}</span>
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
        <Panel
          title="Quick Insights"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("dashboards.executive-overview")}>
              View all insights
            </button>
          }
        >
          <IconTextList
            items={[
              ...flatFileHome.quickInsights.map((insight) => ({ icon: "dashboard" as const, text: insight.body })),
              ...flatFileHome.alerts.map((alert) => ({ icon: "promotions" as const, text: alert.title }))
            ]}
          />
        </Panel>

        <Panel
          title="Recommended Actions"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.performance")}>
              View all actions
            </button>
          }
        >
          <IconTextList
            items={flatFileHome.recommendedActions.map((text, index) => ({
              icon: (["reports", "assortment", "customers"] as const)[index % 3],
              text
            }))}
          />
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
  const [selectedBrand, setSelectedBrand] = useState(acmeBrandName);
  const values = chartValues("partner");
  const comparison = comparisonValues("partner");
  const summary = supplierScopeSummary();
  const categoryRows = [...supplierCategoryRows()].sort((left, right) => right.netSalesM - left.netSalesM);
  const topCategories = categoryRows.slice(0, 4);
  const topCategory = topCategories[0];
  const latestIndex = Math.max(values.length - 1, 0);
  const currentValue = values[latestIndex] ?? 0;
  const comparisonValue = comparison[latestIndex] ?? 0;
  const deltaPct = comparisonValue > 0 ? ((currentValue - comparisonValue) / comparisonValue) * 100 : 0;
  const topSkuTable = flatFileDashboards.partner.tables.find((table) => table.title === "Top SKUs") ?? flatFileDashboards.partner.tables[1];
  const topSkuTableData = asTable(topSkuTable);
  const topSkuRows = tableRows(topSkuTable);
  const topSkuLeader = topSkuTableData.rows[0] as Record<string, unknown> | undefined;
  const brandOptions = acmeBrand ? [acmeBrand] : [];
  return (
    <section className="screen-view screen-view-supplier">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>{title}</h1>
          <p>Entitled Acme partner dashboard with governed KPI, trend, category, and SKU evidence for the selected date range.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Brand</span>
            <select
              aria-label="Brand"
              value={selectedBrand}
              disabled={brandOptions.length <= 1}
              onChange={(event) => {
                const nextBrand = event.target.value;
                if (brandOptions.some((brand) => brand.name === nextBrand)) {
                  setSelectedBrand(nextBrand);
                }
              }}
            >
              {brandOptions.map((brand) => (
                <option key={brand.name} value={brand.name}>
                  {brand.name} · {brand.categories.length} categories
                </option>
              ))}
            </select>
          </label>
          <p className="muted-copy">Entitled scope is locked to Acme. No cross-brand switching is available for partner users.</p>
        </div>
      </div>
      <MetricRow metrics={metricsForScenario(supplierMetrics, dateRange)} />
      <CompactFacts
        items={[
          ["Brand scope", selectedBrand],
          ["Category coverage", `${summary.categoryCount} categories / ${summary.skuCount} SKUs`],
          ["Top category", topCategory ? `${topCategory.category} (${formatCurrencyMillions(topCategory.netSalesM)})` : "n/a"],
          ["Inventory exceptions", String(summary.exceptionCount)]
        ]}
      />
      <div className="content-grid">
        <Panel title="Brand Sales Trend">
          <p className="muted-copy">
            The chart shows Acme sales against the prior period, with Beauty leading category mix and digital share widening inside the entitled brand scope.
          </p>
          <LineChart
            primary={values}
            secondary={comparison}
            primaryLabel="Net Sales"
            secondaryLabel="Prior Year"
            yLabels={trendAxisLabels(values, comparison, (value) => formatCurrencyMillions(value))}
            xLabels={chartLabels("partner")}
          />
          <ListRows
            rows={[
              ["Current period", formatCurrencyMillions(currentValue)],
              ["Prior period", formatCurrencyMillions(comparisonValue)],
              ["Trend delta", formatSignedPercent(deltaPct)]
            ]}
          />
        </Panel>
        <Panel title="Category Summary">
          <p className="muted-copy">
            Category rows stay within the Acme scope and roll up the full entitled assortment, led by the strongest category by sales.
          </p>
          <DataTable
            columns={["Category", "Net Sales", "Growth", "Margin", "SKUs", "Exceptions"]}
            rows={topCategories.map((row) => [
              row.category,
              formatCurrencyMillions(row.netSalesM),
              row.growth,
              `${row.grossMarginPct.toFixed(1)}%`,
              String(row.skuCount),
              String(row.exceptionCount)
            ])}
          />
        </Panel>
        <Panel title="Top SKU Evidence">
          <p className="muted-copy">
            Top SKU evidence comes from the governed partner table and keeps the SKU-level claim anchored to the entitled Acme assortment.
          </p>
          <CompactFacts
            items={[
              ["Leader", String(topSkuLeader?.sku ?? "n/a")],
              ["Brand", String(topSkuLeader?.brand ?? selectedBrand)],
              ["Net sales", typeof topSkuLeader?.netSales === "number" ? formatCurrencyMillions(topSkuLeader.netSales) : "n/a"],
              ["vs prior", typeof topSkuLeader?.vsPrior === "number" ? formatSignedPercent(topSkuLeader.vsPrior) : "n/a"]
            ]}
          />
          <DataTable
            columns={topSkuTable.columns.map((column) => column.label)}
            rows={topSkuRows}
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
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const labels = chartLabels("promotions");
  const values = [5.1, 5.7, 6.2, 6.8, 7.4, 8.0, 8.7];
  const comparison = [4.6, 5.0, 5.5, 5.9, 6.4, 7.0, 7.8];
  const promotionRows = flatFileDashboards.promotions.topPromotions.rows;
  const promotionMetricDefinitions = flatFileDashboards.promotions.metricDefinitions;
  const incrementalSalesDefinition = promotionMetricDefinitions.find((metric) => metric.id === "incremental-sales");
  const liftDefinition = promotionMetricDefinitions.find((metric) => metric.id === "lift");
  const roiDefinition = promotionMetricDefinitions.find((metric) => metric.id === "roi");
  const latestIndex = Math.max(values.length - 1, 0);
  const currentValue = values[latestIndex] ?? 0;
  const comparisonValue = comparison[latestIndex] ?? 0;
  const deltaPct = comparisonValue > 0 ? ((currentValue - comparisonValue) / comparisonValue) * 100 : 0;
  const topPromotion = promotionRows[0];
  const activeAlertCount = flatFileDashboards.promotions.alerts.length;
  return (
    <section className="screen-view screen-view-promotion">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Promotion Performance</h1>
          <p>Approved incremental-sales reporting for the selected period, with top-promotion ranking, lift and ROI context, and active alert evidence.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Measurement</span>
            <select aria-label="Measurement" value="incremental-sales" disabled>
              <option value="incremental-sales">Incremental sales</option>
            </select>
          </label>
          <p className="muted-copy">The governed promotion methodology is fixed for partner users and stays aligned to the approved metric definition.</p>
        </div>
      </div>
      <MetricRow metrics={metricsForScenario(promotionMetrics, dateRange)} />
      <CompactFacts
        items={[
          ["Primary KPI", incrementalSalesDefinition?.label ?? "Incremental Sales"],
          ["Methodology", incrementalSalesDefinition?.description ?? "Approved incremental sales measurement"],
          ["Lift definition", liftDefinition?.description ?? "Percentage lift versus approved baseline."],
          ["ROI definition", roiDefinition?.description ?? "Return on investment using approved promotional cost formulas."],
          ["Active alerts", String(activeAlertCount)]
        ]}
      />
      <div className="content-grid">
        <Panel title="Incremental Sales Trend">
          <p className="muted-copy">
            Incremental sales trend stays anchored to the approved promotion methodology and compares the current period against the prior period baseline.
          </p>
          <LineChart
            primary={values}
            secondary={comparison}
            primaryLabel="Incremental Sales"
            secondaryLabel="Prior Period"
            yLabels={trendAxisLabels(values, comparison, (value) => formatCurrencyMillions(value))}
            xLabels={labels}
          />
          <ListRows
            rows={[
              ["Current period", formatCurrencyMillions(currentValue)],
              ["Prior period", formatCurrencyMillions(comparisonValue)],
              ["Trend delta", formatSignedPercent(deltaPct)]
            ]}
          />
        </Panel>
        <Panel
          title="Top Promotions"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.funding-roi")}>
              Open funding & ROI
            </button>
          }
        >
          <p className="muted-copy">Ranking stays within the entitled brand scope and surfaces the promotions contributing the strongest incremental sales, lift, and ROI.</p>
          <DataTable
            columns={["Promotion", "Brand", "Incremental Sales", "Lift", "ROI"]}
            rows={promotionRows.map((row) => [
              String(row.promotion),
              String(row.brand),
              formatCurrencyMillions(row.incrementalSales),
              formatSignedPercent(row.lift),
              formatRatio(row.roi)
            ])}
          />
        </Panel>
        <Panel title="Lift and ROI Benchmarks">
          <p className="muted-copy">
            Lift shows demand response versus baseline, while ROI translates that response into promotion efficiency for the visible ranked set.
          </p>
          <PromotionCategoryTable
            labelHeader="Promotion"
            rows={promotionRows.map((row) => ({
              label: String(row.promotion),
              sales: formatCurrencyMillions(row.incrementalSales),
              lift: formatSignedPercent(row.lift),
              roi: formatRatio(row.roi),
              width: Math.max(20, Math.round(Number(row.lift ?? 0) * 4))
            }))}
          />
        </Panel>
        <Panel
          title="Alerts and Actions"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.calendar")}>
              Open promotion calendar
            </button>
          }
        >
          <AlertList items={flatFileDashboards.promotions.alerts.map((alert) => `${alert.title}: ${alert.body}`)} />
          <BulletList items={flatFileDashboards.promotions.insights.map((insight) => insight.body)} />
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

const brandContributionRows = [
  { brand: "Acme Brands", region: "Northeast", channel: "Digital", contribution: "34% sales / 42% lift" },
  { brand: "Prime Goods", region: "West Coast", channel: "Stores", contribution: "28% sales / 31% lift" },
  { brand: "Global Co", region: "Southeast", channel: "Marketplace", contribution: "22% sales / 19% lift" }
];

const brandBenchmarkRows = [
  { brand: "Acme Brands", categoryBenchmarkLift: 12.8, liftGap: 1.5, roiGap: 0.4 },
  { brand: "Prime Goods", categoryBenchmarkLift: 15.2, liftGap: 3.5, roiGap: 0.7 },
  { brand: "Metro Corp", categoryBenchmarkLift: 10.4, liftGap: 0.8, roiGap: 0.2 }
];

const skuPerformanceRows = [
  { sku: "SKU-001", name: "Acme Pro Widget", category: "Electronics", sales: 245000, units: 1230, lift: 18.2, roi: 3.8 },
  { sku: "SKU-002", name: "Acme Ultra Item", category: "Home", sales: 189000, units: 945, lift: 14.5, roi: 3.1 },
  { sku: "SKU-003", name: "Acme Basic Good", category: "Apparel", sales: 156000, units: 2340, lift: 8.9, roi: 2.2 },
  { sku: "SKU-004", name: "Acme Premium Set", category: "Beauty", sales: 142000, units: 710, lift: 22.1, roi: 4.5 },
  { sku: "SKU-005", name: "Acme Value Pack", category: "Food", sales: 128000, units: 3200, lift: 12.3, roi: 2.9 }
];

const distributionRows = [
  { region: "Northeast", channel: "Omnichannel", stores: 142, coverage: 94, acv: 89, sales: 18.3, growth: "+5.2%", opportunity: 0.9 },
  { region: "Southeast", channel: "Store-led", stores: 98, coverage: 87, acv: 81, sales: 12.7, growth: "+7.1%", opportunity: 1.6 },
  { region: "Midwest", channel: "Store-led", stores: 76, coverage: 78, acv: 71, sales: 9.4, growth: "+3.8%", opportunity: 2.4 },
  { region: "Southwest", channel: "Digital-led", stores: 64, coverage: 82, acv: 76, sales: 7.2, growth: "+9.4%", opportunity: 1.9 },
  { region: "West Coast", channel: "Omnichannel", stores: 58, coverage: 91, acv: 86, sales: 14.8, growth: "+6.3%", opportunity: 1.1 }
];

const distributionChannelRows = [
  { channel: "Omnichannel", coverage: 92, acv: 88, sales: 33.1 },
  { channel: "Store-led", coverage: 85, acv: 79, sales: 22.1 },
  { channel: "Digital-led", coverage: 82, acv: 76, sales: 7.2 }
];

type PromotionEventStatus = "completed" | "active" | "scheduled";

type PromotionEvent = {
  id: string;
  name: string;
  start: string;
  end: string;
  status: PromotionEventStatus;
  roi: number | null;
};

const promotionEvents: PromotionEvent[] = [
  { id: "1", name: "Memorial Day Sale", start: "May 27, 2024", end: "May 29, 2024", status: "completed", roi: 3.2 },
  { id: "2", name: "Summer Kickoff", start: "Jun 1, 2024", end: "Jun 15, 2024", status: "active", roi: 2.8 },
  { id: "3", name: "Independence Day", start: "Jul 4, 2024", end: "Jul 6, 2024", status: "scheduled", roi: null },
  { id: "4", name: "Back to School", start: "Aug 15, 2024", end: "Sep 5, 2024", status: "scheduled", roi: null },
  { id: "5", name: "Labor Day", start: "Sep 2, 2024", end: "Sep 4, 2024", status: "scheduled", roi: null }
];

const promotionMonthLookup: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11
};

function parsePromotionDate(value: string) {
  const [monthLabel, dayLabel, yearLabel] = value.replace(",", "").split(" ");
  const month = promotionMonthLookup[monthLabel.slice(0, 3)];
  const day = Number(dayLabel);
  const year = Number(yearLabel);

  if (!Number.isFinite(month) || !Number.isFinite(day) || !Number.isFinite(year)) {
    return Number.NaN;
  }

  return Date.UTC(year, month, day);
}

function promotionWindow(event: PromotionEvent) {
  return `${event.start} - ${event.end}`;
}

function promotionStatusLabel(status: PromotionEventStatus) {
  if (status === "completed") return "Past";
  if (status === "active") return "Active";
  return "Upcoming";
}

function promotionConflictNames(event: PromotionEvent, events: PromotionEvent[]) {
  const start = parsePromotionDate(event.start);
  const end = parsePromotionDate(event.end);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return [];
  }

  return events
    .filter((candidate) => candidate.id !== event.id)
    .filter((candidate) => {
      const candidateStart = parsePromotionDate(candidate.start);
      const candidateEnd = parsePromotionDate(candidate.end);

      return Number.isFinite(candidateStart) && Number.isFinite(candidateEnd) && start <= candidateEnd && candidateStart <= end;
    })
    .map((candidate) => candidate.name);
}

const fundingData = {
  totalBudget: 2500000,
  campaigns: [
    {
      campaign: "Memorial Day",
      plannedSpend: 300000,
      actualSpend: 320000,
      plannedRoi: 2.9,
      actualRoi: 3.1,
      attributedLift: 420000
    },
    {
      campaign: "Summer Kickoff",
      plannedSpend: 280000,
      actualSpend: 280000,
      plannedRoi: 2.8,
      actualRoi: 2.8,
      attributedLift: 340000
    },
    {
      campaign: "Spring Season",
      plannedSpend: 430000,
      actualSpend: 450000,
      plannedRoi: 2.7,
      actualRoi: 2.9,
      attributedLift: 620000
    },
    {
      campaign: "Q1 Marketing",
      plannedSpend: 500000,
      actualSpend: 520000,
      plannedRoi: 3.0,
      actualRoi: 3.2,
      attributedLift: 780000
    },
    {
      campaign: "Holiday Prep",
      plannedSpend: 305000,
      actualSpend: 305000,
      plannedRoi: 2.9,
      actualRoi: 3.0,
      attributedLift: 410000
    }
  ],
  exceptions: [
    {
      campaign: "Memorial Day",
      issue: "Paid search ran ahead of plan",
      impact: 20000,
      owner: "Media Ops",
      status: "Open"
    },
    {
      campaign: "Spring Season",
      issue: "Creative refresh shifted spend forward",
      impact: 15000,
      owner: "Brand Ops",
      status: "Monitoring"
    },
    {
      campaign: "Q1 Marketing",
      issue: "Invoice timing moved budget into April",
      impact: 25000,
      owner: "Finance",
      status: "In review"
    }
  ]
};

function BrandPerformanceScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const topBrand = brandPerformanceRows.reduce((best, row) => (row.roi > best.roi ? row : best), brandPerformanceRows[0]);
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
      <CompactFacts
        items={[
          ["Top ROI brand", `${topBrand.brand} (${formatRatio(topBrand.roi)})`],
          ["Category benchmark", `${brandBenchmarkRows[0]?.categoryBenchmarkLift.toFixed(1)}% lift baseline`],
          ["Best region", brandContributionRows[0]?.region ?? "n/a"],
          ["Strongest channel", brandContributionRows[0]?.channel ?? "n/a"]
        ]}
      />
      <div className="content-grid">
        <Panel
          title="Brand Rankings by ROI"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.sku-performance")}>
              Open SKU performance
            </button>
          }
        >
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
        <Panel title="Region and Channel Contribution">
          <p className="muted-copy">Each row highlights the leading regional and channel contribution behind brand-level promotion performance.</p>
          <DataTable
            columns={["Brand", "Lead Region", "Lead Channel", "Contribution"]}
            rows={brandContributionRows.map((row) => [row.brand, row.region, row.channel, row.contribution])}
          />
        </Panel>
        <Panel title="Category Benchmarks">
          <p className="muted-copy">Benchmark rows compare brand lift and ROI against the category baseline used for promotion readouts.</p>
          <DataTable
            columns={["Brand", "Category Avg Lift", "Lift Gap", "ROI Gap"]}
            rows={brandBenchmarkRows.map((row) => [
              row.brand,
              formatPercent(row.categoryBenchmarkLift),
              formatSignedPercent(row.liftGap),
              formatRatio(row.roiGap)
            ])}
          />
        </Panel>
        <Panel
          title="Insights and Drilldowns"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.performance")}>
              Open promotion performance
            </button>
          }
        >
          <BulletList
            items={[
              "Acme Brands leads with 14.3% lift and 3.2x ROI, outperforming category average.",
              "Prime Goods shows strongest growth at +12.3% with premium margins.",
              "Partner scope restricts Global Co visibility to brand-level metrics only.",
              "Use the SKU drilldown to inspect which item mix is driving each brand's ROI spread."
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function SkuPerformanceScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const [sortBy, setSortBy] = useState<"sales" | "lift" | "roi">("sales");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const filteredRows = skuPerformanceRows.filter((row) => selectedCategory === "All Categories" || row.category === selectedCategory);
  const sortedRows = [...filteredRows].sort((a, b) => {
    if (sortBy === "sales") return b.sales - a.sales;
    if (sortBy === "lift") return b.lift - a.lift;
    return b.roi - a.roi;
  });
  const selectedSku = sortedRows[0];
  const categoryOptions = ["All Categories", ...new Set(skuPerformanceRows.map((row) => row.category))];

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
            <select aria-label="Category" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              {categoryOptions.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <CompactFacts
        items={[
          ["Entitled scope", "Acme promotion portfolio only"],
          ["Selected category", selectedCategory],
          ["Visible SKUs", String(sortedRows.length)],
          ["Current leader", selectedSku ? `${selectedSku.sku} (${formatRatio(selectedSku.roi)})` : "n/a"]
        ]}
      />
      <div className="content-grid">
        <Panel
          title="Top SKUs by Performance"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.brand-performance")}>
              Open brand performance
            </button>
          }
        >
          <DataTable
            columns={["SKU", "Name", "Category", "Net Sales", "Units", "Lift", "ROI"]}
            rows={sortedRows.map((row) => [
              row.sku,
              row.name,
              row.category,
              formatCurrencyAmount(row.sales),
              String(row.units),
              formatPercent(row.lift),
              formatRatio(row.roi)
            ])}
          />
        </Panel>
        <Panel title="Selected SKU Detail">
          <p className="muted-copy">The detail panel follows the current category filter and sort order so the lead SKU evidence stays aligned to the visible ranking.</p>
          <CompactFacts
            items={
              selectedSku
                ? [
                    ["SKU", selectedSku.sku],
                    ["Name", selectedSku.name],
                    ["Net sales", formatCurrencyAmount(selectedSku.sales)],
                    ["Lift", formatSignedPercent(selectedSku.lift)],
                    ["ROI", formatRatio(selectedSku.roi)],
                    ["Units", String(selectedSku.units)]
                  ]
                : [["SKU", "n/a"]]
            }
          />
        </Panel>
        <Panel title="Category Breakdown">
          <ListRows
            rows={categoryOptions
              .filter((category) => category !== "All Categories")
              .map((category) => {
                const categorySales = skuPerformanceRows
                  .filter((row) => row.category === category)
                  .reduce((sum, row) => sum + row.sales, 0);
                return [category, formatCurrencyAmount(categorySales)];
              })}
            icon="promotions"
          />
        </Panel>
        <Panel
          title="Insights and Scope"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.supplier-dashboard")}>
              Open supplier dashboard
            </button>
          }
        >
          <BulletList
            items={[
              selectedSku ? `${selectedSku.sku} (${selectedSku.name}) leads the current ranked view.` : "No SKU is visible for the selected scope.",
              "Beauty category shows the strongest lift rate despite lower absolute volume.",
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
  const avgAcv = Math.round(distributionRows.reduce((sum, r) => sum + r.acv, 0) / distributionRows.length);
  const totalSales = distributionRows.reduce((sum, r) => sum + r.sales, 0);
  const lowestCoverageRow = distributionRows.reduce((lowest, row) => (row.coverage < lowest.coverage ? row : lowest), distributionRows[0]);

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
      <CompactFacts
        items={[
          ["Avg coverage", `${avgCoverage}%`],
          ["Avg ACV", `${avgAcv}%`],
          ["Lowest coverage", `${lowestCoverageRow.region} (${lowestCoverageRow.coverage}%)`],
          ["Opportunity gap", formatCurrencyMillions(lowestCoverageRow.opportunity)]
        ]}
      />
      <div className="content-grid">
        <Panel title="Coverage by Region">
          <DataTable
            columns={["Region", "Channel", "Stores", "Coverage %", "ACV %", "Net Sales", "Growth"]}
            rows={distributionRows.map((row) => [
              row.region,
              row.channel,
              String(row.stores),
              `${row.coverage}%`,
              `${row.acv}%`,
              formatCurrencyMillions(row.sales),
              row.growth
            ])}
          />
        </Panel>
        <Panel title="Channel Comparison">
          <ListRows
            rows={distributionChannelRows.map((row) => [
              row.channel,
              `${row.coverage}% coverage / ${row.acv}% ACV / ${formatCurrencyMillions(row.sales)}`
            ])}
            icon="promotions"
          />
        </Panel>
        <Panel title="Low Coverage State">
          <ListRows
            rows={distributionRows
              .filter((row) => row.coverage <= 82)
              .map((row) => [
                row.region,
                `${row.coverage}% coverage / ${row.acv}% ACV / ${formatCurrencyMillions(row.opportunity)} gap`
              ])}
            icon="filter"
          />
        </Panel>
        <Panel title="Insights" action="View all insights">
          <BulletList
            items={[
              `Northeast leads with ${distributionRows[0].coverage}% coverage, ${distributionRows[0].acv}% ACV, and $18.3M in sales.`,
              `Midwest is the lowest-coverage market at ${lowestCoverageRow.coverage}% coverage and ${lowestCoverageRow.acv}% ACV.`,
              "Store-led regions trail the omnichannel mix on ACV, so the gap review stays actionable.",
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
  const [viewMode, setViewMode] = useState("Calendar");
  const [statusFocus, setStatusFocus] = useState<"All" | "Past" | "Active" | "Upcoming">("All");
  const completedPromotions = promotionEvents.filter((event) => event.status === "completed");
  const activePromotions = promotionEvents.filter((event) => event.status === "active");
  const upcomingPromotions = promotionEvents.filter((event) => event.status === "scheduled");
  const conflictPromotions = promotionEvents.filter((event) => promotionConflictNames(event, promotionEvents).length > 0);
  let focusPromotions = promotionEvents;
  if (statusFocus === "Past") {
    focusPromotions = completedPromotions;
  } else if (statusFocus === "Active") {
    focusPromotions = activePromotions;
  } else if (statusFocus === "Upcoming") {
    focusPromotions = upcomingPromotions;
  }
  const [selectedPromotionId, setSelectedPromotionId] = useState(
    conflictPromotions[0]?.id ?? activePromotions[0]?.id ?? promotionEvents[0]?.id
  );
  const selectedPromotionIdInScope = focusPromotions.some((event) => event.id === selectedPromotionId)
    ? selectedPromotionId
    : focusPromotions[0]?.id ?? promotionEvents[0]?.id;
  const selectedPromotion = promotionEvents.find((event) => event.id === selectedPromotionIdInScope) ?? promotionEvents[0];
  const selectedPromotionConflicts = selectedPromotion ? promotionConflictNames(selectedPromotion, promotionEvents) : [];
  const selectedPromotionStatus = selectedPromotion ? promotionStatusLabel(selectedPromotion.status) : "Past";
  const selectedPromotionOptions = focusPromotions.length > 0 ? focusPromotions : promotionEvents;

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
            <select aria-label="View" value={viewMode} onChange={(event) => setViewMode(event.target.value)}>
              <option>Calendar</option>
              <option>List</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select aria-label="Status" value={statusFocus} onChange={(event) => setStatusFocus(event.target.value as "All" | "Past" | "Active" | "Upcoming")}>
              <option>All</option>
              <option>Past</option>
              <option>Active</option>
              <option>Upcoming</option>
            </select>
          </label>
          <label>
            <span>Promotion</span>
            <select aria-label="Promotion" value={selectedPromotionIdInScope} onChange={(event) => setSelectedPromotionId(event.target.value)}>
              {selectedPromotionOptions.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <CompactFacts
        items={[
          ["Past promotions", String(completedPromotions.length)],
          ["Active promotions", String(activePromotions.length)],
          ["Upcoming promotions", String(upcomingPromotions.length)],
          ["Events with conflict", String(conflictPromotions.length)]
        ]}
      />
      <div className="content-grid">
        <Panel title="Past Promotions">
          <DataTable
            columns={["Promotion", "Window", "ROI"]}
            rows={completedPromotions.map((event) => [event.name, promotionWindow(event), formatRatio(event.roi)])}
          />
        </Panel>
        <Panel title="Active Promotions">
          <DataTable
            columns={["Promotion", "Window", "ROI"]}
            rows={activePromotions.map((event) => [event.name, promotionWindow(event), formatRatio(event.roi)])}
          />
        </Panel>
        <Panel title="Upcoming Promotions and Conflicts">
          <DataTable
            columns={["Promotion", "Window", "Conflict"]}
            rows={upcomingPromotions.map((event) => [
              event.name,
              promotionWindow(event),
              promotionConflictNames(event, promotionEvents).length > 0
                ? `Overlaps ${promotionConflictNames(event, promotionEvents).join(", ")}`
                : "No overlap"
            ])}
          />
        </Panel>
        <Panel title={`Selected Promotion Detail${viewMode === "List" ? " (List View)" : ""}`}>
          <p className="muted-copy">
            {statusFocus === "All"
              ? "Showing the selected promotion across the full calendar scope."
              : `Showing the selected promotion from the ${statusFocus.toLowerCase()} focus set.`}
          </p>
          <ListRows
            rows={[
              ["Promotion", selectedPromotion?.name ?? "n/a"],
              ["Status", selectedPromotionStatus],
              ["Window", selectedPromotion ? promotionWindow(selectedPromotion) : "n/a"],
              ["ROI", selectedPromotion?.roi != null ? formatRatio(selectedPromotion.roi) : "Pending"],
              ["Conflict state", selectedPromotionConflicts.length > 0 ? `Overlaps ${selectedPromotionConflicts.join(", ")}` : "No overlap detected"],
              ["View mode", viewMode]
            ]}
          />
        </Panel>
      </div>
    </section>
  );
}

function FundingRoiScreen({
  dateRange,
  onNavigate
}: Readonly<{
  dateRange: DateRangeId;
  onNavigate: (screen: ScreenId) => void;
}>) {
  const plannedSpend = fundingData.campaigns.reduce((sum, campaign) => sum + campaign.plannedSpend, 0);
  const actualSpend = fundingData.campaigns.reduce((sum, campaign) => sum + campaign.actualSpend, 0);
  const spendVariance = actualSpend - plannedSpend;
  const spendVariancePct = plannedSpend > 0 ? (spendVariance / plannedSpend) * 100 : 0;
  const plannedRoi = average(fundingData.campaigns.map((campaign) => campaign.plannedRoi));
  const actualRoi = average(fundingData.campaigns.map((campaign) => campaign.actualRoi));
  const roiVariance = actualRoi - plannedRoi;
  const budgetRemaining = fundingData.totalBudget - actualSpend;
  const exceptionImpact = fundingData.exceptions.reduce((sum, exception) => sum + exception.impact, 0);
  const attributedLift = fundingData.campaigns.reduce((sum, campaign) => sum + campaign.attributedLift, 0);

  return (
    <section className="screen-view screen-view-funding-roi">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Funding &amp; ROI</h1>
          <p>Planned and actual spend, ROI variance, and exception drilldown within partner scope.</p>
        </div>
        <label>
          <span>Campaign</span>
          <select aria-label="Campaign">
            <option>All Campaigns</option>
            {fundingData.campaigns.map((campaign) => (
              <option key={campaign.campaign}>{campaign.campaign}</option>
            ))}
          </select>
        </label>
      </div>
      <MetricRow
        metrics={[
          {
            label: "Planned spend",
            value: formatCurrencyAmount(plannedSpend),
            context: "Approved plan"
          },
          {
            label: "Actual spend",
            value: formatCurrencyAmount(actualSpend),
            delta: formatSignedCurrencyAmount(spendVariance),
            tone: spendVariance <= 0 ? "positive" : "negative",
            context: "vs plan"
          },
          {
            label: "Budget variance",
            value: formatSignedCurrencyAmount(spendVariance),
            tone: spendVariance <= 0 ? "positive" : "negative",
            context: `${formatSignedPercent(spendVariancePct)} vs plan`
          },
          {
            label: "ROI variance",
            value: formatSignedRatio(roiVariance),
            tone: roiVariance >= 0 ? "positive" : "negative",
            context: `${formatRatio(actualRoi)} actual / ${formatRatio(plannedRoi)} plan`
          },
          {
            label: "Open exceptions",
            value: String(fundingData.exceptions.length),
            context: `${formatCurrencyAmount(exceptionImpact)} impact`
          }
        ]}
      />
      <div className="content-grid">
        <Panel title="Planned vs Actual">
          <DataTable
            columns={["Campaign", "Planned", "Actual", "Variance", "Variance %"]}
            rows={fundingData.campaigns.map((campaign) => {
              const variance = campaign.actualSpend - campaign.plannedSpend;
              const variancePct = campaign.plannedSpend > 0 ? (variance / campaign.plannedSpend) * 100 : 0;

              return [
                campaign.campaign,
                formatCurrencyAmount(campaign.plannedSpend),
                formatCurrencyAmount(campaign.actualSpend),
                formatSignedCurrencyAmount(variance),
                formatSignedPercent(variancePct)
              ];
            })}
          />
        </Panel>
        <Panel title="ROI Variance">
          <DataTable
            columns={["Campaign", "Planned ROI", "Actual ROI", "Variance", "Attributed Lift"]}
            rows={fundingData.campaigns.map((campaign) => [
              campaign.campaign,
              formatRatio(campaign.plannedRoi),
              formatRatio(campaign.actualRoi),
              formatSignedRatio(campaign.actualRoi - campaign.plannedRoi),
              formatCurrencyAmount(campaign.attributedLift)
            ])}
          />
        </Panel>
        <Panel
          className="funding-exception-panel"
          title="Exception Drilldown"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => onNavigate("promotions.calendar")}>
              Open promotion calendar
            </button>
          }
        >
          <DataTable
            columns={["Campaign", "Exception", "Impact", "Owner", "Status"]}
            rows={fundingData.exceptions.map((exception) => [
              exception.campaign,
              exception.issue,
              formatCurrencyAmount(exception.impact),
              exception.owner,
              exception.status
            ])}
          />
        </Panel>
        <Panel className="funding-financial-panel" title="Financial Evidence">
          <CompactFacts
            items={[
              ["Total budget", formatCurrencyAmount(fundingData.totalBudget)],
              ["Planned spend", formatCurrencyAmount(plannedSpend)],
              ["Actual spend", formatCurrencyAmount(actualSpend)],
              ["Budget remaining", formatCurrencyAmount(budgetRemaining)]
            ]}
          />
          <div className="funding-financial-summary">
            <div>
              <span>Attributed lift</span>
              <strong>{formatCurrencyAmount(attributedLift)}</strong>
            </div>
            <div>
              <span>Average ROI</span>
              <strong>{formatRatio(actualRoi)}</strong>
            </div>
          </div>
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
  const values = chartValues("assortmentSupply");
  const comparison = comparisonValues("assortmentSupply");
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
            primary={values}
            secondary={comparison}
            primaryLabel="On Hand Value"
            secondaryLabel="In Stock %"
            yLabels={trendAxisLabels(values, comparison, (value) => formatPercent(value))}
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
  const values = [2.8, 2.9, 3.0, 3.1, 3.2];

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
            primary={values}
            primaryLabel="Purchase Frequency"
            yLabels={trendAxisLabels(values, [], (value) => `${value.toFixed(1)}x`)}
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
  const values = chartValues("customers");

  return (
    <section className="screen-view screen-view-customer">
      <div className="view-title analytics-view-title">
        <h1>Customer Overview</h1>
      </div>
      <MetricRow metrics={metricsForScenario(customerMetrics, dateRange)} />
      <div className="content-grid">
        <Panel title="Customers Over Time">
          <LineChart
            primary={values}
            color="#2f5fb0"
            yLabels={trendAxisLabels(values, [], (value) => `${value.toFixed(1)}M`)}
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
  { id: "RPT-104", name: "Inventory Forecast", owner: "Emily Davis", shared: "Apr 1, 2024", access: "Restricted" }
];

const initialScheduledReports: ScheduledReportRecord[] = [
  {
    id: "SCH-001",
    name: "Weekly Sales Digest",
    frequency: "Weekly",
    nextRun: "May 6, 2024",
    recipients: 3,
    status: "Active",
    lastDelivery: "May 1, 2024",
    retryCount: 0,
    retryEvidence: ["No retry recorded for the latest run."]
  },
  {
    id: "SCH-002",
    name: "Monthly KPI Summary",
    frequency: "Monthly",
    nextRun: "Jun 1, 2024",
    recipients: 5,
    status: "Active",
    lastDelivery: "May 1, 2024",
    retryCount: 0,
    retryEvidence: ["No retry recorded for the latest run."]
  },
  {
    id: "SCH-003",
    name: "Daily Inventory Alert",
    frequency: "Daily",
    nextRun: "May 3, 2024",
    recipients: 2,
    status: "Active",
    lastDelivery: "May 3, 2024 - retry completed",
    retryCount: 1,
    retryEvidence: [
      "First delivery attempt timed out at 7:58 AM.",
      "Retry attempt 1 succeeded at 8:01 AM with the same recipient list."
    ]
  },
  {
    id: "SCH-004",
    name: "Quarterly Business Review",
    frequency: "Quarterly",
    nextRun: "Jul 1, 2024",
    recipients: 8,
    status: "Paused",
    lastDelivery: "Paused before the May cycle",
    retryCount: 0,
    retryEvidence: ["Paused schedule remains eligible for resume before the next quarterly send."]
  }
];

function scheduledReportDraftFromRecord(report?: ScheduledReportRecord): ScheduledReportDraft {
  return report
    ? {
        name: report.name,
        frequency: report.frequency,
        nextRun: report.nextRun,
        recipients: String(report.recipients)
      }
    : {
        name: "New Scheduled Report",
        frequency: "Weekly",
        nextRun: "May 6, 2024",
        recipients: "1"
      };
}

function nextScheduledReportId(reports: ScheduledReportRecord[]) {
  const highest = reports.reduce((max, report) => {
    const match = report.id.match(/^SCH-(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  return `SCH-${String(highest + 1).padStart(3, "0")}`;
}

function SharedReportsScreen({
  reports,
  onRunReport
}: Readonly<{
  reports: ReportRecord[];
  onRunReport: (name: string) => void;
}>) {
  const [accessRequestSent, setAccessRequestSent] = useState(false);
  const restrictedReport = sharedReports.find((report) => report.access === "Restricted") ?? sharedReports[sharedReports.length - 1];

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
            columns={["Report", "Owner", "Shared Date", "Access", "Preview"]}
            rows={sharedReports.map((r) => [r.name, r.owner, r.shared, r.access, r.access === "Restricted" ? "Hidden" : "Visible"])}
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
              ["Can View", "1"],
              ["Restricted", "1"],
              ["Total Shared", "4"]
            ]}
            icon="filter"
          />
        </Panel>
        <Panel
          title="Insights"
          footer={
            <button type="button" className="outline-button" onClick={() => setAccessRequestSent(true)} disabled={accessRequestSent}>
              {accessRequestSent ? "Request sent" : "Request access"}
            </button>
          }
        >
          <BulletList
            items={[
              "John Smith shared 3 reports with you this month.",
              "Restricted rows keep metadata visible while preview data stays hidden.",
              `Request access for ${restrictedReport.name} when you need the underlying preview.`
            ]}
          />
          {accessRequestSent ? <p className="muted-copy">Request submitted for {restrictedReport.name}.</p> : null}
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
  const [schedules, setSchedules] = useState<ScheduledReportRecord[]>(() => initialScheduledReports);
  const [statusFilter, setStatusFilter] = useState<"All" | ScheduledReportStatus>("All");
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(initialScheduledReports[0]?.id ?? "");
  const [editorMode, setEditorMode] = useState<"create" | "edit">("edit");
  const [draft, setDraft] = useState<ScheduledReportDraft>(() => scheduledReportDraftFromRecord(initialScheduledReports[0]));
  const [activityFeed, setActivityFeed] = useState<string[]>([
    "Daily Inventory Alert keeps a visible retry trail after its latest delivery check."
  ]);

  const selectedSchedule = schedules.find((schedule) => schedule.id === selectedScheduleId) ?? null;
  const visibleSchedules =
    statusFilter === "All" ? schedules : schedules.filter((schedule) => schedule.status === statusFilter);
  const activeScheduleCount = schedules.filter((schedule) => schedule.status === "Active").length;
  const pausedScheduleCount = schedules.filter((schedule) => schedule.status === "Paused").length;
  const totalRecipients = schedules.reduce((sum, schedule) => sum + schedule.recipients, 0);
  const reportDefinitions = reports.length;

  const pushActivity = (entry: string) => {
    setActivityFeed((current) => [entry, ...current].slice(0, 4));
  };

  const parseRecipients = (value: string) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  };

  const beginEditSchedule = (schedule: ScheduledReportRecord) => {
    setSelectedScheduleId(schedule.id);
    setEditorMode("edit");
    setDraft(scheduledReportDraftFromRecord(schedule));
  };

  const beginNewSchedule = () => {
    setSelectedScheduleId("");
    setEditorMode("create");
    setDraft(scheduledReportDraftFromRecord());
  };

  const saveSchedule = () => {
    if (!selectedSchedule) {
      return;
    }

    const nextSchedule: ScheduledReportRecord = {
      ...selectedSchedule,
      name: draft.name.trim() || selectedSchedule.name,
      frequency: draft.frequency.trim() || selectedSchedule.frequency,
      nextRun: draft.nextRun.trim() || selectedSchedule.nextRun,
      recipients: parseRecipients(draft.recipients)
    };

    setSchedules((current) => current.map((schedule) => (schedule.id === selectedSchedule.id ? nextSchedule : schedule)));
    setDraft(scheduledReportDraftFromRecord(nextSchedule));
    pushActivity(`Saved ${nextSchedule.name} and preserved its delivery trail.`);
  };

  const createSchedule = () => {
    const nextSchedule: ScheduledReportRecord = {
      id: nextScheduledReportId(schedules),
      name: draft.name.trim() || `New Scheduled Report ${schedules.length + 1}`,
      frequency: draft.frequency.trim() || "Weekly",
      nextRun: draft.nextRun.trim() || "May 6, 2024",
      recipients: parseRecipients(draft.recipients),
      status: "Active",
      lastDelivery: "Created from the schedule editor",
      retryCount: 0,
      retryEvidence: ["No retry recorded yet."]
    };

    setSchedules((current) => [nextSchedule, ...current]);
    setSelectedScheduleId(nextSchedule.id);
    setEditorMode("edit");
    setDraft(scheduledReportDraftFromRecord(nextSchedule));
    pushActivity(`Created ${nextSchedule.name} with ${nextSchedule.frequency.toLowerCase()} cadence.`);
  };

  const toggleScheduleStatus = (scheduleId: string) => {
    const target = schedules.find((schedule) => schedule.id === scheduleId);
    if (!target) {
      return;
    }

    const nextStatus: ScheduledReportStatus = target.status === "Active" ? "Paused" : "Active";
    const nextSchedule: ScheduledReportRecord = {
      ...target,
      status: nextStatus,
      lastDelivery:
        nextStatus === "Paused" ? "Paused before the next send" : "Resumed and queued for the next send"
    };

    setSchedules((current) => current.map((schedule) => (schedule.id === scheduleId ? nextSchedule : schedule)));
    setSelectedScheduleId(scheduleId);
    setEditorMode("edit");
    setDraft(scheduledReportDraftFromRecord(nextSchedule));
    pushActivity(`${nextStatus === "Paused" ? "Paused" : "Resumed"} ${target.name}.`);
  };

  const retrySchedule = (scheduleId: string) => {
    const target = schedules.find((schedule) => schedule.id === scheduleId);
    if (!target) {
      return;
    }

    const nextAttempt = target.retryCount + 1;
    const nextSchedule: ScheduledReportRecord = {
      ...target,
      retryCount: nextAttempt,
      lastDelivery: `Retry attempt ${nextAttempt} completed`,
      retryEvidence: [...target.retryEvidence, `Retry attempt ${nextAttempt} succeeded after a delivery timeout.`]
    };

    setSchedules((current) => current.map((schedule) => (schedule.id === scheduleId ? nextSchedule : schedule)));
    setSelectedScheduleId(scheduleId);
    setEditorMode("edit");
    setDraft(scheduledReportDraftFromRecord(nextSchedule));
    onRunReport(target.name);
    pushActivity(`Retry attempt ${nextAttempt} for ${target.name} completed and refreshed the report run.`);
  };

  const deleteSchedule = (scheduleId: string) => {
    const target = schedules.find((schedule) => schedule.id === scheduleId);
    if (!target) {
      return;
    }

    const nextSchedules = schedules.filter((schedule) => schedule.id !== scheduleId);
    const nextSelected = nextSchedules[0] ?? null;

    setSchedules(nextSchedules);
    if (selectedScheduleId === scheduleId) {
      if (nextSelected) {
        setSelectedScheduleId(nextSelected.id);
        setEditorMode("edit");
        setDraft(scheduledReportDraftFromRecord(nextSelected));
      } else {
        setSelectedScheduleId("");
        setEditorMode("create");
        setDraft(scheduledReportDraftFromRecord());
      }
    }

    pushActivity(`Deleted ${target.name} from the schedule library.`);
  };

  return (
    <section className="screen-view screen-view-scheduled-reports">
      <div className="analytics-control-row analytics-control-row-spread">
        <div className="analytics-inline-title">
          <h1>Scheduled Reports</h1>
          <p>Manage scheduled report lifecycles, keep retry evidence visible, and stay inside partner scope.</p>
        </div>
        <div className="analytics-control-stack">
          <label>
            <span>Status</span>
            <select aria-label="Status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "All" | ScheduledReportStatus)}>
              <option>All</option>
              <option>Active</option>
              <option>Paused</option>
            </select>
          </label>
        </div>
      </div>
      <div className="content-grid">
        <Panel title="Scheduled Reports">
          <table className="report-table schedule-table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Frequency</th>
                <th>Next Run</th>
                <th>Recipients</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSchedules.length > 0 ? (
                visibleSchedules.map((schedule) => (
                  <tr key={schedule.id} className={schedule.id === selectedScheduleId ? "report-row-selected" : undefined}>
                    <td>
                      <button type="button" className="report-name-button" onClick={() => beginEditSchedule(schedule)}>
                        <strong>{schedule.name}</strong>
                        <span>{schedule.lastDelivery}</span>
                      </button>
                    </td>
                    <td>{schedule.frequency}</td>
                    <td>{schedule.nextRun}</td>
                    <td>{String(schedule.recipients)}</td>
                    <td>
                      <span className={`report-status-chip schedule-status-chip schedule-status-chip-${schedule.status.toLowerCase()}`}>{schedule.status}</span>
                    </td>
                    <td>
                      <div className="report-actions">
                        <button type="button" aria-label={`Edit ${schedule.name}`} onClick={() => beginEditSchedule(schedule)}>
                          <AppIcon name="pencil" className="report-action-icon" />
                        </button>
                        <button
                          type="button"
                          aria-label={schedule.status === "Active" ? `Pause ${schedule.name}` : `Resume ${schedule.name}`}
                          onClick={() => toggleScheduleStatus(schedule.id)}
                        >
                          <AppIcon name={schedule.status === "Active" ? "pause" : "play"} className="report-action-icon" />
                        </button>
                        <button type="button" aria-label={`Retry ${schedule.name}`} onClick={() => retrySchedule(schedule.id)}>
                          <AppIcon name="refresh" className="report-action-icon" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${schedule.name}`}
                          data-tone="danger"
                          onClick={() => deleteSchedule(schedule.id)}
                        >
                          <AppIcon name="trash" className="report-action-icon" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="schedule-empty-state">
                    No scheduled reports match the selected status filter.
                    <button type="button" className="panel-footer-link" onClick={beginNewSchedule}>
                      Create a new schedule
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
        <Panel title="Schedule Editor">
          <div className="schedule-editor">
            <p className="muted-copy">
              {editorMode === "create"
                ? "Create a new schedule from the current report catalog."
                : `Editing ${selectedSchedule?.name ?? "the selected schedule"}.`}
            </p>
            <div className="schedule-editor-grid">
              <label className="schedule-field schedule-field-wide">
                <span>Report Name</span>
                <input
                  aria-label="Report Name"
                  value={draft.name}
                  onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                />
              </label>
              <label className="schedule-field">
                <span>Frequency</span>
                <select
                  aria-label="Frequency"
                  value={draft.frequency}
                  onChange={(event) => setDraft((current) => ({ ...current, frequency: event.target.value }))}
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Quarterly</option>
                </select>
              </label>
              <label className="schedule-field">
                <span>Next Run</span>
                <input
                  aria-label="Next Run"
                  value={draft.nextRun}
                  onChange={(event) => setDraft((current) => ({ ...current, nextRun: event.target.value }))}
                />
              </label>
              <label className="schedule-field">
                <span>Recipients</span>
                <input
                  aria-label="Recipients"
                  inputMode="numeric"
                  value={draft.recipients}
                  onChange={(event) => setDraft((current) => ({ ...current, recipients: event.target.value }))}
                />
              </label>
            </div>
            <div className="schedule-editor-actions">
              <button type="button" className="schedule-button schedule-button-secondary" onClick={beginNewSchedule}>
                <AppIcon name="plus" className="schedule-button-icon" />
                New schedule
              </button>
              <button
                type="button"
                className="schedule-button schedule-button-primary"
                onClick={createSchedule}
                disabled={editorMode !== "create"}
              >
                <AppIcon name="plus" className="schedule-button-icon" />
                Create schedule
              </button>
              <button
                type="button"
                className="schedule-button schedule-button-secondary"
                onClick={saveSchedule}
                disabled={editorMode !== "edit" || !selectedSchedule}
              >
                <AppIcon name="pencil" className="schedule-button-icon" />
                Save edits
              </button>
            </div>
          </div>
        </Panel>
        <Panel
          title="Retry Evidence"
          footer={
            <button type="button" className="panel-footer-link" onClick={() => selectedSchedule && retrySchedule(selectedSchedule.id)} disabled={!selectedSchedule}>
              Retry selected
            </button>
          }
        >
          {selectedSchedule ? (
            <>
              <ListRows
                icon="filter"
                rows={[
                  ["Selected schedule", selectedSchedule.name],
                  ["Status", selectedSchedule.status],
                  ["Last delivery", selectedSchedule.lastDelivery],
                  ["Retry count", String(selectedSchedule.retryCount)]
                ]}
              />
              <div className="schedule-evidence-list">
                {selectedSchedule.retryEvidence.map((evidence, index) => (
                  <div key={`${selectedSchedule.id}-evidence-${index}`} className="schedule-evidence-row">
                    <AppIcon name="refresh" className="schedule-evidence-icon" />
                    <span>{evidence}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <BulletList items={["Create a schedule or select one to inspect its retry evidence."]} />
          )}
        </Panel>
        <Panel title="Execution Trail">
          <ListRows
            rows={[
              ["Scheduled reports", String(schedules.length)],
              ["Active / Paused", `${activeScheduleCount} / ${pausedScheduleCount}`],
              ["Recipients", String(totalRecipients)],
              ["Report definitions", String(reports.length)]
            ]}
            icon="reports"
          />
          <BulletList items={activityFeed} />
        </Panel>
      </div>
    </section>
  );
}

function ReportsScreen({
  reports,
  onRunReport,
  onDuplicateReport
}: Readonly<{
  reports: ReportRecord[];
  onRunReport: (name: string) => void;
  onDuplicateReport: (reportId: string) => string | null;
}>) {
  const [selectedReportId, setSelectedReportId] = useState(
    reports.find((report) => report.id === "brand-performance-report")?.id ?? reports[0]?.id ?? ""
  );
  const [activityMessage, setActivityMessage] = useState("Select a report to inspect its detail and export metadata.");

  useEffect(() => {
    if (reports.length === 0) {
      return;
    }

    setSelectedReportId((current) => {
      if (reports.some((report) => report.id === current)) {
        return current;
      }

      return reports.find((report) => report.id === "brand-performance-report")?.id ?? reports[0].id;
    });
  }, [reports]);

  const selectedReport = reports.find((report) => report.id === selectedReportId) ?? reports[0];
  const selectedReportSourceId = selectedReport?.sourceReportId ?? selectedReport?.id ?? "";
  const selectedReportDetail = selectedReportSourceId === "brand-performance-report" ? flatFileReportDetail : null;
  const selectedReportExport = selectedReportSourceId === "brand-performance-report" ? flatFileReportExport : null;
  const duplicateEntitlement = "Allowed for owned reports";
  const exportEntitlement = selectedReport ? reportExportFormatsLabel(selectedReport.exportFormats) : "No export entitlement";

  const selectReport = (report: ReportRecord) => {
    setSelectedReportId(report.id);
    setActivityMessage(`Viewing ${report.name}.`);
  };

  const runReport = (report: ReportRecord) => {
    onRunReport(report.name);
    setSelectedReportId(report.id);
    setActivityMessage(`Updated the last run timestamp for ${report.name}.`);
  };

  const duplicateReport = (report: ReportRecord) => {
    const nextId = onDuplicateReport(report.id);
    if (nextId) {
      setSelectedReportId(nextId);
      setActivityMessage(`Duplicated ${report.name} into a new owned report.`);
      return;
    }

    setActivityMessage(`Unable to duplicate ${report.name} right now.`);
  };

  const exportReport = (report: ReportRecord) => {
    if (report.exportFormats.length === 0) {
      setActivityMessage(`Export is not entitled for ${report.name}.`);
      return;
    }

    setSelectedReportId(report.id);
    setActivityMessage(`Prepared ${reportExportFormatsLabel(report.exportFormats)} export for ${report.name}.`);
  };

  return (
    <section className="screen-view screen-view-reports">
      <div className="view-title">
        <h1>My Reports</h1>
      </div>
      <Panel title="Report Library">
        <div className="report-library-body">
          <CompactFacts
            items={[
              ["Owned reports", String(reports.length)],
              ["Duplicate entitlement", duplicateEntitlement],
              ["Export entitlement", `${reports.filter((report) => report.exportFormats.length > 0).length} reports`],
              ["Selected report", selectedReport?.name ?? "None"]
            ]}
          />
          <div className="report-library-layout">
            <div className="report-library-table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Module / Owner</th>
                    <th>Last Run</th>
                    <th>Export Formats</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((row) => (
                    <tr key={row.id} className={row.id === selectedReport?.id ? "report-row-selected" : ""}>
                      <td>
                        <button type="button" className="report-name-button" onClick={() => selectReport(row)}>
                          <strong>{row.name}</strong>
                          <span>{row.description}</span>
                        </button>
                      </td>
                      <td>
                        <div className="report-stack">
                          <strong>{reportModuleLabel(row.module)}</strong>
                          <span>{row.createdBy}</span>
                        </div>
                      </td>
                      <td>{row.lastRun}</td>
                      <td>
                        <div className="report-format-list">
                          {row.exportFormats.map((format) => (
                            <span key={`${row.id}-${format}`} className="report-format-chip">
                              {format.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className="report-status-chip">{row.status}</span>
                      </td>
                      <td>
                        <div className="report-actions">
                          <button type="button" aria-label={`Duplicate ${row.name}`} onClick={() => duplicateReport(row)}>
                            <AppIcon name="copy" className="report-action-icon" />
                          </button>
                          <button type="button" aria-label={`Run ${row.name}`} onClick={() => runReport(row)}>
                            <AppIcon name="send" className="report-action-icon" />
                          </button>
                          <button type="button" aria-label={`Export ${row.name} as CSV`} onClick={() => exportReport(row)}>
                            <AppIcon name="download" className="report-action-icon" />
                          </button>
                          <button
                            type="button"
                            aria-label={`More actions for ${row.name}`}
                            onClick={() => {
                              selectReport(row);
                              setActivityMessage(`Opened more actions for ${row.name}.`);
                            }}
                          >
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
                  <button type="button" aria-label="Previous page">
                    ‹
                  </button>
                  <button type="button" className="report-page-active">
                    1
                  </button>
                  <button type="button">2</button>
                  <button type="button" aria-label="Next page">
                    ›
                  </button>
                </div>
              </div>
            </div>

            <aside className="report-detail-card" aria-label="Selected report detail">
              <div className="report-detail-head">
                <p className="report-detail-eyebrow">Selected report</p>
                <h3>{selectedReport?.name ?? "No report selected"}</h3>
                <p className="muted-copy">{selectedReport?.description ?? "Select a report to inspect its detail and export metadata."}</p>
              </div>

              {selectedReport ? (
                <CompactFacts
                  items={[
                    ["Module", reportModuleLabel(selectedReport.module)],
                    ["Owner", selectedReport.createdBy],
                    ["Last run", selectedReport.lastRun],
                    ["Status", selectedReport.status],
                    ["Duplicate entitlement", duplicateEntitlement],
                    ["Export entitlement", exportEntitlement]
                  ]}
                />
              ) : null}

              {selectedReportDetail ? (
                <ListRows
                  rows={[
                    ["Linked detail", selectedReportDetail.report.name],
                    ["Detail range", selectedReportDetail.timeRange.label ?? `${selectedReportDetail.timeRange.startDate} - ${selectedReportDetail.timeRange.endDate}`],
                    [
                      "Applied filters",
                      selectedReportDetail.appliedFilters
                        .map((filter) => `${filter.label}: ${filter.values.join(", ")}`)
                        .join(" | ")
                    ],
                    ["Preview title", selectedReportDetail.preview.title],
                    ["Export file", selectedReportExport?.fileName ?? "Unavailable"],
                    ["Export status", selectedReportExport?.status ?? "Unavailable"],
                    ["Download", selectedReportExport?.downloadUrl ?? "Unavailable"]
                  ]}
                  icon="filter"
                />
              ) : (
                <ListRows
                  rows={[
                    ["Linked detail", "No fixture-linked detail available"],
                    ["Export file", "No export artifact available"],
                    ["Export status", "Unavailable"],
                    ["Download", "Unavailable"]
                  ]}
                  icon="question"
                />
              )}

              <div className="report-detail-actions">
                <button type="button" className="report-detail-action" onClick={() => selectedReport && runReport(selectedReport)}>
                  <AppIcon name="send" className="report-detail-action-icon" />
                  Run selected
                </button>
                <button type="button" className="report-detail-action" onClick={() => selectedReport && duplicateReport(selectedReport)}>
                  <AppIcon name="copy" className="report-detail-action-icon" />
                  Duplicate
                </button>
                <button type="button" className="report-detail-action" onClick={() => selectedReport && exportReport(selectedReport)}>
                  <AppIcon name="download" className="report-detail-action-icon" />
                  Export CSV
                </button>
              </div>

              <p className="report-activity">{activityMessage}</p>
            </aside>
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
  onDuplicateReport,
  userDisplayName
}: Readonly<{
  screen: ScreenId;
  dateRange: DateRangeId;
  reports: ReportRecord[];
  onNavigate: (screen: ScreenId) => void;
  onRunReport: (name: string) => void;
  onDuplicateReport: (reportId: string) => string | null;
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
      return <BrandPerformanceScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "promotions.sku-performance":
      return <SkuPerformanceScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "promotions.distribution":
      return <DistributionScreen dateRange={dateRange} />;
    case "promotions.performance":
      return <PromotionScreen dateRange={dateRange} onNavigate={onNavigate} />;
    case "promotions.calendar":
      return <PromotionCalendarScreen dateRange={dateRange} />;
    case "promotions.funding-roi":
      return <FundingRoiScreen dateRange={dateRange} onNavigate={onNavigate} />;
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
      return <ReportsScreen reports={reports} onRunReport={onRunReport} onDuplicateReport={onDuplicateReport} />;
    case "reports.shared-with-me":
      return <SharedReportsScreen reports={reports} onRunReport={onRunReport} />;
    case "reports.scheduled":
      return <ScheduledReportsScreen reports={reports} onRunReport={onRunReport} />;
    case "data-studio.catalog":
    case "data-studio.metrics":
    case "data-studio.data-products":
    case "data-studio.access-requests":
    case "data-studio.workspace":
      return <DataStudioScreen route={canonicalScreen as DataStudioRoute} onNavigate={onNavigate} />;
    case "settings.profile":
    case "settings.organization":
    case "settings.notifications":
    case "settings.preferences":
    case "settings.access-roles":
    case "settings.integrations":
      return <SettingsScreen route={canonicalScreen as SettingsRoute} />;
    case "help.center":
    case "help.guided-workflows":
    case "help.contact-support":
    case "help.release-notes":
    case "help.governance-faq":
      return <HelpScreen route={canonicalScreen as HelpRoute} onNavigate={onNavigate} />;
    default:
      return <RouteShellScreen route={screen} userDisplayName={userDisplayName} />;
  }
}

function SignInScreen({
  authError,
  onSignIn
}: Readonly<{
  authError: string | null;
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
              src="/generated/signin-hero.png"
              alt="Department store exterior"
              width={1024}
              height={1536}
              sizes="(max-width: 1100px) 100vw, 42.9vw"
              priority
              className="signin-visual-image"
              unoptimized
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
  onDuplicateReport,
  onNavigate
}: Readonly<{
  screen: ScreenId;
  userDisplayName: string;
  dateRange: DateRangeId;
  reports: ReportRecord[];
  onCycleDateRange: () => void;
  onCreateReport: () => void;
  onRunReport: (name: string) => void;
  onDuplicateReport: (reportId: string) => string | null;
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
                  onDuplicateReport={onDuplicateReport}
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
        const nextRoute = requestedProtectedRoute ?? "home";
        setScreen(nextRoute);
        const nextHash = `#${canonicalRouteHash(nextRoute)}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, "", nextHash);
        }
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
        module: "custom",
        lastRun: "Not scheduled",
        createdBy: userDisplayName,
        exportFormats: ["csv"],
        status: "Draft"
      },
      ...current
    ]);
    navigate("reports.my-reports");
  };

  const runReport = (name: string) => {
    setReports((current) =>
      current.map((report) =>
        report.name === name ? { ...report, lastRun: "Just now", status: "Recently run" } : report
      )
    );
  };

  const duplicateReport = (reportId: string) => {
    let nextReportId: string | null = null;

    setReports((current) => {
      const source = current.find((report) => report.id === reportId);
      if (!source) {
        return current;
      }

      const copyNumber = current.filter((report) => report.name.startsWith(`${source.name} Copy`)).length + 1;
      nextReportId = `${source.id}-copy-${copyNumber}`;

      const duplicate: ReportRecord = {
        ...source,
        id: nextReportId,
        name: `${source.name} Copy ${copyNumber}`,
        lastRun: "Not run yet",
        createdBy: userDisplayName,
        status: "Copy ready",
        sourceReportId: source.sourceReportId ?? source.id
      };

      return [duplicate, ...current];
    });

    return nextReportId;
  };

  if (screen === "sign-in") {
    return (
      <SignInScreen
        authError={authError}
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
      onDuplicateReport={duplicateReport}
      onNavigate={navigate}
    />
  );
}
