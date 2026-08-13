import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createButton } from "@/components/ui/button";
import { createAlert } from "@/components/ui/alert";
import { createAuthShell, createAuthFooterLink } from "./auth-shell";
import { register } from "@/services/auth";
import { fetchDistricts } from "@/services/districts";
import { ApiError } from "@/services/api";
import { setSession } from "@/state/session";
import { navigate } from "@/router/router";

const MIN_PASSWORD_LENGTH = 8;

function buildForm(districtOptions: SelectOption[]): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-5";

  const nameRow = document.createElement("div");
  nameRow.className = "grid grid-cols-2 gap-4";
  nameRow.append(
    createInputField({ label: "First name", name: "firstName", required: true }),
    createInputField({ label: "Last name", name: "lastName", required: true }),
  );

  const detailsRow = document.createElement("div");
  detailsRow.className = "grid grid-cols-2 gap-4";
  detailsRow.append(
    createInputField({ label: "Age", name: "age", type: "number", required: true }),
    createSelectField({
      label: "District",
      name: "districtId",
      placeholder: "Select a district",
      options: districtOptions,
      required: true,
    }),
  );

  const errorHost = document.createElement("div");

  form.append(
    nameRow,
    detailsRow,
    createInputField({ label: "Email", name: "email", type: "email", placeholder: "you@example.com", required: true }),
    createInputField({
      label: "Password",
      name: "password",
      type: "password",
      required: true,
      minLength: MIN_PASSWORD_LENGTH,
      helpText: `At least ${MIN_PASSWORD_LENGTH} characters.`,
    }),
    createInputField({ label: "Confirm password", name: "confirmPassword", type: "password", required: true }),
    errorHost,
    createButton({ label: "Create account", type: "submit", className: "w-full" }),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();

    const password = String(new FormData(form).get("password") ?? "");
    const confirmPassword = String(new FormData(form).get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      errorHost.append(
        createAlert({ tone: "danger", title: "Passwords don't match", description: "Double-check both password fields." }),
      );
      return;
    }

    const submitButton = form.querySelector("button[type=submit]");
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

    const data = new FormData(form);

    try {
      const user = await register({
        firstName: String(data.get("firstName") ?? ""),
        lastName: String(data.get("lastName") ?? ""),
        age: Number(data.get("age") ?? 0),
        districtId: Number(data.get("districtId") ?? 0),
        email: String(data.get("email") ?? ""),
        password,
      });
      setSession(user);
      navigate("/");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't create your account", description: message }));
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });

  return form;
}

export async function renderSignupPage(): Promise<HTMLElement> {
  try {
    const districts = await fetchDistricts();
    const options: SelectOption[] = districts.map((district) => ({
      label: district.name,
      value: String(district.id),
    }));

    return createAuthShell({
      title: "Create Account",
      description: "Join LeagueFlow to create or take part in tournaments.",
      content: buildForm(options),
      footer: createAuthFooterLink("Already have an account?", "Log in", "/login"),
    });
  } catch {
    const errorState = document.createElement("div");
    errorState.className = "flex flex-col gap-4";
    errorState.append(
      createAlert({
        tone: "danger",
        title: "Couldn't load sign-up form",
        description: "Check that the server is running, then refresh the page.",
      }),
    );

    return createAuthShell({
      title: "Create Account",
      description: "Join LeagueFlow to create or take part in tournaments.",
      content: errorState,
      footer: createAuthFooterLink("Already have an account?", "Log in", "/login"),
    });
  }
}
