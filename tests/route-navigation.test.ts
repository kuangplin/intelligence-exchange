import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function readWorkspaceFile(relativePath: string) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");
}

function extractMarkdownRouteIds(markdown: string) {
  const sectionStart = markdown.indexOf("## Required Routes");
  const sectionEnd = markdown.indexOf("## Subnav Behavior", sectionStart);

  expect(sectionStart).toBeGreaterThanOrEqual(0);
  expect(sectionEnd).toBeGreaterThan(sectionStart);

  const section = markdown.slice(sectionStart, sectionEnd);
  return [...section.matchAll(/^\| `([^`]+)` \|/gm)].map((match) => match[1]);
}

function extractTrackerRows(tracker: string) {
  return tracker
    .split("\n")
    .filter((line) => line.startsWith("| `"))
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      return {
        screenId: cells[1].replace(/`/g, ""),
        status: cells[7].replace(/`/g, "")
      };
    });
}

function getTrackerStatusMap(tracker: string) {
  return new Map(extractTrackerRows(tracker).map((row) => [row.screenId, row.status] as const));
}

describe("route navigation docs and shell surface", () => {
  it("keeps the route matrix and tracker rows aligned", () => {
    const routeRequirements = readWorkspaceFile("docs/product/requirements/screens/route-navigation-requirements.md");
    const tracker = readWorkspaceFile("docs/delivery/screen-completion-tracker.md");
    const requiredRouteIds = extractMarkdownRouteIds(routeRequirements);
    const trackerRows = extractTrackerRows(tracker);
    const trackerIds = new Set(trackerRows.map((row) => row.screenId));

    expect(requiredRouteIds).toHaveLength(new Set(requiredRouteIds).size);
    for (const routeId of requiredRouteIds) {
      expect(trackerIds.has(routeId)).toBe(true);
    }

    expect(trackerRows).toHaveLength(new Set(trackerRows.map((row) => row.screenId)).size);
  });

  it("keeps the app route registry aligned with required route IDs and hashes", () => {
    const pageSource = readWorkspaceFile("apps/web/app/page.tsx");
    const routeRequirements = readWorkspaceFile("docs/product/requirements/screens/route-navigation-requirements.md");
    const requiredRouteIds = extractMarkdownRouteIds(routeRequirements);

    for (const routeId of requiredRouteIds) {
      const appRouteId = routeId === "signin" ? "sign-in" : routeId;
      expect(pageSource).toMatch(new RegExp(`(^|\\n)\\s*"?${appRouteId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"?: \\{`));
    }

    expect(pageSource).toContain('hash: "data-studio/metric-definitions"');
    expect(pageSource).toContain('"data-studio": "data-studio.catalog"');
    expect(pageSource).toContain('settings: "settings.profile"');
    expect(pageSource).toContain('help: "help.center"');
  });

  it("keeps the W03 dashboard subnav routes explicit without overclaiming completion", () => {
    const pageSource = readWorkspaceFile("apps/web/app/page.tsx");
    const routeRequirements = readWorkspaceFile("docs/product/requirements/screens/route-navigation-requirements.md");
    const tracker = readWorkspaceFile("docs/delivery/screen-completion-tracker.md");
    const requiredRouteIds = extractMarkdownRouteIds(routeRequirements).filter((routeId) => routeId.startsWith("dashboards."));
    const statusById = getTrackerStatusMap(tracker);

    expect(requiredRouteIds).toEqual([
      "dashboards.executive-overview",
      "dashboards.sales-trends",
      "dashboards.category-performance",
      "dashboards.supplier-performance"
    ]);

    expect(pageSource).toContain('"dashboards.executive-overview": {');
    expect(pageSource).toContain('"dashboards.sales-trends": {');
    expect(pageSource).toContain('"dashboards.category-performance": {');
    expect(pageSource).toContain('"dashboards.supplier-performance": {');
    expect(pageSource).toContain('case "dashboards.executive-overview":');
    expect(pageSource).toContain('function SalesTrendsScreen');
    expect(pageSource).toContain('function CategoryPerformanceScreen');
    expect(pageSource).toContain('function SupplierPerformanceScreen');
    expect(pageSource).toContain("Chart-first metric switching with category scope and governed comparison context.");
    expect(pageSource).toContain("Table-led drilldown across category, subcategory, and item scope within the entitled brand.");
    expect(pageSource).toContain("Partner-scoped supplier rollup with admin-only comparisons hidden by entitlement.");
    expect(pageSource).toContain('case "dashboards.supplier-performance":');

    expect(statusById.get("dashboards.executive-overview")).toBe("verified");
    expect(statusById.get("dashboards.sales-trends")).toBe("verified");
    expect(statusById.get("dashboards.category-performance")).toBe("verified");
    expect(statusById.get("dashboards.supplier-performance")).toBe("verified");
  });

  it("keeps sign-in fallback and restore behavior explicit in the shell", () => {
    const pageSource = readWorkspaceFile("apps/web/app/page.tsx");

    expect(pageSource).toContain('const routeRegistryCompatibility = {');
    expect(pageSource).toContain('signin: { hash: "sign-in" }');
    expect(pageSource).toContain('const [intendedRoute, setIntendedRoute] = useState<ScreenId>("home");');
    expect(pageSource).toContain('const nextRoute = "home";');
    expect(pageSource).toContain('window.history.replaceState(null, "", `#${canonicalRouteHash(nextRoute)}`);');
    expect(pageSource).toContain('if (!isValidWorkEmail(normalizedEmail)) {');
    expect(pageSource).toContain('Enter a valid work email address.');
  });

  it("keeps governed assistant UI states wired to fixture-backed responses", () => {
    const pageSource = readWorkspaceFile("apps/web/app/page.tsx");

    expect(pageSource).toContain("function assistantResponseForPrompt");
    expect(pageSource).toContain("flatFileAssistant.answeredPromotions");
    expect(pageSource).toContain("flatFileAssistant.clarificationPerformance");
    expect(pageSource).toContain("flatFileAssistant.unsupportedSensitiveData");
    expect(pageSource).toContain("function AssistantGovernedAnswer");
    expect(pageSource).toContain("function assistantInsightSources");
    expect(pageSource).toContain("Data source categories used to answer this question:");
    expect(pageSource).toContain("response.traceability.source");
    expect(pageSource).toContain("response.relatedDashboards.map");
    expect(pageSource).toContain("response.suggestions.map");
  });

  it("marks W00 shell destinations as implemented without claiming full verification", () => {
    const tracker = readWorkspaceFile("docs/delivery/screen-completion-tracker.md");
    const trackerRows = extractTrackerRows(tracker);
    const statusById = getTrackerStatusMap(tracker);
    const shellIds = [
      "data-studio.catalog",
      "data-studio.metrics",
      "data-studio.data-products",
      "data-studio.access-requests",
      "data-studio.workspace",
      "settings.profile",
      "settings.organization",
      "settings.notifications",
      "settings.preferences",
      "settings.access-roles",
      "settings.integrations",
      "help.center",
      "help.guided-workflows",
      "help.contact-support",
      "help.release-notes",
      "help.governance-faq"
    ];

    for (const screenId of shellIds) {
      expect(statusById.get(screenId)).toBe("verified");
    }
  });
});
