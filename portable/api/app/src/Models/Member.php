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

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT id, user_id, tournament_id, role_id FROM members WHERE id = :id LIMIT 1'
        );
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    public static function findByUserAndTournament(int $userId, int $tournamentId): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT id, user_id, tournament_id, role_id
             FROM members
             WHERE user_id = :user_id AND tournament_id = :tournament_id
             LIMIT 1'
        );
        $statement->execute(['user_id' => $userId, 'tournament_id' => $tournamentId]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function listForTournament(int $tournamentId): array
    {
        $statement = Database::connection()->prepare(
            "SELECT m.id, m.user_id, m.role_id, r.role AS role_name, u.first_name, u.last_name
             FROM members m
             JOIN roles r ON r.id = m.role_id
             JOIN users u ON u.id = m.user_id
             WHERE m.tournament_id = :tournament_id
             ORDER BY FIELD(r.role, 'Organizer', 'Coach', 'Player', 'Viewer'), u.first_name ASC"
        );
        $statement->execute(['tournament_id' => $tournamentId]);

        return $statement->fetchAll();
    }

    public static function updateRole(int $id, int $roleId): void
    {
        $statement = Database::connection()->prepare('UPDATE members SET role_id = :role_id WHERE id = :id');
        $statement->execute(['role_id' => $roleId, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM members WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    public static function countByRole(int $tournamentId, int $roleId): int
    {
        $statement = Database::connection()->prepare(
            'SELECT COUNT(*) AS count FROM members WHERE tournament_id = :tournament_id AND role_id = :role_id'
        );
        $statement->execute(['tournament_id' => $tournamentId, 'role_id' => $roleId]);
        $row = $statement->fetch();

        return (int) $row['count'];
    }
}
