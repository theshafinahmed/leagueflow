<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Notification;

final class NotificationService
{
    /** @return array<int, array<string, mixed>> */
    public function list(int $userId): array
    {
        return array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'type' => $row['type'],
                'content' => $row['content'],
                'isRead' => (bool) $row['is_read'],
                'createdAt' => $row['created_at'],
            ],
            Notification::listForUser($userId),
        );
    }

    public function unreadCount(int $userId): int
    {
        return Notification::countUnread($userId);
    }

    public function markRead(int $id, int $userId): void
    {
        Notification::markRead($id, $userId);
    }

    public function markAllRead(int $userId): void
    {
        Notification::markAllRead($userId);
    }
}
