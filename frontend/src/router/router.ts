/**
 * A small, dependency-free client-side router. Renders a view into a root
 * element based on the URL path, using the History API so navigation
 * doesn't reload the page. Internal links opt in with `data-link` — a plain
 * `<a>` without it (e.g. to /design.html, a separate page) does a normal
 * full navigation.
 *
 * Paths support `:param` segments (e.g. "/tournaments/:id"), mirroring the
 * backend's Router for the same mental model on both sides.
 */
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

export function navigate(path: string): void {
  if (window.location.pathname !== path) {
    window.history.pushState({}, "", path);
  }
  void renderRoute(path);
}

function handleLinkClick(event: MouseEvent): void {
  const target = (event.target as HTMLElement | null)?.closest("a[data-link]");
  if (!(target instanceof HTMLAnchorElement)) return;

  const url = new URL(target.href);
  if (url.origin !== window.location.origin) return;

  event.preventDefault();
  navigate(url.pathname);
}

export function initRouter(definitions: RouteDefinition[], root: HTMLElement): void {
  routes = definitions;
  rootEl = root;

  document.addEventListener("click", handleLinkClick);
  window.addEventListener("popstate", () => void renderRoute(window.location.pathname));

  void renderRoute(window.location.pathname);
}
