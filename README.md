# LeagueFlow

LeagueFlow is a web application for organizing and running football tournaments — creating tournaments, managing join requests and rosters, building teams, scheduling fixtures, recording results, tracking standings, and handing out end-of-tournament awards — all from one place.

Built as a database management systems course project (CSE311, NSU) with a deliberately minimal stack: vanilla TypeScript on the frontend, plain PHP on the backend, no frameworks on either side.

---

## Tech Stack

| Layer    | Technology                                   |
| -------- | --------------------------------------------- |
| Frontend | HTML, TypeScript (strict, no framework), Tailwind CSS, GSAP |
| Backend  | PHP (no framework, no Composer dependencies)  |
| Database | MySQL / MariaDB                               |

The frontend is a single-page app with a small hand-written client-side router. The backend follows a Model → Service → Controller layering with a minimal PSR-4-style autoloader and a hand-written route table — no framework overhead, just enough structure to stay maintainable.

---

## Features

### Authentication
Sign up, log in, log out. Sessions are cookie-based on the backend.

### Home Dashboard
A personalized landing page showing upcoming matches, recent results, and a random motivational football quote on every visit.

### Tournaments
- Browse and search public tournaments, with district filtering.
- Create a tournament (the creator automatically becomes its Organizer).
- View full tournament details.

### Join Requests & Members
- Users send join requests to a tournament; Organizers accept or reject them.
- Members can cancel a pending request or leave a tournament.
- Organizers can assign tournament roles (Organizer, Coach, Player, Viewer), promote another member to Organizer, and remove members.

### Teams
- Organizers create, rename, and delete teams, and assign or remove a coach.
- Coaches add or remove players on their assigned team, drawing from the tournament's roster.

### Fixtures & Match Scores
- Organizers schedule matches (venue, date, time, opposing teams).
- Recording or editing a result updates the two teams' win/draw/loss record and score automatically — including correctly reversing an old result before applying a new one, so edits never double-count.

### Standings
Live-computed team rankings per tournament — points, wins/draws/losses, goal difference, and goals scored — with standard football tie-break ordering.

### Awards
Organizers can name a champion, runner-up, Golden Boot winner, and Golden Gloves winner for a finished tournament.

### Notifications
Users are notified when their role changes, when a join request is accepted or rejected, and other tournament-membership events. A bell icon in the header shows the unread count.

### Admin Panel
Platform admins (flagged per-account) get a dedicated `/admin` page with:
- Platform-wide stats (users, tournaments, teams, matches, completed matches).
- A user list with ban/unban and delete actions.
- A tournament list with ban/unban and delete actions — banned tournaments disappear from public Browse but stay reachable by direct link.
- Banned users are rejected at login and signed out automatically if banned while their session is still active.

---

## User Roles

**Global roles** — apply across the whole platform:
- **Admin** — full platform control (see Admin Panel above).
- **User** — any registered account.

**Tournament roles** — scoped to a single tournament, so the same person can hold a different role in each one:
- **Organizer** — manages the tournament: members, roles, teams, fixtures, results, awards.
- **Coach** — manages their assigned team's roster.
- **Player** — participates; can join/leave teams.
- **Viewer** — read-only access to tournament details, teams, fixtures, and standings.

---

## Project Structure

```
backend/
  bootstrap/        Autoloader
  database/
    migrations/      Schema, applied in order
    seeds/            Reference data (districts, quotes, tournament roles)
  public/            HTTP entry point (index.php)
  src/
    Config/          Env loading, DB connection
    Controllers/      Thin HTTP layer — parses input, calls a Service, returns JSON
    Core/             Request/Response/Router, RequireAuth, typed exceptions
    Models/           Raw PDO queries, one class per table/entity
    Routes/           Central route table
    Services/         Validation and business rules
    Utils/            Shared helpers (e.g. the Validator)

frontend/
  src/
    components/       Reusable UI (ui/) and layout (layout/) building blocks
    design/            /design — a live showcase of every UI component and design token
    pages/             One folder per feature area
    router/            Client-side SPA router
    services/          Typed fetch wrappers, one per API resource
    state/             Client-side session state
    styles/            Design tokens and global CSS
    types/             Shared TypeScript interfaces
    utils/             Formatting, animation, and other small helpers
```

---

## Getting Started

**Prerequisites:** PHP 8.1+, MySQL/MariaDB, Node.js 18+.

**1. Database**
```bash
mysql -u root -e "CREATE DATABASE leagueflow"
mysql -u root leagueflow < backend/database/migrations/001_init_tables.sql
mysql -u root leagueflow < backend/database/migrations/002_add_banned_columns.sql
mysql -u root leagueflow < backend/database/seeds/001_districts.sql
mysql -u root leagueflow < backend/database/seeds/002_quotes.sql
mysql -u root leagueflow < backend/database/seeds/003_roles.sql
```

**For a demo on another machine**, skip the steps above and run [`backend/database/leagueflow_demo.sql`](backend/database/leagueflow_demo.sql) instead — one file that creates the database, every table, and a large realistic dataset (56 users, 6 tournaments, 24 teams, full rosters, fixtures, standings, awards, notifications) in a single pass:
```bash
mysql -u root < backend/database/leagueflow_demo.sql
```
Every demo account's password is `password`; email is `[first_name]@gmail.com` (e.g. `rahim@gmail.com`); `admin@gmail.com` has platform admin access. The file is safe to re-run any time — it wipes and reloads the same demo dataset instead of erroring or duplicating rows.

**2. Backend**
```bash
cp backend/.env.example backend/.env   # fill in your DB credentials
php -S localhost:8010 -t backend/public
```

**3. Frontend**
```bash
cd frontend
npm install
npm run dev
```

The dev server proxies `/api` requests to `http://localhost:8010` — see `frontend/vite.config.ts` if you need to run the backend on a different port.

**Design system:** visit `/design` to see every component and design token in one place.
