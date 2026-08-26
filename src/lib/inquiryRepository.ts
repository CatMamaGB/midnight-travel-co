import { INQUIRY_HEADERS, InquiryRecord } from "@/lib/inquiry";
import {
  createGoogleWorkspaceClients,
  ensureSheetHeaders,
  getAdminSheetNames,
  isGoogleWorkspaceConfigured,
  readSheetRows,
  updateSheetRange,
} from "@/lib/googleWorkspace";

export type AdminInquiryRecord = InquiryRecord & {
  rowNumber: number;
};

const headerIndex = Object.fromEntries(INQUIRY_HEADERS.map((header, index) => [header, index]));

function getString(row: unknown[], header: string) {
  const value = row[headerIndex[header]];

  return typeof value === "string" ? value : value === undefined ? "" : String(value);
}

function getNumber(row: unknown[], header: string) {
  const value = Number(row[headerIndex[header]]);

  return Number.isFinite(value) ? value : 0;
}

export async function getAdminInquiries(): Promise<AdminInquiryRecord[]> {
  if (!isGoogleWorkspaceConfigured()) {
    return [];
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { inquiries } = getAdminSheetNames();
  await ensureSheetHeaders(sheets, spreadsheetId, inquiries, INQUIRY_HEADERS);
  const rows = await readSheetRows(sheets, spreadsheetId, inquiries);

  return rows
    .slice(1)
    .map((row, index) => ({
      rowNumber: index + 2,
      submittedAt: getString(row, "Submitted At"),
      leadId: getString(row, "Lead ID"),
      source: getString(row, "Source"),
      landingPage: getString(row, "Landing Page"),
      utmSource: getString(row, "UTM Source"),
      utmMedium: getString(row, "UTM Medium"),
      utmCampaign: getString(row, "UTM Campaign"),
      status: getString(row, "Status"),
      firstName: getString(row, "First Name"),
      lastName: getString(row, "Last Name"),
      fullName: getString(row, "Full Name"),
      email: getString(row, "Email"),
      phone: getString(row, "Phone"),
      destination: getString(row, "Destination"),
      tripType: getString(row, "Trip Type"),
      startDate: getString(row, "Start Date"),
      endDate: getString(row, "End Date"),
      adults: getNumber(row, "Adults"),
      children: getNumber(row, "Children"),
      childAges: getString(row, "Child Ages"),
      budgetMin: getNumber(row, "Budget Min"),
      budgetMax: getNumber(row, "Budget Max"),
      budgetRange: getString(row, "Budget Range"),
      interests: getString(row, "Interests"),
      vision: getString(row, "Vision"),
      consent: getString(row, "Consent"),
      assignedTo: getString(row, "Assigned To"),
      internalNotes: getString(row, "Internal Notes"),
    }))
    .sort((first, second) => second.submittedAt.localeCompare(first.submittedAt));
}

export async function updateAdminInquiry({
  rowNumber,
  status,
  assignedTo,
  internalNotes,
}: {
  rowNumber: number;
  status: string;
  assignedTo: string;
  internalNotes: string;
}) {
  if (!isGoogleWorkspaceConfigured()) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { inquiries } = getAdminSheetNames();
  await updateSheetRange(sheets, spreadsheetId, `${inquiries}!H${rowNumber}:H${rowNumber}`, [[status]]);
  await updateSheetRange(sheets, spreadsheetId, `${inquiries}!AA${rowNumber}:AB${rowNumber}`, [
    [assignedTo, internalNotes],
  ]);
}
