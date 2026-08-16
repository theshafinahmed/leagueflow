<?php

declare(strict_types=1);

/**
 * Generates backend/database/leagueflow_demo.sql — a single, self-contained,
 * re-runnable SQL file: full schema + a large realistic demo dataset, for
 * moving LeagueFlow to another machine for a demo.
 */

$PASSWORD_HASH = '$2y$10$W9mnQff9CbmQ6TlWeEu5j.40FEnZ8jYSlwIHpaKAF6AQuNYLg7lJ2'; // bcrypt("password")

function q(string $value): string
{
    return "'" . str_replace("'", "''", $value) . "'";
}

function nq(?int $value): string
{
    return $value === null ? 'NULL' : (string) $value;
}

// ---------------------------------------------------------------------------
// Reference data (must match backend/database/seeds exactly — IDs are relied on)
// ---------------------------------------------------------------------------

$districts = [
    1 => 'Bagerhat', 2 => 'Bandarban', 3 => 'Barguna', 4 => 'Barisal', 5 => 'Bhola',
    6 => 'Bogra', 7 => 'Brahmanbaria', 8 => 'Chandpur', 9 => 'Chapainawabganj', 10 => 'Chittagong',
    11 => 'Chuadanga', 12 => 'Comilla', 13 => "Cox's Bazar", 14 => 'Dhaka', 15 => 'Dinajpur',
    16 => 'Faridpur', 17 => 'Feni', 18 => 'Gaibandha', 19 => 'Gazipur', 20 => 'Gopalganj',
    21 => 'Habiganj', 22 => 'Jamalpur', 23 => 'Jessore', 24 => 'Jhalokati', 25 => 'Jhenaidah',
    26 => 'Joypurhat', 27 => 'Khagrachhari', 28 => 'Khulna', 29 => 'Kishoreganj', 30 => 'Kurigram',
    31 => 'Kushtia', 32 => 'Lakshmipur', 33 => 'Lalmonirhat', 34 => 'Madaripur', 35 => 'Magura',
    36 => 'Manikganj', 37 => 'Meherpur', 38 => 'Moulvibazar', 39 => 'Munshiganj', 40 => 'Mymensingh',
    41 => 'Naogaon', 42 => 'Narail', 43 => 'Narayanganj', 44 => 'Narsingdi', 45 => 'Natore',
    46 => 'Netrokona', 47 => 'Nilphamari', 48 => 'Noakhali', 49 => 'Pabna', 50 => 'Panchagarh',
    51 => 'Patuakhali', 52 => 'Pirojpur', 53 => 'Rajbari', 54 => 'Rajshahi', 55 => 'Rangamati',
    56 => 'Rangpur', 57 => 'Satkhira', 58 => 'Shariatpur', 59 => 'Sherpur', 60 => 'Sirajganj',
    61 => 'Sunamganj', 62 => 'Sylhet', 63 => 'Tangail', 64 => 'Thakurgaon',
];

$roles = [1 => 'Organizer', 2 => 'Coach', 3 => 'Player', 4 => 'Viewer'];

$quotes = [
    ['Football is a simple game based on the giving and taking of passes, of controlling the ball and of making yourself available to receive a pass.', 'Johan Cruyff'],
    ['Some people believe football is a matter of life and death. I am very disappointed with that attitude. I can assure you it is much more serious than that.', 'Bill Shankly'],
    ['Talent without working hard is nothing.', 'Cristiano Ronaldo'],
    ['I start early and I stay late, day after day, year after year. It took me 17 years and 114 days to become an overnight success.', 'Lionel Messi'],
    ['Football is like chess, only without the dice.', 'Lukas Podolski'],
    ['You have to fight to reach your dream. You have to sacrifice and work hard for it.', 'Lionel Messi'],
    ['Champions keep playing until they get it right.', 'Pele'],
    ['Everything is practice.', 'Pele'],
    ['The dream is not just to win, but to win playing well, to win while playing good football.', 'Pep Guardiola'],
    ['If you think you are too small to make a difference, try sleeping in a closed room with a mosquito.', 'Zinedine Zidane'],
    ['Winning is not everything, but wanting to win is.', 'Vince Lombardi'],
    ['It is amazing how much can be accomplished if no one cares who gets the credit.', 'Franz Beckenbauer'],
    ['First win the battle, and then win the war.', 'Alex Ferguson'],
    ['You were born to be a player. You were designed by God to play football.', 'Diego Maradona'],
    ['Football is a matter of the utmost importance.', 'Arrigo Sacchi'],
    ['Every disadvantage has its advantage.', 'Johan Cruyff'],
    ['Class is permanent. Form is temporary.', 'Sir Bobby Robson'],
    ['It is not the size of the dog in the fight, it is the size of the fight in the dog.', 'Anonymous'],
    ['The more difficult the victory, the greater the happiness in winning.', 'Pele'],
];

