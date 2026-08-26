import { cache } from "react";
import { faqs } from "@/lib/faqs";
import { destinationCards, planningToolCards, specialOfferCards, vacationTypeCards } from "@/lib/funnel";
import { serviceSummaries } from "@/lib/services";
import {
  appendSheetRow,
  createGoogleWorkspaceClients,
  ensureSheetHeaders,
  getAdminSheetNames,
  isGoogleWorkspaceConfigured,
  isProductionBuildPhase,
  readSheetRows,
  updateSheetRange,
} from "@/lib/googleWorkspace";

const CONTENT_HEADERS = ["Key", "Label", "JSON", "Updated At"] as const;

export const editableContentDefaults = {
  serviceSummaries,
  faqs,
  destinationCards,
  vacationTypeCards,
  planningToolCards,
  specialOfferCards,
} as const;

export type EditableContentKey = keyof typeof editableContentDefaults;

export const editableContentLabels: Record<EditableContentKey, string> = {
  serviceSummaries: "Service cards",
  faqs: "FAQs",
  destinationCards: "Destination cards",
  vacationTypeCards: "Vacation type cards",
  planningToolCards: "Planning tool cards",
  specialOfferCards: "Special offer cards",
};

function isEditableContentKey(value: string): value is EditableContentKey {
  return value in editableContentDefaults;
}

function parseContentJson<T>(json: string, fallback: T): T {
  if (!json.trim()) {
    return fallback;
  }

  const parsed = JSON.parse(json);

  if (!Array.isArray(parsed)) {
    throw new Error("Editable content records must be JSON arrays.");
  }

  return parsed as T;
}

async function getContentRows() {
  if (!isGoogleWorkspaceConfigured() || isProductionBuildPhase()) {
    return [];
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { contentItems } = getAdminSheetNames();
  await ensureSheetHeaders(sheets, spreadsheetId, contentItems, CONTENT_HEADERS);

  return readSheetRows(sheets, spreadsheetId, contentItems);
}

export const getEditableContentItems = cache(async () => {
  const defaults = Object.entries(editableContentDefaults).map(([key, value]) => ({
    key: key as EditableContentKey,
    label: editableContentLabels[key as EditableContentKey],
    json: JSON.stringify(value, null, 2),
    updatedAt: "",
  }));

  try {
    const rows = await getContentRows();

    if (rows.length <= 1) {
      return defaults;
    }

    const overrides = new Map(
      rows.slice(1).map((row) => [
        String(row[0] ?? ""),
        {
          json: String(row[2] ?? ""),
          updatedAt: String(row[3] ?? ""),
        },
      ])
    );

    return defaults.map((item) => {
      const override = overrides.get(item.key);

      return override ? { ...item, ...override } : item;
    });
  } catch (error) {
    console.error("Unable to read editable content from Google Sheets:", error);
    return defaults;
  }
});

export async function getEditableContent<T extends EditableContentKey>(key: T) {
  const items = await getEditableContentItems();
  const item = items.find((candidate) => candidate.key === key);

  return parseContentJson(item?.json ?? "", editableContentDefaults[key]);
}

export async function saveEditableContent({
  key,
  json,
}: {
  key: string;
  json: string;
}) {
  if (!isEditableContentKey(key)) {
    throw new Error("Unknown editable content area.");
  }

  if (!isGoogleWorkspaceConfigured()) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  parseContentJson(json, editableContentDefaults[key]);

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { contentItems } = getAdminSheetNames();
  const now = new Date().toISOString();
  await ensureSheetHeaders(sheets, spreadsheetId, contentItems, CONTENT_HEADERS);

  const rows = await readSheetRows(sheets, spreadsheetId, contentItems);
  const existingIndex = rows.findIndex((row, index) => index > 0 && String(row[0] ?? "") === key);
  const values = [[key, editableContentLabels[key], json, now]];

  if (existingIndex > 0) {
    await updateSheetRange(sheets, spreadsheetId, `${contentItems}!A${existingIndex + 1}:D${existingIndex + 1}`, values);
  } else {
    await appendSheetRow(sheets, spreadsheetId, contentItems, values[0]);
  }
}
