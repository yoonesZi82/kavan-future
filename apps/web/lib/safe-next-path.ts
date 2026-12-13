/**
 * Post-login destination on the panel. Only same-origin relative paths;
 * `/dashboard` is a legacy alias for the real home `/`.
 */
export function safePanelNextPath(raw: string | null | undefined): string {
  const value = (raw ?? "").trim()
  if (!value.startsWith("/") || value.startsWith("//")) return "/"
  if (value === "/auth/callback" || value.startsWith("/auth/callback?")) {
    return "/"
  }
  if (value === "/dashboard" || value.startsWith("/dashboard/")) return "/"
  // Strip query/hash from next — panel router.replace expects a path.
  const pathOnly = value.split(/[?#]/, 1)[0] || "/"
  return pathOnly.startsWith("/") ? pathOnly : "/"
}
