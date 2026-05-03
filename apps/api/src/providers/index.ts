import { BigQueryRetailDataProvider } from "./bigquery";
import { StubRetailDataProvider } from "./stub";
import type { RetailDataProvider } from "./types";

export function createRetailDataProvider(
  providerName = process.env.INTELLIGENCE_DATA_PROVIDER ?? "stub"
): RetailDataProvider {
  if (providerName === "bigquery") {
    return new BigQueryRetailDataProvider();
  }

  return new StubRetailDataProvider();
}
