import "@/styles/main.css";
import { initRouter, navigate, type RouteDefinition, type RouteParams } from "@/router/router";
import { renderLandingPage } from "@/pages/landing";
import { renderDashboardPage } from "@/pages/dashboard";
import { renderLoginPage } from "@/pages/auth/login";
import { renderSignupPage } from "@/pages/auth/signup";
import { renderBrowseTournamentsPage } from "@/pages/tournaments/browse";
import { renderCreateTournamentPage } from "@/pages/tournaments/create";
import { renderTournamentDetailPage } from "@/pages/tournaments/detail";
import { renderTeamDetailPage } from "@/pages/teams/detail";
import { renderAdminDashboardPage } from "@/pages/admin/dashboard";
import { renderNotFoundPage } from "@/pages/not-found";
import { getSession } from "@/state/session";
import type { User } from "@/types/user";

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

/** Logged-out visitors get sent to log in instead of seeing app pages. */
function authOnly(render: (user: User, params: RouteParams) => HTMLElement | Promise<HTMLElement>) {
  return async (params: RouteParams): Promise<HTMLElement> => {
    const user = await getSession();

    if (!user) {
      navigate("/login");
      return document.createElement("div");
    }

    return render(user, params);
  };
}

/** Non-admins get bounced home, same treatment as being logged out of an authOnly page. */
function adminOnly(render: (user: User, params: RouteParams) => HTMLElement | Promise<HTMLElement>) {
  return authOnly((user, params) => {
    if (!user.admin) {
      navigate("/");
      return document.createElement("div");
    }

    return render(user, params);
  });
}

const routes: RouteDefinition[] = [
  { path: "/", render: renderHome },
  { path: "/login", render: () => guestOnly(renderLoginPage) },
  { path: "/signup", render: () => guestOnly(renderSignupPage) },
  { path: "/tournaments", render: authOnly((user) => renderBrowseTournamentsPage(user)) },
  { path: "/tournaments/new", render: authOnly((user) => renderCreateTournamentPage(user)) },
  { path: "/tournaments/:id", render: authOnly((user, params) => renderTournamentDetailPage(user, params.id ?? "")) },
  { path: "/teams/:id", render: authOnly((user, params) => renderTeamDetailPage(user, params.id ?? "")) },
  { path: "/admin", render: adminOnly((user) => renderAdminDashboardPage(user)) },
  { path: "/404", render: renderNotFoundPage },
];

document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;
  initRouter(routes, app);
});
