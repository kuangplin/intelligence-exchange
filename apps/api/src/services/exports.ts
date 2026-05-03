import type {
  ExportFileMetadata,
  ExportJobResponse,
  TableBlock,
  ViewerContext
} from "@intelligence-exchange/shared";

export type StoredExport = {
  metadata: ExportFileMetadata;
  content: string;
  tenantId: string;
  userId: string;
};

function escapeCsvCell(value: string | number | null): string {
  const stringValue = value === null ? "" : String(value);
  const escaped = stringValue.replace(/"/g, "\"\"");
  return `"${escaped}"`;
}

export function tableToCsv(table: TableBlock): string {
  const header = table.columns.map((column) => escapeCsvCell(column.label)).join(",");
  const rows = table.rows.map((row) =>
    table.columns
      .map((column) => escapeCsvCell((row[column.id] as string | number | null | undefined) ?? null))
      .join(",")
  );

  return [header, ...rows].join("\n");
}

export class ExportStore {
  private readonly exports = new Map<string, StoredExport>();

  createExport(
    viewer: ViewerContext,
    reportId: string,
    table: TableBlock,
    now = new Date().toISOString()
  ): ExportJobResponse {
    const exportId = `export-${crypto.randomUUID()}`;
    const metadata: ExportFileMetadata = {
      exportId,
      reportId,
      fileName: `${reportId}-${now.slice(0, 10)}.csv`,
      format: "csv",
      rowCount: table.rows.length,
      createdAt: now,
      status: "completed",
      downloadUrl: `/api/exports/${exportId}/content`
    };

    this.exports.set(exportId, {
      metadata,
      content: tableToCsv(table),
      tenantId: viewer.tenantId,
      userId: viewer.userId
    });

    return { export: metadata };
  }

  getExport(viewer: ViewerContext, exportId: string): StoredExport | null {
    const record = this.exports.get(exportId) ?? null;

    if (!record) {
      return null;
    }

    if (viewer.role !== "admin" && record.tenantId !== viewer.tenantId) {
      return null;
    }

    return record;
  }
}
