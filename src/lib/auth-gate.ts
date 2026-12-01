/**
 * Homepage profession/skill links (Service Categories, Popular Professions,
 * Casual Labour) only go straight to a professionals listing when the
 * visitor is already logged in. Logged out, they're routed through /login
 * with the destination preserved so they land back on the exact listing
 * after signing in or registering.
 */
export function professionLinkHref(isLoggedIn: boolean, professionUrl: string, label: string) {
  if (isLoggedIn) return professionUrl;
  const params = new URLSearchParams({ redirect: professionUrl, label });
  return `/login?${params.toString()}`;
}
