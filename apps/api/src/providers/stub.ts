import type {
  AssistantConversationSummary,
  ChartBlock,
  InsightItem,
  KpiCard,
  ReportSummary,
  TableBlock,
  ViewerContext
} from "@intelligence-exchange/shared";
import type { DashboardSeed, HomeSeed, RetailDataProvider, ScopedRequest } from "./types";

const commonTrendSeries: ChartBlock = {
  title: "Sales Over Time",
  series: [
    {
      id: "net-sales",
      label: "Net Sales",
      points: [
        { label: "Apr 1", value: 20.1, comparisonValue: 18.9 },
        { label: "Apr 8", value: 22.3, comparisonValue: 19.8 },
        { label: "Apr 15", value: 23.4, comparisonValue: 21.2 },
        { label: "Apr 22", value: 24.1, comparisonValue: 21.9 },
        { label: "Apr 29", value: 25.4, comparisonValue: 22.8 },
        { label: "May 6", value: 26.9, comparisonValue: 24.5 },
        { label: "May 12", value: 28.3, comparisonValue: 25.1 }
      ]
    }
  ]
};

const inventoryTrendSeries: ChartBlock = {
  title: "Inventory Trend",
  series: [
    {
      id: "in-stock",
      label: "In Stock %",
      points: [
        { label: "Apr 1", value: 93.1 },
        { label: "Apr 8", value: 92.8 },
        { label: "Apr 15", value: 92.4 },
        { label: "Apr 22", value: 92.6 },
        { label: "Apr 29", value: 92.3 },
        { label: "May 6", value: 92.0 },
        { label: "May 12", value: 92.1 }
      ]
    }
  ]
};

const customerTrendSeries: ChartBlock = {
  title: "Customers Over Time",
  series: [
    {
      id: "active-customers",
      label: "Active Customers",
      points: [
        { label: "Apr 1", value: 4.1 },
        { label: "Apr 8", value: 4.2 },
        { label: "Apr 15", value: 4.3 },
        { label: "Apr 22", value: 4.4 },
        { label: "Apr 29", value: 4.5 },
        { label: "May 6", value: 4.7 },
        { label: "May 12", value: 4.8 }
      ]
    }
  ]
};

const recentReports: ReportSummary[] = [
  {
    id: "weekly-executive-summary",
    name: "Weekly Executive Summary",
    description: "Executive summary of key metrics",
    module: "executive_dashboard",
    createdBy: "John Smith",
    lastRunAt: "2024-05-12T08:00:00.000Z",
    exportFormats: ["csv"]
  },
  {
    id: "brand-performance-report",
    name: "Brand Performance Report",
    description: "Detailed brand performance by region",
    module: "partner_dashboard",
    createdBy: "John Smith",
    lastRunAt: "2024-05-12T07:30:00.000Z",
    exportFormats: ["csv"]
  },
  {
    id: "promotion-lift-report",
    name: "Promotion Lift Report",
    description: "Promotion effectiveness analysis",
    module: "promotions",
    createdBy: "Sarah Johnson",
    lastRunAt: "2024-05-11T16:00:00.000Z",
    exportFormats: ["csv"]
  },
  {
    id: "inventory-health-report",
    name: "Inventory Health Report",
    description: "Inventory and availability report",
    module: "assortment_supply",
    createdBy: "Michael Lee",
    lastRunAt: "2024-05-11T16:30:00.000Z",
    exportFormats: ["csv"]
  },
  {
    id: "customer-insights-report",
    name: "Customer Insights Report",
    description: "Customer behavior and segment report",
    module: "customers",
    createdBy: "Emma Davis",
    lastRunAt: "2024-05-10T14:15:00.000Z",
    exportFormats: ["csv"]
  }
];

