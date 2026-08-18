# Running LeagueFlow on any PC with XAMPP

This folder has everything needed to run the whole app — no internet
connection, no Node.js, no `npm install` required. Just XAMPP.

It's pre-configured to live at **`http://localhost/leagueflow/`** — a
subfolder inside `htdocs`, not `htdocs` itself — so it won't touch or
replace XAMPP's own default welcome page.

## What you need first

XAMPP installed (any recent version, with Apache + MySQL). That's it.
Download from https://www.apachefriends.org if the new PC doesn't have it.

## Steps

**1. Copy this whole folder into XAMPP's `htdocs`, and name it `leagueflow`**

Copy the entire `portable` folder (not just what's inside it) into XAMPP's
`htdocs` directory — usually `C:\xampp\htdocs` — and rename it to
`leagueflow`. You should end up with `C:\xampp\htdocs\leagueflow\index.html`,
`C:\xampp\htdocs\leagueflow\api\index.php`, and so on.

(If you'd rather use a different folder name, see "Using a different folder
name" below first — it needs one extra step.)

**2. Start Apache and MySQL**

Open the **XAMPP Control Panel** and click **Start** next to both `Apache`
and `MySQL`.

**3. Import the database**

Open `http://localhost/phpmyadmin` in your browser → **Import** tab (top
menu) → **Choose File** → pick `database/leagueflow_demo.sql` (inside this
folder) → **Go**.

This one file creates the `leagueflow_portable` database, every table, and
loads a full demo dataset — you don't need to create the database
separately first.

**4. Visit the site**

Go to **`http://localhost/leagueflow/`** in your browser (the trailing
slash matters). You should see the LeagueFlow landing page.

Log in with:
- **Email:** `admin@gmail.com`
- **Password:** `password`

(Every demo account uses the password `password`; email is
`[first_name]@gmail.com` — e.g. `rahim@gmail.com`.)

## Using a different folder name

If you don't want to call it `leagueflow`, you can rename the folder to
anything — but two files need to know the new name, since it can't be
detected automatically:

1. Open `api/.env` in a text editor and change every `/leagueflow` to
   `/your-folder-name`.
2. The page's own JavaScript/CSS files (`index.html`, `design.html`,
   `assets/`) have `/leagueflow/` baked into them and can't be edited by
   hand — ask whoever built this bundle to rebuild it with the new folder
   name (it's a one-line config change on their end).

Sticking with `leagueflow` avoids all of this.

## Already have a `leagueflow` database on this PC?

No conflict — this bundle uses a separate database named
`leagueflow_portable`, specifically so it won't touch or overwrite any
existing LeagueFlow database already on the machine (e.g. one used for
development).

## If something doesn't work

- **Blank page, or CSS/styling missing** — you're probably visiting
  `http://localhost/` instead of `http://localhost/leagueflow/`, or the
  folder isn't named `leagueflow` (see above).
- **"Database connection failed"** — MySQL isn't running in the XAMPP
  Control Panel, or the import in step 3 didn't finish. Re-open phpMyAdmin
  and check that a `leagueflow_portable` database exists with tables
  (`users`, `tournaments`, etc.) and rows in them.
- **404 on every page except the homepage** — Apache's `mod_rewrite` module
  needs to be enabled. It's on by default in XAMPP, but if it was ever
  turned off: XAMPP Control Panel → Apache → Config → `httpd.conf` → make
  sure the line `LoadModule rewrite_module modules/mod_rewrite.so` isn't
  commented out with a `#`, then restart Apache.
- **Login says "Incorrect email or password"** — the demo data didn't
  import correctly; redo step 3.

## What's in this folder

```
portable/
  index.html, design.html, assets/    ← the built website (already configured for /leagueflow/)
  api/
    index.php     ← the whole backend, entered through this one file
    .htaccess       ← routes API requests, blocks direct access to .env/app/
    .env             ← already filled in with XAMPP's standard defaults + /leagueflow
    app/              ← backend PHP source code (not directly web-accessible)
  database/
    leagueflow_demo.sql  ← full schema + demo data — import this via phpMyAdmin
  .htaccess           ← makes page refreshes/direct links work correctly
  START_HERE.md        ← this file
```

If your XAMPP's MySQL has a root password set (uncommon — XAMPP defaults to
no password), open `api/.env` in a text editor and fill in `DB_PASS`
before step 3.
