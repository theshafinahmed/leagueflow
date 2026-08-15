<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

/** A roster entry — a user's membership on a team's roster (the `players` table). */
final class Player
{
    public static function create(int $teamId, int $userId, int $jerseyNo): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO players (team_id, player_id, jersey_no) VALUES (:team_id, :player_id, :jersey_no)'
        );
        $statement->execute(['team_id' => $teamId, 'player_id' => $userId, 'jersey_no' => $jerseyNo]);

        return (int) Database::connection()->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare('SELECT * FROM players WHERE id = :id LIMIT 1');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function listForTeam(int $teamId): array
    {
        $statement = Database::connection()->prepare(
            'SELECT p.id, p.player_id, p.jersey_no, p.goal, p.assist, p.yellow_card, p.red_card,
                    u.first_name, u.last_name
             FROM players p
             JOIN users u ON u.id = p.player_id
             WHERE p.team_id = :team_id
             ORDER BY p.jersey_no ASC'
        );
        $statement->execute(['team_id' => $teamId]);

        return $statement->fetchAll();
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM players WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    /** Every user already rostered on any team within a tournament — a player may only be on one. */
    public static function rosteredUserIdsForTournament(int $tournamentId): array
    {
        $statement = Database::connection()->prepare(
            'SELECT p.player_id
             FROM players p
             JOIN teams t ON t.id = p.team_id
             WHERE t.tournament_id = :tournament_id'
        );
        $statement->execute(['tournament_id' => $tournamentId]);

        return array_map('intval', array_column($statement->fetchAll(), 'player_id'));
    }

    public static function jerseyTakenInTeam(int $teamId, int $jerseyNo): bool
    {
        $statement = Database::connection()->prepare(
            'SELECT 1 FROM players WHERE team_id = :team_id AND jersey_no = :jersey_no LIMIT 1'
        );
        $statement->execute(['team_id' => $teamId, 'jersey_no' => $jerseyNo]);

        return $statement->fetch() !== false;
    }
}