const recentConversations: AssistantConversationSummary[] = [
  {
    id: "conversation-001",
    title: "Brand performance last 12 weeks",
    workflow: "performance",
    lastMessageAt: "2024-05-12T09:15:00.000Z"
  },
  {
    id: "conversation-002",
    title: "Promotion lift analysis",
    workflow: "promotions",
    lastMessageAt: "2024-05-11T13:20:00.000Z"
  },
  {
    id: "conversation-003",
    title: "Inventory risk summary",
    workflow: "inventory",
    lastMessageAt: "2024-05-10T14:10:00.000Z"
  }
];

function brandScopedInsights(viewer: ViewerContext): InsightItem[] {
  return [
    {
      id: "insight-brand-growth",
      title: `${viewer.brandScope[0] ?? "Your brand"} sales are growing`,
      body: `${viewer.brandScope[0] ?? "Your brand"} is up 9.4% versus the prior period within the entitled scope.`,
      severity: "info"
    },
    {
      id: "insight-top-category",
      title: "Beauty remains the top category",
      body: "Beauty continues to contribute the highest net sales in the current period.",
      severity: "info"
    }
  ];
}

function executiveCategoryTable(viewer: ViewerContext): TableBlock {
  return {
    title: "Sales by Category",
    columns: [
      { id: "category", label: "Category", kind: "text" },
      { id: "brand", label: "Brand", kind: "text" },
      { id: "netSales", label: "Net Sales", kind: "currency" },
      { id: "vsPrior", label: "vs Prior", kind: "percent" }
    ],
    rows: [
      { category: "Beauty", brand: "Acme", netSales: 64.4, vsPrior: 18.2 },
      { category: "Women's", brand: "Acme", netSales: 44.4, vsPrior: 11.5 },
      { category: "Men's", brand: "Apex", netSales: 31.0, vsPrior: 8.7 },
      { category: "Home", brand: "Beacon", netSales: 14.2, vsPrior: 6.4 }
    ].filter(
      (row) =>
        viewer.role === "admin" ||
        (viewer.brandScope.includes(String(row.brand)) &&
          viewer.categoryScope.includes(String(row.category)))
    )
  };
}

function skuTable(viewer: ViewerContext): TableBlock {
  return {
    title: "Top SKUs",
    columns: [
      { id: "sku", label: "SKU", kind: "text" },
      { id: "brand", label: "Brand", kind: "text" },
      { id: "netSales", label: "Net Sales", kind: "currency" },
      { id: "unitsSold", label: "Units Sold", kind: "count" },
      { id: "vsPrior", label: "vs Prior", kind: "percent" }
    ],
    rows: [
      { sku: "ACM-001", brand: "Acme", netSales: 2.1, unitsSold: 280000, vsPrior: 15.4 },
      { sku: "ACM-002", brand: "Acme", netSales: 1.8, unitsSold: 240000, vsPrior: 12.9 },
      { sku: "APX-003", brand: "Apex", netSales: 1.4, unitsSold: 190000, vsPrior: 8.1 }
    ].filter((row) => viewer.role === "admin" || viewer.brandScope.includes(String(row.brand)))
  };
}

function promotionTable(viewer: ViewerContext): TableBlock {
  return {
    title: "Top Promotions",
    columns: [
      { id: "promotion", label: "Promotion", kind: "text" },
      { id: "brand", label: "Brand", kind: "text" },
      { id: "incrementalSales", label: "Incremental Sales", kind: "currency" },
      { id: "lift", label: "Lift %", kind: "percent" },
      { id: "roi", label: "ROI", kind: "ratio" }
    ],
    rows: [
      { promotion: "Friends & Family", brand: "Acme", incrementalSales: 1.9, lift: 18.2, roi: 5.6 },
      { promotion: "Buy More Save More", brand: "Acme", incrementalSales: 1.3, lift: 14.1, roi: 4.2 },
      { promotion: "Beauty Event", brand: "Apex", incrementalSales: 1.1, lift: 12.3, roi: 3.6 }
    ].filter((row) => viewer.role === "admin" || viewer.brandScope.includes(String(row.brand)))
  };
}

