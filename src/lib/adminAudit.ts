import {
  appendSheetRow,
  createGoogleWorkspaceClients,
  ensureSheetHeaders,
  getAdminSheetNames,
  isGoogleWorkspaceConfigured,
  readSheetRows,
} from "@/lib/googleWorkspace";

const AUDIT_HEADERS = [
  "Timestamp",
  "Admin Email",
  "Action",
  "Resource Type",
  "Resource ID",
  "Summary",
] as const;

export interface AdminAuditEntry {
  timestamp: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
}

export async function logAdminAction({
  adminEmail,
  action,
  resourceType,
  resourceId,
  summary,
}: {
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
}) {
  if (!isGoogleWorkspaceConfigured()) {
    return;
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { audit } = getAdminSheetNames();

  await ensureSheetHeaders(sheets, spreadsheetId, audit, AUDIT_HEADERS);
  await appendSheetRow(sheets, spreadsheetId, audit, [
    new Date().toISOString(),
    adminEmail,
    action,
    resourceType,
    resourceId,
    summary,
  ]);
}

export async function getAdminAuditEntries(): Promise<AdminAuditEntry[]> {
  if (!isGoogleWorkspaceConfigured()) {
    return [];
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { audit } = getAdminSheetNames();
  await ensureSheetHeaders(sheets, spreadsheetId, audit, AUDIT_HEADERS);
  const rows = await readSheetRows(sheets, spreadsheetId, audit);

  return rows
    .slice(1)
    .map((row) => ({
      timestamp: String(row[0] ?? ""),
      adminEmail: String(row[1] ?? ""),
      action: String(row[2] ?? ""),
      resourceType: String(row[3] ?? ""),
      resourceId: String(row[4] ?? ""),
      summary: String(row[5] ?? ""),
    }))
    .sort((first, second) => second.timestamp.localeCompare(first.timestamp));
}