// ---------------------------------------------------------------------------
// Users — id 1 is the admin; ids 2..N are regular demo users.
// Email = strtolower(first_name) . "@gmail.com" (all unique first names).
// ---------------------------------------------------------------------------

$firstNames = [
    'Rahim', 'Karim', 'Salma', 'Nusrat', 'Tanvir', 'Farhan', 'Imran', 'Rakib', 'Shanto', 'Mehedi',
    'Arif', 'Nayeem', 'Sabbir', 'Riyad', 'Mashrafe', 'Tamim', 'Shakib', 'Mustafiz', 'Litton', 'Mahmudullah',
    'Soumya', 'Afif', 'Mosaddek', 'Nasum', 'Taskin', 'Ebadot', 'Hasan', 'Shoriful', 'Yasir', 'Parvez',
    'Anamul', 'Zakir', 'Enamul', 'Rubel', 'Nasir', 'Mominul', 'Shadman', 'Saif', 'Marshall', 'Jaker',
    'Towhid', 'Rishad', 'Tanzim', 'Hridoy', 'Aminul', 'Farzana', 'Sultana', 'Ayesha', 'Tania', 'Moushumi',
    'Rima', 'Nadia', 'Shirin', 'Bristy', 'Labonno',
];
$lastNames = ['Ahmed', 'Islam', 'Hossain', 'Rahman', 'Chowdhury', 'Khan', 'Akter', 'Uddin', 'Hasan', 'Alam'];
$demoDistricts = [14, 10, 62, 28, 54, 4, 56, 40, 12, 13, 19, 43, 6, 23, 63]; // a realistic spread, not all 64

$users = [];
$users[1] = ['first' => 'Admin', 'last' => 'Account', 'age' => 30, 'district' => 14, 'admin' => 1, 'email' => 'admin@gmail.com', 'created' => '2025-01-05 09:00:00'];

$id = 2;
$createdBase = strtotime('2025-02-01');
foreach ($firstNames as $i => $first) {
    $last = $lastNames[$i % count($lastNames)];
    $age = 18 + (($i * 7) % 24); // 18..41
    $district = $demoDistricts[$i % count($demoDistricts)];
    $created = date('Y-m-d H:i:s', $createdBase + $i * 86400 * 3);
    $users[$id] = [
        'first' => $first, 'last' => $last, 'age' => $age, 'district' => $district, 'admin' => 0,
        'email' => strtolower($first) . '@gmail.com', 'created' => $created,
    ];
    $id++;
}
$lastUserId = $id - 1;

// ---------------------------------------------------------------------------
// Tournaments
// ---------------------------------------------------------------------------

$today = strtotime('2026-08-16'); // matches the environment's "current date"

$tournamentDefs = [
    // id, name, district, start_date, kind (finished|ongoing|upcoming), organizerUserId
    ['name' => 'Dhaka Metro Cup 2025',        'district' => 14, 'start' => '2025-03-10', 'kind' => 'finished', 'organizer' => 2],
    ['name' => 'Chittagong Coastal League',    'district' => 10, 'start' => '2025-05-15', 'kind' => 'finished', 'organizer' => 6],
    ['name' => 'Sylhet Hills Championship',    'district' => 62, 'start' => '2026-06-01', 'kind' => 'ongoing',  'organizer' => 10],
    ['name' => 'Khulna River Cup',             'district' => 28, 'start' => '2026-07-01', 'kind' => 'ongoing',  'organizer' => 14],
    ['name' => 'Rajshahi Summer Cup',          'district' => 54, 'start' => '2026-09-20', 'kind' => 'upcoming', 'organizer' => 18],
    ['name' => 'Barisal Delta Trophy',         'district' => 4,  'start' => '2026-10-05', 'kind' => 'upcoming', 'organizer' => 22],
];

