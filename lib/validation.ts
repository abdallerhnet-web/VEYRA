export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Only allow same-site redirect targets. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string") return "/";
  return /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : "/";
}

export function slugify(name: string, suffix: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return `${base || "room"}-${suffix}`;
}

export function validateRoom(name: string, description: string): string | null {
  if (name.length < 3 || name.length > 50) return "Room name must be 3–50 characters.";
  if (description.length > 500) return "Description must be 500 characters or fewer.";
  return null;
}

/** Strip characters that have meaning in PostgREST filters or LIKE patterns. */
export function searchTerm(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[%_*,()\\"]/g, " ").trim().slice(0, 50);
}
