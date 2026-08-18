/**
 * Lets the whole app run from either the domain root (normal dev, and the
 * InfinityFree deployment) or a fixed subfolder (e.g. XAMPP's htdocs with
 * this project copied into htdocs/leagueflow/).
 *
 * The subfolder is set once, at build time, via the VITE_BASE_PATH env var
 * (see vite.config.ts) — Vite bakes it into every asset reference AND
 * exposes it as `import.meta.env.BASE_URL`, which is what this file reads.
 * A runtime-only override isn't enough here: the browser resolves the
 * bundle's own asset tags before any of our code runs, and it does so
 * against whatever the current URL happens to be — which, for a
 * deep-linked client-side route like /leagueflow/tournaments/5, isn't the
 * app's real folder. Baking the base in at build time is what keeps a hard
 * refresh on a deep route working correctly.
 */

/** Normalized: no trailing slash, "" for the root deployment. */
export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL ?? "/";
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "/" ? "" : trimmed;
}

/** Turns an app-relative path ("/tournaments") into a real absolute one. */
export function withBasePath(path: string): string {
  const base = getBasePath();
  if (!base) return path;
  return path === "/" ? `${base}/` : `${base}${path}`;
}

/** The reverse of withBasePath — strips the base prefix back off, if present. */
export function stripBasePath(pathname: string): string {
  const base = getBasePath();
  if (base && pathname.startsWith(base)) {
    const rest = pathname.slice(base.length);
    return rest === "" ? "/" : rest;
  }
  return pathname;
}
