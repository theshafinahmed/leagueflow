<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class JoinRequest
{
    public static function create(int $tournamentId, int $userId, int $roleId, ?string $message): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO join_requests (tournament_id, user_id, role_id, message, status)
             VALUES (:tournament_id, :user_id, :role_id, :message, "pending")'
        );

        $statement->execute([
            'tournament_id' => $tournamentId,
            'user_id' => $userId,
            'role_id' => $roleId,
            'message' => $message,
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT jr.*, r.role AS role_name
             FROM join_requests jr
             JOIN roles r ON r.id = jr.role_id
             WHERE jr.id = :id
             LIMIT 1'
        );
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    public static function findLatestForUser(int $tournamentId, int $userId): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT jr.*, r.role AS role_name
             FROM join_requests jr
             JOIN roles r ON r.id = jr.role_id
             WHERE jr.tournament_id = :tournament_id AND jr.user_id = :user_id
             ORDER BY jr.created_at DESC
             LIMIT 1'
        );
        $statement->execute(['tournament_id' => $tournamentId, 'user_id' => $userId]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function listPendingForTournament(int $tournamentId): array
    {
        $statement = Database::connection()->prepare(
            'SELECT jr.id, jr.message, jr.created_at, r.role AS role_name,
                    u.id AS user_id, u.first_name, u.last_name
             FROM join_requests jr
             JOIN roles r ON r.id = jr.role_id
             JOIN users u ON u.id = jr.user_id
             WHERE jr.tournament_id = :tournament_id AND jr.status = "pending"
             ORDER BY jr.created_at ASC'
        );
        $statement->execute(['tournament_id' => $tournamentId]);

        return $statement->fetchAll();
    }

    public static function updateStatus(int $id, string $status): void
    {
        $statement = Database::connection()->prepare('UPDATE join_requests SET status = :status WHERE id = :id');
        $statement->execute(['status' => $status, 'id' => $id]);
    }
}