$teamNamePool = [
    'Riverside FC', 'Northgate United', 'Lakeside Rovers', 'Ironclad FC', 'Falcons SC', 'Thunder United',
    'Metro Stars', 'Delta Warriors', 'Coastal Kings', 'Highland Rangers', 'Sunrise FC', 'Victory Athletic',
    'Phoenix United', 'Titans FC', 'Eagles SC', 'Crimson Wolves', 'Blue Sharks', 'Green Valley FC',
    'Silver Strikers', 'Golden Eagles', 'Royal Panthers', 'Storm Riders', 'Iron Lions', 'Urban Legends',
];

$venuePool = [
    'Central District Stadium', 'Community Sports Ground', 'Riverside Arena', 'Municipal Football Field',
    'Green Park Turf', 'Lakeside Grounds',
];

// A pool of userIds to draw members from, rotated per tournament so the same
// pool of 55 users plausibly fills six tournaments' worth of rosters.
$memberPool = range(2, $lastUserId);

$tournaments = [];
$teams = [];       // teamId => [...]
$members = [];     // [userId, tournamentId, roleId]
$players = [];     // playerRowId => [team_id, player_id(userId), jersey_no, goal, assist, yellow, red]
$matches = [];      // matchId => [...]
$joinRequests = []; // requestId => [...]
$notifications = []; // notifId => [...]
$achievements = [];  // tournamentId => [...]

$teamId = 1;
$playerRowId = 1;
$matchId = 1;
$memberCursor = 0;
$requestId = 1;
$notifId = 1;

function nextFromPool(array $pool, int &$cursor): int
{
    $value = $pool[$cursor % count($pool)];
    $cursor++;
    return $value;
}

