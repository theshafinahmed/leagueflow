# LeagueFlow — Project Overview

This document explains the whole project in plain language: what it does, how
the pieces talk to each other, and what every folder and file is for. No
prior experience with this codebase needed — if you're new here, start at
the top and read down.

---

## 1. What is this app, really?

LeagueFlow lets someone create a football tournament, invite people to join
it, sort them into teams, schedule matches, record scores, and see a live
leaderboard — all through a website. Think of it as a mini version of what a
school sports committee would use to run an inter-class tournament, except
it's all online instead of on a whiteboard.

A few concrete things a user can do:
- Sign up, log in.
- Create a tournament, or browse and request to join someone else's.
- Get accepted into a tournament with a role — **Organizer** (runs it),
  **Coach** (manages a team), **Player** (plays), or **Viewer** (just watches).
- Organizers build teams, assign coaches, schedule matches, and enter scores.
- Everyone can see live standings, awards, and get notified when something
  relevant happens to them.
- A platform **Admin** can see every user/tournament and ban or delete either.

---

## 2. The big picture: how the pieces talk to each other

Three separate things work together, and it helps to picture them as three
separate rooms in a building:

```
┌─────────────────┐        ┌─────────────────┐        ┌─────────────────┐
│   Your Browser   │  <──>  │  The Backend     │  <──>  │  The Database    │
│  (the frontend)   │  HTTP  │  (PHP, on a      │  SQL   │  (MySQL/MariaDB, │
│  HTML/CSS/TS       │ calls  │  server)         │ queries│  stores everything)│
└─────────────────┘        └─────────────────┘        └─────────────────┘
```

- **The frontend** is everything you see and click — it's just HTML, CSS,
  and TypeScript that runs *inside your browser*. It doesn't know how to
  talk to a database by itself; it only knows how to ask the backend for
  things.
- **The backend** is a PHP program that receives those requests (e.g. "give
  me the list of tournaments," "log this person in"), decides if they're
  allowed, talks to the database, and sends an answer back as data (JSON).
- **The database** is where everything actually lives permanently — every
  user, tournament, team, match score. It's just organized tables of rows
  and columns, like a very structured spreadsheet.

Every time you click something in the app that needs real data (not just
switching pages), the frontend sends a request to an address starting with
`/api/...`, the backend figures out what that means, asks the database, and
sends the answer back — usually in well under a second.

---

## 3. Folder-by-folder tour

At the very top level of the project:

```
leagueflow/
  backend/       ← the PHP server: business logic + database access
  frontend/      ← the website itself: what runs in the browser
  IF/            ← a ready-to-upload deployment bundle (see IF/DEPLOY.md) — not tracked in git, it's rebuilt on demand
  CLAUDE.md      ← house rules for how this codebase should be written/extended
  README.md      ← setup instructions and a feature list
  Overview.md    ← this file
```

### 3.1 `backend/` — the PHP server

```
backend/
  public/
    index.php        ← the single "front door" every request goes through
    .htaccess         ← tells the web server to send all requests to index.php
  bootstrap/
    autoload.php      ← finds and loads the right PHP class file automatically
  src/
    Config/            ← reads settings (.env file) and connects to the database
    Core/               ← small shared building blocks (see below)
    Controllers/        ← one file per feature area; the "front desk" for each
    Services/            ← the actual business rules and logic live here
    Models/               ← the only code allowed to write raw database queries
    Routes/
      api.php             ← the master list: "this URL + this HTTP method → this Controller method"
    Utils/
      Validator.php       ← a small helper for checking that submitted data is valid
  database/
    migrations/            ← SQL files that build the database tables, in order
    seeds/                  ← SQL files that fill in fixed reference data (districts, quotes, roles)
    leagueflow_demo.sql     ← one big file: full schema + a large realistic demo dataset
    generate_seed.php       ← the PHP script that generates leagueflow_demo.sql
  .env                    ← your real local database password/settings (never shared or committed)
  .env.example            ← a template showing what .env should contain
```

**How a single request flows through this folder**, using "someone clicks
Log In" as the example:

1. The browser sends a `POST` request to `/api/auth/login` with the email
   and password.
2. Every request lands in `public/index.php` first. It starts the session,
   sets up some basic security headers, and hands the request to the Router.
3. `src/Routes/api.php` is a big list that says things like *"a POST to
   `/api/auth/login` should go to `AuthController::login`"*. It finds the
   match and calls that method.
4. **`Controllers/AuthController.php`** is deliberately thin — it just reads
   what was submitted and hands it to a Service. It doesn't contain real
   logic itself.
5. **`Services/AuthService.php`** has the actual rules: is the email
   formatted correctly? Does the password match what's stored (safely
   compared, never as plain text)? Is the account banned? This is where
   almost all the "thinking" in the backend happens.
