import type { NextRequest } from "next/server";

// The address the student actually typed (e.g. the tunnel or Vercel URL).
// Behind a tunnel or reverse proxy the app itself sees localhost, so prefer the
// forwarded host the proxy passes along; fall back to the request's own origin.
export function publicOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (!forwardedHost) return request.nextUrl.origin;
  // Tunnels and hosts serve over HTTPS; only a local address may be plain http.
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(forwardedHost);
  const proto = isLocal
    ? (request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "http")
    : "https";
  return `${proto}://${forwardedHost}`;
}
