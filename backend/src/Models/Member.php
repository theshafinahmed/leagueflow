<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class Member
{
    public static function create(int $userId, int $tournamentId, int $roleId): void
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO members (user_id, tournament_id, role_id) VALUES (:user_id, :tournament_id, :role_id)'
        );

        $statement->execute([
            'user_id' => $userId,
            'tournament_id' => $tournamentId,
            'role_id' => $roleId,
        ]);
    }

    /** The viewer's role name in a tournament, or null if they aren't a member. */
    public static function roleNameForUser(int $userId, int $tournamentId): ?string
    {
        $statement = Database::connection()->prepare(
            'SELECT roles.role
             FROM members
             JOIN roles ON roles.id = members.role_id
             WHERE members.user_id = :user_id AND members.tournament_id = :tournament_id
             LIMIT 1'
        );

        $statement->execute(['user_id' => $userId, 'tournament_id' => $tournamentId]);
        $row = $statement->fetch();

        return $row !== false ? $row['role'] : null;
    }
}