foreach ($tournamentDefs as $tIndex => $def) {
    $tournamentId = $tIndex + 1;
    $tournaments[$tournamentId] = $def;

    // Organizer is always a member first.
    $members[] = [$def['organizer'], $tournamentId, 1];

    // 4 teams per tournament, each with a distinct coach and a 6-player roster.
    $tournamentTeamIds = [];
    for ($t = 0; $t < 4; $t++) {
        $name = $teamNamePool[($tIndex * 4 + $t) % count($teamNamePool)];
        $coachUserId = nextFromPool($memberPool, $memberCursor);
        if ($coachUserId === $def['organizer']) {
            $coachUserId = nextFromPool($memberPool, $memberCursor);
        }
        $members[] = [$coachUserId, $tournamentId, 2];

        $teams[$teamId] = ['tournament' => $tournamentId, 'name' => $name, 'coach' => $coachUserId, 'win' => 0, 'lose' => 0, 'draw' => 0, 'score' => 0];
        $tournamentTeamIds[] = $teamId;

        for ($p = 0; $p < 6; $p++) {
            $playerUserId = nextFromPool($memberPool, $memberCursor);
            $members[] = [$playerUserId, $tournamentId, 3];
            $players[$playerRowId] = [
                'team' => $teamId,
                'user' => $playerUserId,
                'jersey' => $p + 1,
                'goal' => ($p * 3 + $t) % 6,
                'assist' => ($p * 2 + $t) % 4,
                'yellow' => ($p + $t) % 3 === 0 ? 1 : 0,
                'red' => 0,
            ];
            $playerRowId++;
        }

        $teamId++;
    }

    // One or two Viewers watching this tournament.
    $members[] = [nextFromPool($memberPool, $memberCursor), $tournamentId, 4];
    if ($tIndex % 2 === 0) {
        $members[] = [nextFromPool($memberPool, $memberCursor), $tournamentId, 4];
    }

    // Round-robin fixtures among the 4 teams (6 matches).
    $pairs = [];
    for ($a = 0; $a < 4; $a++) {
        for ($b = $a + 1; $b < 4; $b++) {
            $pairs[] = [$tournamentTeamIds[$a], $tournamentTeamIds[$b]];
        }
    }

    $completedCount = match ($def['kind']) {
        'finished' => 6,
        'ongoing' => 3,
        'upcoming' => 0,
    };

    $startTs = strtotime($def['start']);
    foreach ($pairs as $pIndex => [$team1, $team2]) {
        $isCompleted = $pIndex < $completedCount;
        $venue = $venuePool[($tIndex + $pIndex) % count($venuePool)];

        if ($isCompleted) {
            $matchDate = date('Y-m-d', $startTs + $pIndex * 7 * 86400);
            // Deterministic, varied scoreline.
            $g1 = ($pIndex * 2 + $tIndex) % 5;
            $g2 = ($pIndex * 3 + $tIndex + 1) % 4;
            $status = 'completed';

            if ($g1 > $g2) {
                $teams[$team1]['win']++; $teams[$team1]['score'] += 3;
                $teams[$team2]['lose']++;
            } elseif ($g1 < $g2) {
                $teams[$team2]['win']++; $teams[$team2]['score'] += 3;
                $teams[$team1]['lose']++;
            } else {
                $teams[$team1]['draw']++; $teams[$team1]['score'] += 1;
                $teams[$team2]['draw']++; $teams[$team2]['score'] += 1;
            }
        } else {
            // Scheduled — dated after "today" for ongoing/upcoming tournaments.
            $daysAhead = 7 + $pIndex * 7;
            $matchDate = date('Y-m-d', $today + $daysAhead * 86400);
            $g1 = 0;
            $g2 = 0;
            $status = 'scheduled';
        }

        $matches[$matchId] = [
            'tournament' => $tournamentId, 'venue' => $venue, 'team1' => $team1, 'team2' => $team2,
            'g1' => $g1, 'g2' => $g2, 'date' => $matchDate, 'time' => sprintf('%02d:00:00', 15 + ($pIndex % 3) * 2),
            'status' => $status,
        ];
        $matchId++;
    }

    // Awards for finished tournaments — champion/runner-up by points, then a
    // Golden Boot / Golden Gloves pick from that tournament's Player members.
    if ($def['kind'] === 'finished') {
        $ranked = $tournamentTeamIds;
        usort($ranked, fn ($a, $b) => $teams[$b]['score'] <=> $teams[$a]['score']);

        $tournamentPlayers = array_values(array_filter($players, fn ($p) => in_array($p['team'], $tournamentTeamIds, true)));
        $goldenBoot = $tournamentPlayers[0]['user'] ?? null;
        $goldenGloves = $tournamentPlayers[1]['user'] ?? null;

        $achievements[$tournamentId] = [
            'first' => $ranked[0], 'second' => $ranked[1],
            'boot' => $goldenBoot, 'gloves' => $goldenGloves,
        ];

        $notifications[] = [$def['organizer'], 'tournament_finished', "\"{$def['name']}\" has finished — check the Awards tab to see who took home the trophies.", 1, $def['start']];
    }

    // A few join requests for realism — pending ones on the not-yet-finished
    // tournaments, plus one rejected and one cancelled for variety.
    if ($def['kind'] !== 'finished') {
        for ($r = 0; $r < 2; $r++) {
            $applicant = nextFromPool($memberPool, $memberCursor);
            $joinRequests[$requestId] = [
                'tournament' => $tournamentId, 'user' => $applicant, 'role' => 3,
                'message' => 'Excited to join and play this season!', 'status' => 'pending',
                'created' => date('Y-m-d H:i:s', $today - 2 * 86400),
            ];
            $requestId++;
        }
    }
    if ($tIndex === 2) {
        $applicant = nextFromPool($memberPool, $memberCursor);
        $joinRequests[$requestId] = [
            'tournament' => $tournamentId, 'user' => $applicant, 'role' => 4,
            'message' => null, 'status' => 'rejected', 'created' => date('Y-m-d H:i:s', $today - 10 * 86400),
        ];
        $requestId++;
        $notifications[] = [$applicant, 'join_rejected', "Your request to join \"{$def['name']}\" was declined.", 0, date('Y-m-d H:i:s', $today - 9 * 86400)];
    }
    if ($tIndex === 3) {
        $applicant = nextFromPool($memberPool, $memberCursor);
        $joinRequests[$requestId] = [
            'tournament' => $tournamentId, 'user' => $applicant, 'role' => 3,
            'message' => 'Can I play as a striker?', 'status' => 'cancelled',
            'created' => date('Y-m-d H:i:s', $today - 5 * 86400),
        ];
        $requestId++;
    }

    // Role-assignment / team notifications for a handful of this tournament's members.
    $sampleMembers = array_slice($members, -6, 6);
    foreach ($sampleMembers as [$uid, $tid, $roleId]) {
        if ($tid !== $tournamentId) {
            continue;
        }
        $notifications[] = [$uid, 'role_assigned', "Your role in \"{$def['name']}\" was set to {$roles[$roleId]}.", (bool) rand(0, 1), date('Y-m-d H:i:s', strtotime($def['start']) - 3 * 86400)];
    }
}

