/**
 * A small, dependency-free client-side router. Renders a view into a root
 * element based on the URL path, using the History API so navigation
 * doesn't reload the page. Internal links opt in with `data-link` — a plain
 * `<a>` without it (e.g. to /design.html, a separate page) does a normal
 * full navigation.
 */
export type RouteRender = () => HTMLElement | Promise<HTMLElement>;

export interface RouteDefinition {
  path: string;
  render: RouteRender;
}

let routes: RouteDefinition[] = [];
let rootEl: HTMLElement | null = null;
let renderToken = 0;

function findRoute(path: string): RouteDefinition | undefined {
  return routes.find((route) => route.path === path);
}

async function renderRoute(path: string): Promise<void> {
  if (!rootEl) return;

  const route = findRoute(path) ?? findRoute("/404");
  if (!route) return;

  const token = ++renderToken;
  const view = await route.render();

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