function atRiskTable(viewer: ViewerContext): TableBlock {
  return {
    title: "Top Items at Risk",
    columns: [
      { id: "sku", label: "SKU", kind: "text" },
      { id: "brand", label: "Brand", kind: "text" },
      { id: "category", label: "Category", kind: "text" },
      { id: "storeCount", label: "Store Count", kind: "count" },
      { id: "oosRate", label: "OOS %", kind: "percent" }
    ],
    rows: [
      { sku: "ACM-002", brand: "Acme", category: "Beauty", storeCount: 214, oosRate: 12.4 },
      { sku: "ACM-015", brand: "Acme", category: "Women's", storeCount: 176, oosRate: 10.0 },
      { sku: "APX-401", brand: "Apex", category: "Beauty", storeCount: 124, oosRate: 8.7 }
    ].filter(
      (row) =>
        viewer.role === "admin" ||
        (viewer.brandScope.includes(String(row.brand)) &&
          viewer.categoryScope.includes(String(row.category)))
    )
  };
}

function customerSegmentTable(): TableBlock {
  return {
    title: "Top Segments by Sales",
    columns: [
      { id: "segment", label: "Segment", kind: "text" },
      { id: "salesShare", label: "% of Sales", kind: "percent" },
      { id: "vsPrior", label: "vs Prior", kind: "percent" }
    ],
    rows: [
      { segment: "Loyalists", salesShare: 36.4, vsPrior: 6.7 },
      { segment: "Style Enthusiasts", salesShare: 25.1, vsPrior: 4.6 },
      { segment: "Trend Driven", salesShare: 17.2, vsPrior: 2.3 },
      { segment: "Occasional Shoppers", salesShare: 7.5, vsPrior: 1.0 }
    ]
  };
}

export class StubRetailDataProvider implements RetailDataProvider {
  readonly providerName = "stub";

  async getHomeSeed(input: ScopedRequest): Promise<HomeSeed> {
    const reports = await this.listReports(input.viewer);

    return {
      title: "Welcome back, John!",
      welcomeMessage: "Here's what's happening with your business.",
      kpis: [
        {
          metricId: "net-sales",
          label: "Net Sales (MTD)",
          value: "$24.6M",
          comparisonLabel: "vs Apr 1 - Apr 30",
          delta: "+9.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "units-sold",
          label: "Units Sold (MTD)",
          value: "3.2M",
          comparisonLabel: "vs Apr 1 - Apr 30",
          delta: "+7.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "average-ticket",
          label: "Average Ticket",
          value: "$76.81",
          comparisonLabel: "vs Apr 1 - Apr 30",
          delta: "+1.3%",
          deltaDirection: "positive"
        },
        {
          metricId: "gross-margin",
          label: "Gross Margin",
          value: "41.2%",
          comparisonLabel: "vs Apr 1 - Apr 30",
          delta: "+2.1%",
          deltaDirection: "positive"
        }
      ],
      quickInsights: brandScopedInsights(input.viewer),
      alerts: [
        {
          id: "alert-promotion-gap",
          title: "2 promotions are underperforming",
          body: "Lift is below target in two active promotions within the current scope.",
          severity: "warning"
        }
      ],
      recommendedActions: [
        "Review Spring Sale promotion performance",
        "Check inventory risk in the next 14 days",
        "Export your monthly summary"
      ],
      recommendedQuestions: [
        "How did my brand perform in the last 12 weeks?",
        "Which promotions had the highest lift?",
        "Which SKUs are at risk of stockout?"
      ],
      recentReports: reports.slice(0, 3).map((report) => ({
        id: report.id,
        name: report.name,
        description: report.description,
        lastRunAt: report.lastRunAt,
        createdBy: report.createdBy
      })),
      favoriteDashboards: [
        { id: "partner", label: "Supplier Dashboard", href: "/dashboards/partner" },
        { id: "promotion", label: "Promotion Performance", href: "/dashboards/promotion" },
        { id: "assortment", label: "Assortment & Supply", href: "/dashboards/assortment-supply" }
      ]
    };
  }