// ---------------------------------------------------------------------------
// Render SQL
// ---------------------------------------------------------------------------

$sql = [];
$sql[] = <<<SQL
-- =============================================================================
-- LeagueFlow — full database bundle (schema + demo dataset)
-- =============================================================================
-- One file: creates the database and every table if they don't already
-- exist, then wipes and reloads a large, internally-consistent demo dataset.
--
-- Safe to run over and over — CREATE TABLE IF NOT EXISTS means it never
-- errors on a fresh database, and every data table is TRUNCATEd immediately
-- before it's repopulated, so re-running always lands on the exact same
-- clean demo state instead of erroring on duplicate keys or piling up
-- duplicate rows.
--
-- Every demo account shares the password: password
-- Every demo account's email is: [first_name]@gmail.com (all lowercase)
-- The platform admin account is: admin@gmail.com
--
-- Usage:
--   mysql -u root < leagueflow_demo.sql
--
-- Generated by backend/database/generate_seed.php — regenerate rather than
-- hand-edit if the schema or demo dataset needs to change.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `leagueflow`
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `leagueflow`;

-- -----------------------------------------------------------------------------
-- Schema
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `districts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `first_name` VARCHAR(255) NOT NULL,
    `last_name` VARCHAR(255) NOT NULL,
    `age` INT NOT NULL,
    `district_id` INT NOT NULL,
    `admin` BOOLEAN NOT NULL DEFAULT false,
    `banned` BOOLEAN NOT NULL DEFAULT false,
    `email` VARCHAR(255) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`district_id`) REFERENCES districts (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS `tournaments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `district_id` INT NOT NULL,
    `start_date` DATE NOT NULL,
    `banned` BOOLEAN NOT NULL DEFAULT false,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`district_id`) REFERENCES districts (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `role` VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS `members` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `tournament_id` INT NOT NULL,
    `role_id` INT NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`role_id`) REFERENCES roles (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS `teams` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `coach_id` INT,
    `win` INT NOT NULL DEFAULT 0,
    `lose` INT NOT NULL DEFAULT 0,
    `draw` INT NOT NULL DEFAULT 0,
    `score` FLOAT NOT NULL DEFAULT 0,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`coach_id`) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `players` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `team_id` INT NOT NULL,
    `player_id` INT NOT NULL,
    `jersey_no` INT NOT NULL,
    `goal` INT NOT NULL DEFAULT 0,
    `assist` INT NOT NULL DEFAULT 0,
    `yellow_card` INT NOT NULL DEFAULT 0,
    `red_card` INT NOT NULL DEFAULT 0,
    `score` FLOAT NOT NULL DEFAULT 0,
    FOREIGN KEY (`team_id`) REFERENCES teams (id) ON DELETE CASCADE,
    FOREIGN KEY (`player_id`) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `matches` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `venue` VARCHAR(255) NOT NULL,
    `team_1_id` INT NOT NULL,
    `team_2_id` INT NOT NULL,
    `team_1_goal` INT NOT NULL DEFAULT 0,
    `team_2_goal` INT NOT NULL DEFAULT 0,
    `date` DATE NOT NULL,
    `time` TIME NOT NULL,
    `status` ENUM('scheduled', 'ongoing', 'completed', 'postponed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_1_id`) REFERENCES teams (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_2_id`) REFERENCES teams (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `join_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `role_id` INT NOT NULL,
    `message` VARCHAR(255),
    `status` ENUM('accepted', 'rejected', 'pending', 'cancelled') NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (`role_id`) REFERENCES roles (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS `achievements` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `first_place_team_id` INT,
    `second_place_team_id` INT,
    `golden_boot_winner_id` INT,
    `golden_gloves_winner_id` INT,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`first_place_team_id`) REFERENCES teams (id) ON DELETE SET NULL,
    FOREIGN KEY (`second_place_team_id`) REFERENCES teams (id) ON DELETE SET NULL,
    FOREIGN KEY (`golden_boot_winner_id`) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (`golden_gloves_winner_id`) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `type` VARCHAR(100),
    `content` TEXT,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `quotes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `text` TEXT NOT NULL,
    `author` VARCHAR(255)
);

-- -----------------------------------------------------------------------------
-- Demo data — wipe first so this file is safe to re-run any number of times.
-- -----------------------------------------------------------------------------

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `achievements`;
TRUNCATE TABLE `join_requests`;
TRUNCATE TABLE `matches`;
TRUNCATE TABLE `players`;
TRUNCATE TABLE `teams`;
TRUNCATE TABLE `members`;
TRUNCATE TABLE `tournaments`;
TRUNCATE TABLE `users`;
TRUNCATE TABLE `quotes`;
TRUNCATE TABLE `roles`;
TRUNCATE TABLE `districts`;

SQL;

// Districts
$sql[] = "-- Districts (all 64)\nINSERT INTO `districts` (`id`, `name`) VALUES";
$rows = [];
foreach ($districts as $did => $name) {
    $rows[] = "    ({$did}, " . q($name) . ")";
}
$sql[] = implode(",\n", $rows) . ';';

// Roles
$sql[] = "\n-- Tournament-scoped roles\nINSERT INTO `roles` (`id`, `role`) VALUES";
$rows = [];
foreach ($roles as $rid => $name) {
    $rows[] = "    ({$rid}, " . q($name) . ")";
}
$sql[] = implode(",\n", $rows) . ';';

// Quotes
$sql[] = "\n-- Motivational quotes shown on the dashboard\nINSERT INTO `quotes` (`id`, `text`, `author`) VALUES";
$rows = [];
foreach ($quotes as $i => [$text, $author]) {
    $rows[] = '    (' . ($i + 1) . ', ' . q($text) . ', ' . q($author) . ')';
}
$sql[] = implode(",\n", $rows) . ';';

// Users
$sql[] = "\n-- Users — every account's password is \"password\"; email is [first_name]@gmail.com\nINSERT INTO `users` (`id`, `first_name`, `last_name`, `age`, `district_id`, `admin`, `banned`, `email`, `password`, `created_at`, `updated_at`) VALUES";
$rows = [];
foreach ($users as $uid => $u) {
    $rows[] = "    ({$uid}, " . q($u['first']) . ', ' . q($u['last']) . ", {$u['age']}, {$u['district']}, {$u['admin']}, 0, "
        . q($u['email']) . ', ' . q($PASSWORD_HASH) . ', ' . q($u['created']) . ', ' . q($u['created']) . ')';
}
$sql[] = implode(",\n", $rows) . ';';

// Tournaments
$sql[] = "\n-- Tournaments — a mix of finished, ongoing, and upcoming\nINSERT INTO `tournaments` (`id`, `name`, `district_id`, `start_date`, `banned`, `created_at`, `updated_at`) VALUES";
$rows = [];
foreach ($tournaments as $tid => $t) {
    $created = date('Y-m-d H:i:s', strtotime($t['start']) - 20 * 86400);
    $rows[] = "    ({$tid}, " . q($t['name']) . ", {$t['district']}, " . q($t['start']) . ', 0, ' . q($created) . ', ' . q($created) . ')';
}
$sql[] = implode(",\n", $rows) . ';';

// Members
$sql[] = "\n-- Members — organizers, coaches, players, and viewers per tournament\nINSERT INTO `members` (`user_id`, `tournament_id`, `role_id`) VALUES";
$rows = [];
foreach ($members as [$uid, $tid, $rid]) {
    $rows[] = "    ({$uid}, {$tid}, {$rid})";
}
$sql[] = implode(",\n", $rows) . ';';

// Teams
$sql[] = "\n-- Teams — 4 per tournament, with a coach and a live win/lose/draw/score record\nINSERT INTO `teams` (`id`, `tournament_id`, `name`, `coach_id`, `win`, `lose`, `draw`, `score`) VALUES";
$rows = [];
foreach ($teams as $tid => $t) {
    $rows[] = "    ({$tid}, {$t['tournament']}, " . q($t['name']) . ", {$t['coach']}, {$t['win']}, {$t['lose']}, {$t['draw']}, {$t['score']})";
}
$sql[] = implode(",\n", $rows) . ';';

// Players (rosters)
$sql[] = "\n-- Player rosters — 6 players per team\nINSERT INTO `players` (`team_id`, `player_id`, `jersey_no`, `goal`, `assist`, `yellow_card`, `red_card`) VALUES";
$rows = [];
foreach ($players as $p) {
    $rows[] = "    ({$p['team']}, {$p['user']}, {$p['jersey']}, {$p['goal']}, {$p['assist']}, {$p['yellow']}, {$p['red']})";
}
$sql[] = implode(",\n", $rows) . ';';

// Matches
$sql[] = "\n-- Fixtures — round-robin per tournament; completed ones already have scores\nINSERT INTO `matches` (`tournament_id`, `venue`, `team_1_id`, `team_2_id`, `team_1_goal`, `team_2_goal`, `date`, `time`, `status`) VALUES";
$rows = [];
foreach ($matches as $m) {
    $rows[] = "    ({$m['tournament']}, " . q($m['venue']) . ", {$m['team1']}, {$m['team2']}, {$m['g1']}, {$m['g2']}, "
        . q($m['date']) . ', ' . q($m['time']) . ', ' . q($m['status']) . ')';
}
$sql[] = implode(",\n", $rows) . ';';

// Join requests
if ($joinRequests !== []) {
    $sql[] = "\n-- Join requests — pending, rejected, and cancelled examples\nINSERT INTO `join_requests` (`tournament_id`, `user_id`, `role_id`, `message`, `status`, `created_at`, `updated_at`) VALUES";
    $rows = [];
    foreach ($joinRequests as $r) {
        $rows[] = "    ({$r['tournament']}, {$r['user']}, {$r['role']}, " . ($r['message'] === null ? 'NULL' : q($r['message']))
            . ', ' . q($r['status']) . ', ' . q($r['created']) . ', ' . q($r['created']) . ')';
    }
    $sql[] = implode(",\n", $rows) . ';';
}

// Achievements
if ($achievements !== []) {
    $sql[] = "\n-- Awards for finished tournaments\nINSERT INTO `achievements` (`tournament_id`, `first_place_team_id`, `second_place_team_id`, `golden_boot_winner_id`, `golden_gloves_winner_id`) VALUES";
    $rows = [];
    foreach ($achievements as $tid => $a) {
        $rows[] = "    ({$tid}, {$a['first']}, {$a['second']}, " . nq($a['boot']) . ', ' . nq($a['gloves']) . ')';
    }
    $sql[] = implode(",\n", $rows) . ';';
}

// Notifications
if ($notifications !== []) {
    $sql[] = "\n-- Notifications\nINSERT INTO `notifications` (`user_id`, `type`, `content`, `is_read`, `created_at`) VALUES";
    $rows = [];
    foreach ($notifications as $n) {
        [$uid, $type, $content, $isRead, $created] = $n;
        $rows[] = "    ({$uid}, " . q($type) . ', ' . q($content) . ', ' . ($isRead ? 1 : 0) . ', ' . q($created) . ')';
    }
    $sql[] = implode(",\n", $rows) . ';';
}

$sql[] = "\nSET FOREIGN_KEY_CHECKS = 1;\n";

$userCount = count($users);
$tournamentCount = count($tournaments);
$teamCount = count($teams);
$playerCount = count($players);
$matchCount = count($matches);
$sql[] = "-- Summary: {$userCount} users, {$tournamentCount} tournaments, {$teamCount} teams, {$playerCount} rostered players, {$matchCount} matches.\n";

file_put_contents(__DIR__ . '/leagueflow_demo.sql', implode("\n", $sql) . "\n");

echo "Generated leagueflow_demo.sql\n";
echo "Users: {$userCount}, Tournaments: {$tournamentCount}, Teams: {$teamCount}, Players: {$playerCount}, Matches: {$matchCount}, Join requests: " . count($joinRequests) . ", Notifications: " . count($notifications) . "\n";
