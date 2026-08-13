import { createInputField } from "@/components/ui/input";
import { createButton } from "@/components/ui/button";
import { createAlert } from "@/components/ui/alert";
import { createAuthShell, createAuthFooterLink } from "./auth-shell";
import { login } from "@/services/auth";
import { ApiError } from "@/services/api";
import { setSession } from "@/state/session";
import { navigate } from "@/router/router";

export function renderLoginPage(): HTMLElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-5";

  const errorHost = document.createElement("div");

  form.append(
    createInputField({ label: "Email", name: "email", type: "email", placeholder: "you@example.com", required: true }),
    createInputField({ label: "Password", name: "password", type: "password", placeholder: "••••••••", required: true }),
    errorHost,
    createButton({ label: "Log in", type: "submit", className: "w-full" }),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();

    const submitButton = form.querySelector("button[type=submit]");
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

    const data = new FormData(form);

    try {
      const user = await login({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      setSession(user);
      navigate("/");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't log you in", description: message }));
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });

  return createAuthShell({
    title: "Log In",
    description: "Welcome back — enter your details to continue.",
    content: form,
    footer: createAuthFooterLink("New to LeagueFlow?", "Create an account", "/signup"),
  });
}