6. **`Models/User.php`** is the only file allowed to run a raw SQL query
   against the `users` table. The Service asks the Model for data; the
   Model never makes decisions, it just fetches or saves rows.
7. The Controller sends the result back as JSON — either
   `{"user": {...}}` on success, or `{"errors": {...}}` if something was
   invalid.

This same five-step pattern (**Router → Controller → Service → Model →
back to Controller**) repeats for every single feature: tournaments, teams,
fixtures, everything. Once you understand it for login, you understand it
everywhere.

**What's inside `Core/`:**
| File | What it's for |
|---|---|
| `Router.php` | Matches an incoming URL + HTTP method to the right Controller method. |
| `Request.php` | A wrapper around the raw incoming request (reads the JSON body, URL parameters, etc). |
| `Response.php` | Sends a properly-formatted JSON reply back to the browser. |
| `RequireAuth.php` | Checks "is someone logged in?" (and, separately, "are they an admin?") — used at the top of any Controller method that needs protecting. |
| `ValidationException.php`, `NotFoundException.php`, `ForbiddenException.php` | Three specific "something went wrong" signals a Service can throw, which `Response` automatically turns into the right HTTP status code (422, 404, 403). |

**Why the database files are split up:** `migrations/` builds the empty
structure (tables and columns); `seeds/` fills in small fixed lists that the
app depends on (like the 64 districts of Bangladesh); `leagueflow_demo.sql`
is a separate, much bigger file that does both *plus* loads a full pretend
dataset — useful for demos, not something the live app depends on.

### 3.2 `frontend/` — what runs in the browser

```
frontend/
  index.html          ← the app's single HTML page (a "Single Page App")
  design.html          ← a separate page that showcases every UI component
  src/
    main.ts             ← starts the app: sets up the router and page list
    router/
      router.ts          ← a small hand-written router (no page reloads when you click around)
    pages/                ← one folder/file per screen (dashboard, tournaments, teams, admin...)
    components/
      ui/                  ← small reusable pieces: Button, Card, Modal, Table, Badge, etc.
      layout/               ← bigger shared pieces used on every page, like the header bar
      icons/                ← the hand-drawn icon set used everywhere
    services/              ← one file per backend feature; the only code allowed to call `/api/...`
    types/                 ← TypeScript's definitions of what a "User" or "Tournament" object looks like
    state/
      session.ts            ← remembers who's currently logged in
    styles/
      tokens.css             ← the design system's colors, defined once
      main.css                ← global styles + Tailwind setup
    utils/                  ← small reusable helpers (date formatting, animations, etc.)
    design/                  ← the code behind the /design showcase page
  tailwind.config.js      ← Tailwind CSS configuration (spacing, colors, shadows)
  vite.config.ts           ← configuration for Vite, the tool that runs/builds the frontend
  tsconfig.json             ← TypeScript's strictness settings
```

**How a page actually gets built**, using the Tournaments page as an
example:

1. `main.ts` has a list of routes — e.g. *"when the URL is
   `/tournaments`, run `renderBrowseTournamentsPage`."*
2. `router/router.ts` watches for clicks and URL changes, and calls the
   right render function without reloading the whole browser page (that's
   what makes it feel instant, like a real app instead of a stack of
   websites).
3. `pages/tournaments/browse.ts` builds the actual HTML elements for that
   screen — but for the *data* (the real list of tournaments), it calls a
   function from `services/tournaments.ts`.
4. `services/tournaments.ts` sends the actual `fetch()` request to
   `/api/tournaments` and returns the parsed JSON. This is the *only* place
   in the whole frontend allowed to know that URL — pages never call `fetch`
   directly.
