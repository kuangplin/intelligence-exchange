import { type ViewerContext, viewerContextSchema } from "@intelligence-exchange/shared";

function buildDemoViewer(viewer: Omit<ViewerContext, "access" | "session" | "legalAcknowledgements">): ViewerContext {
  return {
    ...viewer,
    access: {
      modules: viewer.modules,
      brandScope: viewer.brandScope,
      categoryScope: viewer.categoryScope,
      exportFormats: ["csv"]
    },
    session: {
      sessionId: `session-${viewer.userId}`,
      authMethod: "demo_header",
      status: "active",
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
}

const demoUsers: Record<string, ViewerContext> = {
  "acme-partner": buildDemoViewer({
    userId: "user-acme-john-smith",
    email: "john.smith@acme.example",
    tenantId: "tenant-acme",
    tenantName: "Acme Brands",
    role: "partner",
    modules: [
      "home",
      "ai_assistant",
      "executive_dashboard",
      "partner_dashboard",
      "promotions",
      "assortment_supply",
      "customers",
      "reports"
    ],
    brandScope: ["Acme"],
    categoryScope: ["Beauty", "Women's", "Men's", "Home", "Shoes"]
  }),
  "limited-partner": buildDemoViewer({
    userId: "user-acme-analyst",
    email: "analyst@acme.example",
    tenantId: "tenant-acme",
    tenantName: "Acme Brands",
    role: "partner",
    modules: ["home", "partner_dashboard", "reports"],
    brandScope: ["Acme"],
    categoryScope: ["Beauty", "Women's"]
  }),
  "macys-admin": buildDemoViewer({
    userId: "user-macys-admin",
    email: "admin@macys.example",
    tenantId: "tenant-macys",
    tenantName: "Macy's",
    role: "admin",
    modules: [
      "home",
      "ai_assistant",
      "executive_dashboard",
      "partner_dashboard",
      "promotions",
      "assortment_supply",
      "customers",
      "reports",
      "admin"
    ],
    brandScope: ["Acme", "Apex", "Beacon"],
    categoryScope: ["Beauty", "Women's", "Men's", "Home", "Shoes", "Jewelry"]
  })
};

export function resolveDemoUser(demoUserHeader: string | undefined): ViewerContext | null {
  if (!demoUserHeader) {
    return null;
  }

  const viewer = demoUsers[demoUserHeader] ?? null;
  return viewer ? viewerContextSchema.parse(viewer) : null;
}
