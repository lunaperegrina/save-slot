// Title normalization is useful for finding candidates, never for proving
// that two releases or two works are identical.
export function normalizeSearch(value: string): string {
  const normalized = value.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
  if (!normalized) throw new Error("Search text cannot be empty");
  return normalized;
}

export async function addRequestHash(input: {
  editionId: string;
  itemIds: string[];
}): Promise<string> {
  if (!input.editionId || !input.itemIds.length || input.itemIds.some((id) => !id)) {
    throw new Error("An edition ID and at least one item ID are required");
  }
  const payload = JSON.stringify([
    "add_to_collection:v1",
    input.editionId,
    [...new Set(input.itemIds)].sort(),
  ]);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
