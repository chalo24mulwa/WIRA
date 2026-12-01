/**
 * Validates that a post-login/registration/verification redirect target is a
 * safe, same-origin relative path — never an absolute URL or a
 * protocol-relative "//evil.com" — before it's used to navigate. Returns
 * null for anything unsafe or absent, so callers can fall back to their
 * normal role-based destination.
 */
export function safeRedirectPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}
