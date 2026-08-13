# What is LeagueFlow?

**LeagueFlow** is a web application that helps organizers manage football tournaments from start to finish. It provides all the essential tools required to organize, manage, and track an entire tournament without relying on multiple applications.

From creating tournaments and managing teams to scheduling matches, recording results, tracking player statistics, and engaging the community, LeagueFlow centralizes every aspect of tournament management in one place.

The goal is to make tournament management simple, organized, and enjoyable for organizers, players, coaches, and fans alike.

---

# Features

## User Types

LeagueFlow has two levels of user roles.

- Global Roles
- Tournament Roles

### Global Roles

These roles apply throughout the application.

- **Admin** - Has complete control over the platform.
- **User** - Any registered user.

### Tournament Roles

A user can have different roles in different tournaments.

- Organizer
- Coach
- Player
- Viewer

For example, the same user can be:

- Organizer in Tournament A
- Coach in Tournament B
- Player in Tournament C
- Viewer in Tournament D

---

## User Authentication

- Create an account.
- Secure login and logout.
- Edit personal profile.
- Change password.

---

## Dashboard

Every user has a personalized dashboard displaying:

- Tournament overview
- Upcoming matches
- Recent match results
- Latest tournament announcements
- Random motivational football quote on every visit

---

## Tournament Management

Registered users can:

- Create tournaments.
- Become the Organizer automatically after creating a tournament.
- Edit tournament information.
- Delete tournaments.
- Invite additional organizers.

Each tournament stores information such as:

- Tournament name
- Description
- Logo
- Location
- Start date
- End date
- Tournament status (Upcoming, Ongoing, Finished)

---

## Tournament Membership

Users can:

- Browse public tournaments.
- Search tournaments.
- Send join requests.
- Cancel pending requests.
- Leave a tournament.

Organizers can:

- Accept or reject join requests.
- Remove members.
- Assign tournament roles.
- Promote members to Organizer.

---

## Team Management

Organizers can:

- Create teams.
- Edit team information.
- Delete teams.
- Assign coaches.
- Remove coaches.

Coaches can:

- Add tournament players to their team.
- Remove players from their team.
- Manage only their assigned team.

Players can:

- Join a team.
- Leave their current team.
- Switch teams within the tournament (subject to organizer or coach approval).

Each team stores:

- Team name
- Coach
- Players

---

## Match Management

Organizers can:

- Create fixtures.
- Record scores.
- Edit match results.

Each match contains:

- Home team
- Away team
- Match date
- Final score
- Match status

---

## Tournament Statistics

### Team Statistics

- Matches Played
- Wins
- Draws
- Losses
- Goals Scored
- Goals Conceded
- Goal Difference
- Points
- Position

### Player Statistics

- Matches Played
- Goals
- Assists
- Yellow Cards
- Red Cards

---

## Achievement System

Players can unlock achievement badges based on their performance.

Examples include:

- Hat Trick Hero
- Goal Machine
- Playmaker
- Iron Wall
- Champion
- Goat
- Fair Play
- Top Scorer

Achievements remain permanently attached to the player's profile.

---

## XP & Leveling System

Players earn Experience Points (XP) by participating in tournaments.

XP can be earned through:

- Playing matches
- Scoring goals
- Assisting goals
- Winning matches
- Winning tournaments
- Unlocking achievements

As XP increases, players level up and display their level on their profile.

This system is designed to encourage active participation and make tournaments more engaging.

---

## Football Quotes

The application displays a random motivational football quote on the dashboard whenever a user logs in or refreshes the page.

Example:

> "Success is no accident. It is hard work, perseverance, learning, sacrifice, and love of what you are doing."
>

---

## Notifications

Users receive notifications when:

- A join request is accepted or rejected.
- They are assigned a new role.
- They are added to a team.
- They are removed from a team.
- A match is scheduled.
- A match result is published.
- A tournament announcement is posted.

---

## Permissions

### Admin

- Manage all users.
- Ban or delete users.
- Manage all tournaments.
- Ban or delete tournaments.
- View platform statistics.

---

### Organizer

- Create, edit, and delete tournaments.
- Accept or reject join requests.
- Add or remove tournament members.
- Assign tournament roles.
- Promote another member to Organizer.
- Create, edit, and delete teams.
- Assign or remove coaches.
- Schedule matches.
- Record match results.
- Update tournament statistics.
- Publish tournament announcements.

---

### Coach

- Manage only their assigned team.
- Add tournament players to their team.
- Remove players from their team.
- View team statistics.

---

### Player

- View tournament information.
- Join or leave teams.
- Leave tournaments.
- View personal statistics.
- Earn XP.
- Unlock achievements.

---

### Viewer

- View tournament details.
- View teams.
- View fixtures.
- View standings.
- View match results.
- View player statistics.
- View team statistics.

---

# Database Design (What Things to Store)

*(To be documented.)*

---

# Frontend Design (User Flow)

*(To be documented.)*

---

# Backend Design (Connection Between Frontend and Database)

*(To be documented.)*
