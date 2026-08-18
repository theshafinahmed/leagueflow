/**
 * A small, dependency-free client-side router. Renders a view into a root
 * element based on the URL path, using the History API so navigation
 * doesn't reload the page. Internal links opt in with `data-link` — a plain
 * `<a>` without it (e.g. to /design.html, a separate page) does a normal
 * full navigation.
 *
 * Paths support `:param` segments (e.g. "/tournaments/:id"), mirroring the
 * backend's Router for the same mental model on both sides.
 *
 * Every path in this file — route definitions, `navigate()` calls, anchor
 * `href`s — is written "app-relative" (as if the app lived at the domain
 * root). withBasePath()/stripBasePath() translate to/from the real browser
 * URL, so the same app-relative code works whether the app is deployed at
 * the root or in a subfolder (see utils/base-path.ts).
 */
import { withBasePath, stripBasePath } from "@/utils/base-path";

export type RouteParams = Record<string, string>;
export type RouteRender = (params: RouteParams) => HTMLElement | Promise<HTMLElement>;

export interface RouteDefinition {
  path: string;
  render: RouteRender;
}

let routes: RouteDefinition[] = [];
let rootEl: HTMLElement | null = null;
let renderToken = 0;

function matchPath(pattern: string, path: string): RouteParams | null {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("/").filter(Boolean);

  if (patternParts.length !== pathParts.length) return null;

  const params: RouteParams = {};

  for (const [i, part] of patternParts.entries()) {
    const actual = pathParts[i] ?? "";

    if (part.startsWith(":")) {
      params[part.slice(1)] = actual;
    } else if (part !== actual) {
      return null;
    }
  }

  return params;
}

function findRoute(path: string): { route: RouteDefinition; params: RouteParams } | undefined {
  for (const route of routes) {
    const params = matchPath(route.path, path);
    if (params) return { route, params };
  }
  return undefined;
}

async function renderRoute(path: string): Promise<void> {
  if (!rootEl) return;

  const matched = findRoute(path) ?? findRoute("/404");
  if (!matched) return;

  const token = ++renderToken;
  const view = await matched.route.render(matched.params);

  if (token !== renderToken) return; // a newer navigation started meanwhile

  rootEl.replaceChildren(view);
  window.scrollTo({ top: 0 });
}

/** `path` is app-relative (e.g. "/tournaments"), same as a route definition. */
export function navigate(path: string): void {
  const fullPath = withBasePath(path);
  if (window.location.pathname !== fullPath) {
    window.history.pushState({}, "", fullPath);
  }
  void renderRoute(path);
}

function handleLinkClick(event: MouseEvent): void {
  const target = (event.target as HTMLElement | null)?.closest("a[data-link]");
  if (!(target instanceof HTMLAnchorElement)) return;

  // The raw attribute, not `target.href` — anchors are written app-relative
  // ("/tournaments"), and a leading "/" would otherwise have the browser
  // resolve it against the domain root, skipping any subfolder this app is
  // actually deployed in.
  const href = target.getAttribute("href");
  if (href === null || !href.startsWith("/")) return;

  event.preventDefault();
  navigate(href);
}

export function initRouter(definitions: RouteDefinition[], root: HTMLElement): void {
  routes = definitions;
  rootEl = root;

  document.addEventListener("click", handleLinkClick);
  window.addEventListener("popstate", () => void renderRoute(stripBasePath(window.location.pathname)));

  void renderRoute(stripBasePath(window.location.pathname));
}
