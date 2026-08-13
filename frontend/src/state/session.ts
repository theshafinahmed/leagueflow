import { fetchCurrentUser } from "@/services/auth";
import type { User } from "@/types/user";

/** `undefined` = not fetched yet this page load. */
let cachedUser: User | null | undefined;
let pending: Promise<User | null> | null = null;

/** Returns the logged-in user (or null), fetching once and caching after that. */
export function getSession(): Promise<User | null> {
  if (cachedUser !== undefined) return Promise.resolve(cachedUser);
  if (pending) return pending;

  pending = fetchCurrentUser()
    .then((user) => {
      cachedUser = user;
      return user;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

/** Call right after login/register/logout so the cache doesn't go stale. */
export function setSession(user: User | null): void {
  cachedUser = user;
}
