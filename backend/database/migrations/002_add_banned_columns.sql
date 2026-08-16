-- Adds ban support for the Admin feature. Banned users can't log in;
-- banned tournaments are hidden from the public Browse list.
ALTER TABLE `users` ADD COLUMN `banned` BOOLEAN NOT NULL DEFAULT false AFTER `admin`;
ALTER TABLE `tournaments` ADD COLUMN `banned` BOOLEAN NOT NULL DEFAULT false AFTER `start_date`;
