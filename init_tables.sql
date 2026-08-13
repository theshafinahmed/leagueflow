-- Active: 1785656947766@@127.0.0.1@3306
SYSTEM cls;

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
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_1_id`) REFERENCES teams (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_2_id`) REFERENCES teams (id) ON DELETE CASCADE,
);

CREATE TABLE IF NOT EXISTS `join_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `role_id` INT NOT NULL,
    `message` VARCHAR(255),
    `status` ENUM(
        'accepted',
        'rejected',
        'pending',
        'cancelled'
    ) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (`role_id`) REFERENCES roles (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS `achievements` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tournament_id` INT NOT NULL,
    `1st_team_id` INT,
    `2nd_team_id` INT,
    `golden_boot_winner_id` INT,
    `golden_gloves_winner_id` INT,
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`1st_team_id`) REFERENCES teams (id) ON DELETE SET NULL,
    FOREIGN KEY (`2nd_team_id`) REFERENCES teams (id) ON DELETE SET NULL,
    FOREIGN KEY (`golden_boot_winner_id`) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (`golden_gloves_winner_id`) REFERENCES users (id) ON DELETE SET NULL,
);

CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `type` VARCHAR(100),  -- join_accepted, join_rejected, role_assigned, match_scheduled, etc.
    `content` TEXT,
    `is_read` BOOLEAN DEFAULT false,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `quotes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `text` TEXT NOT NULL,
    `author` VARCHAR(255)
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
    `status` ENUM('scheduled', 'ongoing', 'completed', 'postponed', 'cancelled') DEFAULT 'scheduled',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, was last updated
    FOREIGN KEY (`tournament_id`) REFERENCES tournaments (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_1_id`) REFERENCES teams (id) ON DELETE CASCADE,
    FOREIGN KEY (`team_2_id`) REFERENCES teams (id) ON DELETE CASCADE
);
