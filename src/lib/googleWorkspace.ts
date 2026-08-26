import { Readable } from "stream";
import { google, drive_v3, sheets_v4 } from "googleapis";

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
const REQUEST_TIMEOUT_MS = 10000;

export interface GoogleWorkspaceClients {
  sheets: sheets_v4.Sheets;
  drive: drive_v3.Drive;
  spreadsheetId: string;
}

export interface AdminSheetNames {
  inquiries: string;
  blogPosts: string;
  contentItems: string;
  audit: string;
}

export function getAdminSheetNames(): AdminSheetNames {
  return {
    inquiries: process.env.GOOGLE_SHEETS_SHEET_NAME?.trim() || "Inquiries",
    blogPosts: process.env.GOOGLE_ADMIN_BLOG_SHEET_NAME?.trim() || "BlogPosts",
    contentItems: process.env.GOOGLE_ADMIN_CONTENT_SHEET_NAME?.trim() || "ContentItems",
    audit: process.env.GOOGLE_ADMIN_AUDIT_SHEET_NAME?.trim() || "AdminAudit",
  };
}

export function isGoogleWorkspaceConfigured() {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() &&
      process.env.GOOGLE_CLIENT_EMAIL?.trim() &&
      process.env.GOOGLE_PRIVATE_KEY?.trim()
  );
}

export function isProductionBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function createGoogleAuth() {
  return new google.auth.JWT({
    email: getRequiredEnv("GOOGLE_CLIENT_EMAIL"),
    key: getRequiredEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    scopes: [SHEETS_SCOPE, DRIVE_SCOPE],
  });
}

export function createGoogleWorkspaceClients(): GoogleWorkspaceClients {
  const auth = createGoogleAuth();

  return {
    sheets: google.sheets({ version: "v4", auth }),
    drive: google.drive({ version: "v3", auth }),
    spreadsheetId: getRequiredEnv("GOOGLE_SHEETS_SPREADSHEET_ID"),
  };
}

function formatSheetRange(sheetName: string, range: string) {
  const escapedSheetName = sheetName.replace(/'/g, "''");

  return `'${escapedSheetName}'!${range}`;
}

async function ensureSheetExists(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  sheetName: string
) {
  const spreadsheet = await sheets.spreadsheets.get(
    {
      spreadsheetId,
      fields: "sheets.properties.title",
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );
  const existingTitles =
    spreadsheet.data.sheets
      ?.map((sheet) => sheet.properties?.title)
      .filter((title): title is string => Boolean(title)) ?? [];

  if (existingTitles.includes(sheetName)) {
    return;
  }

  await sheets.spreadsheets.batchUpdate(
    {
      spreadsheetId,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: {
                title: sheetName,
              },
            },
          },
        ],
      },
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );
}

export async function ensureSheetHeaders(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  sheetName: string,
  headers: readonly string[]
) {
  await ensureSheetExists(sheets, spreadsheetId, sheetName);

  const response = await sheets.spreadsheets.values.get(
    {
      spreadsheetId,
      range: formatSheetRange(sheetName, "1:1"),
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );

  const existingHeaders = response.data.values?.[0] ?? [];

  if (existingHeaders.length > 0) {
    return existingHeaders.map(String);
  }

  await sheets.spreadsheets.values.update(
    {
      spreadsheetId,
      range: formatSheetRange(sheetName, "1:1"),
      valueInputOption: "RAW",
      requestBody: {
        values: [Array.from(headers)],
      },
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );

  return Array.from(headers);
}

export async function appendSheetRow(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  sheetName: string,
  row: readonly unknown[]
) {
  await ensureSheetExists(sheets, spreadsheetId, sheetName);

  await sheets.spreadsheets.values.append(
    {
      spreadsheetId,
      range: formatSheetRange(sheetName, "A:ZZ"),
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [Array.from(row)],
      },
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );
}

export async function readSheetRows(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  sheetName: string
): Promise<unknown[][]> {
  await ensureSheetExists(sheets, spreadsheetId, sheetName);

  const response = await sheets.spreadsheets.values.get(
    {
      spreadsheetId,
      range: formatSheetRange(sheetName, "A:ZZ"),
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );

  return (response.data.values ?? []) as unknown[][];
}

export async function updateSheetRange(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  range: string,
  values: unknown[][]
) {
  await sheets.spreadsheets.values.update(
    {
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: { values },
    },
    { timeout: REQUEST_TIMEOUT_MS }
  );
}

export async function writeJsonToDrive({
  drive,
  folderId,
  fileName,
  json,
  fileId,
}: {
  drive: drive_v3.Drive;
  folderId: string;
  fileName: string;
  json: unknown;
  fileId?: string;
}) {
  const media = {
    mimeType: "application/json",
    body: Readable.from([JSON.stringify(json, null, 2)]),
  };

  if (fileId) {
    const response = await drive.files.update({
      fileId,
      media,
      fields: "id",
      requestBody: {
        name: fileName,
        mimeType: "application/json",
      },
    });

    return response.data.id ?? fileId;
  }

  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
      mimeType: "application/json",
    },
    media,
    fields: "id",
  });

  if (!response.data.id) {
    throw new Error("Google Drive did not return a file id.");
  }

  return response.data.id;
}

export async function readJsonFromDrive<T>(drive: drive_v3.Drive, fileId: string) {
  const response = await drive.files.get(
    {
      fileId,
      alt: "media",
    },
    {
      responseType: "json",
      timeout: REQUEST_TIMEOUT_MS,
    }
  );

  return response.data as T;
}

export async function uploadPublicMediaToDrive({
  drive,
  folderId,
  fileName,
  mimeType,
  buffer,
}: {
  drive: drive_v3.Drive;
  folderId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}) {
  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: Readable.from(buffer),
    },
    fields: "id, webViewLink, webContentLink",
  });

  if (!response.data.id) {
    throw new Error("Google Drive did not return a media file id.");
  }

  await drive.permissions.create({
    fileId: response.data.id,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
  });

  return {
    id: response.data.id,
    url: `https://drive.google.com/uc?export=view&id=${response.data.id}`,
  };
}
