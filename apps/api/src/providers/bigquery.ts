import type { AssistantConversationSummary, ReportSummary, ViewerContext } from "@intelligence-exchange/shared";
import type { DashboardSeed, HomeSeed, RetailDataProvider, ScopedRequest } from "./types";

type BigQueryConfig = {
  projectId: string;
  dataset: string;
  approvedViewPrefix: string;
};

function readBigQueryConfig(env: NodeJS.ProcessEnv): BigQueryConfig {
  const projectId = env.BIGQUERY_PROJECT_ID;
  const dataset = env.BIGQUERY_DATASET;
  const approvedViewPrefix = env.BIGQUERY_APPROVED_VIEW_PREFIX;

  if (!projectId || !dataset || !approvedViewPrefix) {
    throw new Error(
      "BigQuery provider requires BIGQUERY_PROJECT_ID, BIGQUERY_DATASET, and BIGQUERY_APPROVED_VIEW_PREFIX."
    );
  }

  return {
    projectId,
    dataset,
    approvedViewPrefix
  };
}

export class BigQueryRetailDataProvider implements RetailDataProvider {
  readonly providerName = "bigquery";
  readonly config: BigQueryConfig;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    this.config = readBigQueryConfig(env);
  }

  private notImplemented(): never {
    throw new Error(
      "BigQuery provider is configured but no approved query adapter has been implemented yet."
    );
  }

  getHomeSeed(_input: ScopedRequest): Promise<HomeSeed> {
    this.notImplemented();
  }

  getExecutiveDashboardSeed(_input: ScopedRequest): Promise<DashboardSeed> {
    this.notImplemented();
  }

  getPartnerDashboardSeed(_input: ScopedRequest): Promise<DashboardSeed> {
    this.notImplemented();
  }

  getPromotionDashboardSeed(_input: ScopedRequest): Promise<DashboardSeed> {
    this.notImplemented();
  }

  getAssortmentSupplySeed(_input: ScopedRequest): Promise<DashboardSeed> {
    this.notImplemented();
  }

  getCustomerInsightsSeed(_input: ScopedRequest): Promise<DashboardSeed> {
    this.notImplemented();
  }

  listReports(_viewer: ViewerContext): Promise<ReportSummary[]> {
    this.notImplemented();
  }

  listConversations(_viewer: ViewerContext): Promise<AssistantConversationSummary[]> {
    this.notImplemented();
  }
}
