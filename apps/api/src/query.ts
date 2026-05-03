import type { AppliedFilter, TimeRange } from "@intelligence-exchange/shared";
import { ApiError } from "./http";

const DEFAULT_TIME_RANGE: TimeRange = {
  startDate: "2024-04-01",
  endDate: "2024-05-12",
  label: "Apr 1 - May 12, 2024"
};

const filterLabels: Record<string, string> = {
  channel: "Channel",
  region: "Region",
  category: "Category",
  brand: "Brand",
  promoType: "Promotion Type",
  segment: "Customer Segment",
  geography: "Geography",
  riskLevel: "Risk Level"
};

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function parseTimeRange(query: Record<string, string | undefined>): TimeRange {
  const startDate = query.startDate;
  const endDate = query.endDate;

  if (!startDate && !endDate) {
    return DEFAULT_TIME_RANGE;
  }

  if (!startDate || !endDate || !isIsoDate(startDate) || !isIsoDate(endDate)) {
    throw new ApiError(400, "BAD_REQUEST", "startDate and endDate must both be provided as YYYY-MM-DD.");
  }

  return {
    startDate,
    endDate,
    label: `${startDate} to ${endDate}`
  };
}

export function parseAppliedFilters(
  query: Record<string, string | undefined>,
  allowedFilters: readonly string[]
): AppliedFilter[] {
  const knownKeys = new Set(["startDate", "endDate", ...allowedFilters]);

  for (const key of Object.keys(query)) {
    if (!knownKeys.has(key)) {
      throw new ApiError(400, "BAD_REQUEST", `Unsupported filter "${key}" for this route.`);
    }
  }

  return allowedFilters.flatMap((filter) => {
    const rawValue = query[filter];

    if (!rawValue) {
      return [];
    }

    return [
      {
        field: filter,
        label: filterLabels[filter] ?? filter,
        values: rawValue
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean)
      }
    ];
  });
}
