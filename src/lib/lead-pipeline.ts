import type { Lead, LeadStatus } from "@/components/powerex/types";

export const leadStatuses: LeadStatus[] = ["new", "contacted", "qualified", "won", "lost"];

function clean(value?: string | null) {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function makeLeadDedupeKey(lead: Pick<Lead, "name" | "location" | "phone" | "website">) {
  const name = clean(lead.name);
  const website = clean(lead.website)
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/, 1)[0];
  if (website) return `website:${website}`;

  const phone = (lead.phone ?? "").replace(/\D/g, "");
  if (phone.length >= 7) return `phone:${phone}`;

  return `name:${name}|location:${clean(lead.location)}`;
}

export function dedupeLeads(leads: Lead[]) {
  const seen = new Set<string>();
  return leads.filter((lead) => {
    const key = makeLeadDedupeKey(lead);
    if (!lead.name.trim() || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function chunkArray<T>(values: readonly T[], chunkSize: number): T[][] {
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw new RangeError("Chunk size must be a positive integer.");
  }

  const chunks: T[][] = [];
  for (let start = 0; start < values.length; start += chunkSize) {
    chunks.push(values.slice(start, start + chunkSize));
  }
  return chunks;
}

export function cleanLeadMetric(value?: string | null) {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return undefined;
  return ["none", "null", "undefined", "-", "—"].includes(trimmed.toLowerCase()) ? undefined : trimmed;
}

export function isSafeExternalUrl(value?: string) {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidWebhookUrl(value?: string | null) {
  const candidate = (value ?? "").trim();
  return candidate.length <= 500 && isSafeExternalUrl(candidate);
}

export function statusLabel(status?: LeadStatus) {
  return leadStatuses.find((value) => value === status) ?? "new";
}

export function isLeadStatus(value: string): value is LeadStatus {
  return leadStatuses.includes(value as LeadStatus);
}