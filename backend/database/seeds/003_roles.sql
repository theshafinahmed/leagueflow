-- Tournament-scoped roles. IDs pinned so other seed/reference data can rely
-- on them.
INSERT INTO `roles` (`id`, `role`) VALUES
    (1, 'Organizer'),
    (2, 'Coach'),
    (3, 'Player'),
    (4, 'Viewer')
ON DUPLICATE KEY UPDATE `role` = VALUES(`role`);