  async getExecutiveDashboardSeed(input: ScopedRequest): Promise<DashboardSeed> {
    const categoryContribution = executiveCategoryTable(input.viewer);

    return {
      title: "Executive Dashboard",
      kpis: [
        {
          metricId: "net-sales",
          label: "Net Sales",
          value: "$128.7M",
          comparisonLabel: "vs Apr 1 - Apr 12",
          delta: "+8.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "units-sold",
          label: "Units Sold",
          value: "18.2M",
          comparisonLabel: "vs Apr 1 - Apr 12",
          delta: "+6.7%",
          deltaDirection: "positive"
        },
        {
          metricId: "average-ticket",
          label: "Average Ticket",
          value: "$78.91",
          comparisonLabel: "vs Apr 1 - Apr 12",
          delta: "+1.3%",
          deltaDirection: "positive"
        },
        {
          metricId: "gross-margin",
          label: "Gross Margin",
          value: "41.2%",
          comparisonLabel: "vs Apr 1 - Apr 12",
          delta: "+2.1%",
          deltaDirection: "positive"
        }
      ],
      insights: brandScopedInsights(input.viewer),
      alerts: [
        {
          id: "alert-category-drop",
          title: "3 categories declined versus prior period",
          body: "Review Men's and Home categories where growth slowed below target.",
          severity: "warning"
        }
      ],
      charts: [commonTrendSeries],
      tables: [categoryContribution]
    };
  }

  async getPartnerDashboardSeed(input: ScopedRequest): Promise<DashboardSeed> {
    return {
      title: "Supplier / Partner Dashboard",
      kpis: [
        {
          metricId: "net-sales",
          label: "Net Sales",
          value: "$24.6M",
          comparisonLabel: "vs prior period",
          delta: "+9.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "units-sold",
          label: "Units Sold",
          value: "3.2M",
          comparisonLabel: "vs prior period",
          delta: "+7.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "distribution",
          label: "Distribution",
          value: "92.3%",
          comparisonLabel: "vs prior period",
          delta: "+1.8%",
          deltaDirection: "positive"
        },
        {
          metricId: "coverage",
          label: "ACV",
          value: "$76.81",
          comparisonLabel: "vs prior period",
          delta: "+2.1%",
          deltaDirection: "positive"
        }
      ],
      insights: [
        {
          id: "insight-brand-strong",
          title: "Your top brand is outperforming",
          body: `${input.viewer.brandScope[0] ?? "Your top brand"} grew 9.4% versus prior year and gained share.`,
          severity: "info"
        }
      ],
      alerts: [],
      charts: [commonTrendSeries],
      tables: [
        {
          title: "Sales by Category",
          columns: [
            { id: "category", label: "Category", kind: "text" },
            { id: "netSales", label: "Net Sales", kind: "currency" }
          ],
          rows: [
            { category: "Beauty", netSales: 8.2 },
            { category: "Women's", netSales: 6.4 },
            { category: "Men's", netSales: 5.2 },
            { category: "Home", netSales: 5.0 }
          ].filter((row) => input.viewer.categoryScope.includes(String(row.category)))
        },
        skuTable(input.viewer)
      ]
    };
  }

  async getPromotionDashboardSeed(input: ScopedRequest): Promise<DashboardSeed> {
    return {
      title: "Promotion Performance",
      kpis: [
        {
          metricId: "promotion-count",
          label: "Total Promotions",
          value: "42",
          comparisonLabel: "active period",
          delta: "vs prior",
          deltaDirection: "neutral"
        },
        {
          metricId: "incremental-sales",
          label: "Incremental Sales",
          value: "$8.7M",
          comparisonLabel: "vs prior period",
          delta: "+11.2%",
          deltaDirection: "positive"
        },
        {
          metricId: "incremental-units",
          label: "Incremental Units",
          value: "1.1M",
          comparisonLabel: "vs prior period",
          delta: "+8.7%",
          deltaDirection: "positive"
        },
        {
          metricId: "lift",
          label: "Lift %",
          value: "15.3%",
          comparisonLabel: "vs prior period",
          delta: "+1.2pp",
          deltaDirection: "positive"
        },
        {
          metricId: "roi",
          label: "ROI",
          value: "4.2x",
          comparisonLabel: "vs prior period",
          delta: "flat",
          deltaDirection: "neutral"
        }
      ],
      insights: [
        {
          id: "promotion-highlight",
          title: "Friends & Family is the top promotion",
          body: "Friends & Family delivered the strongest incremental sales and highest ROI.",
          severity: "info"
        }
      ],
      alerts: [
        {
          id: "promotion-risk",
          title: "Two promotions are below target ROI",
          body: "Review underperforming campaigns before the next funding cycle.",
          severity: "warning"
        }
      ],
      charts: [commonTrendSeries],
      tables: [promotionTable(input.viewer)]
    };
  }

