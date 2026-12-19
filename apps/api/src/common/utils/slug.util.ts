/**
 * Converts an arbitrary string into a URL-safe lowercase slug.
 */
export function slugify(value: string, fallback = 'site'): string {
  const normalized = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return normalized || fallback;
}
