/** Safe post-login redirect: same-site relative paths only (blocks open redirects like //evil.com). */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  return next && /^\/(?!\/)[\w\-./?=&%]*$/.test(next) ? next : fallback;
}
