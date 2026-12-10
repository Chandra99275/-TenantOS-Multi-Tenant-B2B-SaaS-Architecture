/**
 * Convert a name into a URL-friendly slug.
 *
 * Example:
 * "TenantOS Technologies Pvt Ltd"
 * becomes:
 * "tenantos-technologies-pvt-ltd"
 */

const generateSlug = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("A valid string is required to generate a slug");
  }

  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
};

export default generateSlug;