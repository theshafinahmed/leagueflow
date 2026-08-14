import "@/styles/main.css";
import { initRouter, navigate, type RouteDefinition } from "@/router/router";
import { renderLandingPage } from "@/pages/landing";
import { renderDashboardPage } from "@/pages/dashboard";
import { renderLoginPage } from "@/pages/auth/login";
import { renderSignupPage } from "@/pages/auth/signup";
import { renderNotFoundPage } from "@/pages/not-found";
import { getSession } from "@/state/session";

async function renderHome(): Promise<HTMLElement> {
  const user = await getSession();
  return user ? renderDashboardPage(user) : renderLandingPage();
}

/** Logged-in users shouldn't see the login/signup forms — bounce them home. */
async function guestOnly(render: () => HTMLElement | Promise<HTMLElement>): Promise<HTMLElement> {
  const user = await getSession();

  if (user) {
    navigate("/");
    return document.createElement("div");
  }

  return render();
}

const routes: RouteDefinition[] = [
  { path: "/", render: renderHome },
  { path: "/login", render: () => guestOnly(renderLoginPage) },
  { path: "/signup", render: () => guestOnly(renderSignupPage) },
  { path: "/404", render: renderNotFoundPage },
];

document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;
  initRouter(routes, app);
});
