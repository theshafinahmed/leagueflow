<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;
use PDO;

final class Notification
{
    /**
     * Best-effort by design: a notification failing to write should never
     * break the real action (accepting a request, scheduling a match) that
     * triggered it.
     */
    public static function create(int $userId, string $type, string $content): void
    {
        try {
            $statement = Database::connection()->prepare(
                'INSERT INTO notifications (user_id, type, content) VALUES (:user_id, :type, :content)'
            );
            $statement->execute(['user_id' => $userId, 'type' => $type, 'content' => $content]);
        } catch (\Throwable $e) {
            // Swallowed on purpose — see doc comment above.
        }
    }

    /** @param int[] $userIds */
    public static function createForMany(array $userIds, string $type, string $content): void
    {
        foreach (array_unique($userIds) as $userId) {
            self::create($userId, $type, $content);
        }
    }

    /** @return array<int, array<string, mixed>> */
    public static function listForUser(int $userId, int $limit = 50): array
    {
        $statement = Database::connection()->prepare(
            'SELECT id, type, content, is_read, created_at
             FROM notifications
             WHERE user_id = :user_id
             ORDER BY created_at DESC
             LIMIT :limit'
        );
        $statement->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $statement->bindValue(':limit', $limit, PDO::PARAM_INT);
        $statement->execute();

        return $statement->fetchAll();
    }

    public static function countUnread(int $userId): int
    {
        $statement = Database::connection()->prepare(
            'SELECT COUNT(*) AS count FROM notifications WHERE user_id = :user_id AND is_read = 0'
        );
        $statement->execute(['user_id' => $userId]);
        $row = $statement->fetch();

        return (int) $row['count'];
    }

    public static function markRead(int $id, int $userId): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE notifications SET is_read = 1 WHERE id = :id AND user_id = :user_id'
        );
        $statement->execute(['id' => $id, 'user_id' => $userId]);
    }

    public static function markAllRead(int $userId): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE notifications SET is_read = 1 WHERE user_id = :user_id AND is_read = 0'
        );
        $statement->execute(['user_id' => $userId]);
    }
}