5. Small pieces like the tournament card, the "no tournaments yet" empty
   state, or the search box are all built from the shared `components/ui/`
   building blocks instead of being written from scratch each time.

**Why `components/ui/` matters:** every button, card, badge, input, and
table in the whole app is built from the same small set of files in this
folder. That's *why* the app looks consistent everywhere — a button on the
Admin page and a button on the Login page are the exact same code, just used
in a different spot. If the design ever needs to change (say, a different
button shadow), it's changed in one file and the whole app updates.

**What `/design` is:** a separate page, only meant for development, that
shows every single component and color/spacing choice on one scrollable
page — like a catalog. It's useful for double-checking that a new component
matches everything else without having to hunt through the real app to find
an example of it.

### 3.3 `IF/` — the deployment bundle

This folder doesn't contain original code — it's a ready-to-upload copy,
built by hand-assembling the production frontend build and a copy of the
backend, meant for hosting on InfinityFree (or any similar shared PHP
host). It bundles both into the exact folder shape a host like that expects,
plus `DEPLOY.md` with step-by-step upload instructions. It's intentionally
left out of version control (see `.gitignore`) since it's just a packaged
copy of things that already exist elsewhere in the project — if the app
changes, this folder needs to be rebuilt to match.

---

## 4. A few ideas worth understanding, in plain language

**"Frontend" vs "Backend"** — the frontend is the part that runs on *your*
computer, inside your browser, after the page loads. The backend runs on a
*server* somewhere else, and your browser never sees its code — only the
answers it sends back. This split is why the backend can safely check
passwords and permissions: that code never reaches a user's browser where
they could tamper with it.

**Why routes are matched by "method + URL"** — `GET /api/tournaments`
(read the list) and `POST /api/tournaments` (create a new one) are
considered two completely different routes, even though the address looks
similar. The HTTP method (`GET`, `POST`, `PATCH`, `DELETE`) says *what kind*
of action is being requested.

**Sessions & cookies** — after logging in, the backend remembers you via a
small piece of data (a session) tied to a cookie in your browser. That's why
you don't have to log in again every time you click to a new page.

**Roles, twice over** — there are two *completely separate* kinds of role in
this app. A **global role** (Admin or regular User) applies everywhere. A
**tournament role** (Organizer/Coach/Player/Viewer) only applies *within one
specific tournament* — the same person can be an Organizer of one tournament
and just a Viewer of another.

**Why the database design matters** — every table has clear relationships:
a `member` row links one `user` to one `tournament` with one `role`; a
`match` row links to two `teams`. Nothing gets duplicated — a player's name,
for instance, only ever lives in the `users` table, and every other table
just references their ID. This is what a database course means by
"normalized" — it avoids the same fact being stored (and potentially
contradicted) in two places at once.

**The design system** — every color, spacing value, font size, and shadow
used anywhere in the app comes from one shared set of rules (see
`frontend/src/styles/tokens.css` and `tailwind.config.js`), instead of being
picked freely on each page. That's what keeps the whole app feeling like one
coherent product instead of a patchwork of differently-styled pages.

---

## 5. Where do I look if I want to...?

| I want to... | Look here |
|---|---|
| ...change what a page looks like | `frontend/src/pages/` |
| ...change a button, card, or other reusable piece | `frontend/src/components/ui/` |
| ...change a color, spacing, or shadow | `frontend/src/styles/tokens.css`, `tailwind.config.js` |
| ...see what URLs the backend responds to | `backend/src/Routes/api.php` |
| ...change a validation rule (e.g. minimum password length) | the matching `backend/src/Services/*.php` file |
| ...change what's stored about something (e.g. add a field to Team) | `backend/src/Models/`, plus a new file in `backend/database/migrations/` |
| ...see how login/permissions work | `backend/src/Services/AuthService.php`, `backend/src/Core/RequireAuth.php` |
| ...regenerate the demo dataset | `backend/database/generate_seed.php` |
| ...deploy the site somewhere | `IF/DEPLOY.md` |

---

## 6. Running it yourself

Full setup steps (installing dependencies, creating the database, starting
both servers) are in [`README.md`](README.md) — this file is about
understanding the project, that one is about running it.