  async getAssortmentSupplySeed(input: ScopedRequest): Promise<DashboardSeed> {
    return {
      title: "Assortment & Supply Chain",
      kpis: [
        {
          metricId: "on-hand",
          label: "On Hand",
          value: "$85.3M",
          comparisonLabel: "vs prior period",
          delta: "+2.3%",
          deltaDirection: "positive"
        },
        {
          metricId: "in-stock",
          label: "In Stock %",
          value: "92.1%",
          comparisonLabel: "vs prior period",
          delta: "-1.9pp",
          deltaDirection: "negative"
        },
        {
          metricId: "oos-count",
          label: "Out of Stocks",
          value: "1,243",
          comparisonLabel: "vs prior period",
          delta: "+8.7%",
          deltaDirection: "negative"
        },
        {
          metricId: "days-of-supply",
          label: "Days of Supply",
          value: "28",
          comparisonLabel: "vs prior period",
          delta: "+1.4d",
          deltaDirection: "positive"
        }
      ],
      insights: [
        {
          id: "inventory-insight",
          title: "Beauty category has the highest OOS exposure",
          body: "Inventory gaps are concentrated in high-velocity beauty SKUs.",
          severity: "warning"
        }
      ],
      alerts: [
        {
          id: "lead-time-alert",
          title: "Lead time is widening",
          body: "Replenishment lead time increased by two days in the last cycle.",
          severity: "warning"
        }
      ],
      charts: [inventoryTrendSeries],
      tables: [atRiskTable(input.viewer)]
    };
  }

  async getCustomerInsightsSeed(input: ScopedRequest): Promise<DashboardSeed> {
    return {
      title: "Customer Insights",
      kpis: [
        {
          metricId: "active-customers",
          label: "Active Customers",
          value: "4.8M",
          comparisonLabel: "vs prior period",
          delta: "+5.4%",
          deltaDirection: "positive"
        },
        {
          metricId: "new-customers",
          label: "New Customers",
          value: "289K",
          comparisonLabel: "vs prior period",
          delta: "+8.2%",
          deltaDirection: "positive"
        },
        {
          metricId: "repeat-rate",
          label: "Repeat Purchase Rate",
          value: "67.3%",
          comparisonLabel: "vs prior period",
          delta: "+2.3pp",
          deltaDirection: "positive"
        },
        {
          metricId: "clv-proxy",
          label: "Customer Lifetime Value",
          value: "$432",
          comparisonLabel: "vs prior period",
          delta: "+6.1%",
          deltaDirection: "positive"
        }
      ],
      insights: [
        {
          id: "customer-loyalists",
          title: "Loyalists drive the most sales",
          body: "Loyalists remain the largest sales segment within the approved aggregate view.",
          severity: "info"
        }
      ],
      alerts: [],
      charts: [customerTrendSeries],
      tables: [customerSegmentTable()]
    };
  }

  async listReports(viewer: ViewerContext): Promise<ReportSummary[]> {
    return recentReports.filter(
      (report) => viewer.role === "admin" || viewer.modules.includes(report.module)
    );
  }

  async listConversations(viewer: ViewerContext): Promise<AssistantConversationSummary[]> {
    return viewer.modules.includes("ai_assistant") ? recentConversations : [];
  }
}
