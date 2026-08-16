<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class Team
{
    public static function create(int $tournamentId, string $name, ?int $coachId): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO teams (tournament_id, name, coach_id) VALUES (:tournament_id, :name, :coach_id)'
        );
        $statement->execute(['tournament_id' => $tournamentId, 'name' => $name, 'coach_id' => $coachId]);

        return (int) Database::connection()->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare(self::baseSelect() . ' WHERE t.id = :id LIMIT 1');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function listForTournament(int $tournamentId): array
    {
        $statement = Database::connection()->prepare(
            self::baseSelect() . ' WHERE t.tournament_id = :tournament_id ORDER BY t.name ASC'
        );
        $statement->execute(['tournament_id' => $tournamentId]);

        return $statement->fetchAll();
    }

    public static function updateName(int $id, string $name): void
    {
        $statement = Database::connection()->prepare('UPDATE teams SET name = :name WHERE id = :id');
        $statement->execute(['name' => $name, 'id' => $id]);
    }

    public static function updateCoach(int $id, ?int $coachId): void
    {
        $statement = Database::connection()->prepare('UPDATE teams SET coach_id = :coach_id WHERE id = :id');
        $statement->execute(['coach_id' => $coachId, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM teams WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    /**
     * Adds (or, with negative deltas, subtracts) to a team's record — used
     * by FixtureService to apply/revert a completed match's effect on
     * standings without ever needing to know the team's current totals.
     */
    public static function adjustRecord(int $id, int $winDelta, int $loseDelta, int $drawDelta, float $scoreDelta): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE teams
             SET win = win + :win, lose = lose + :lose, draw = draw + :draw, score = score + :score
             WHERE id = :id'
        );
        $statement->execute([
            'win' => $winDelta,
            'lose' => $loseDelta,
            'draw' => $drawDelta,
            'score' => $scoreDelta,
            'id' => $id,
        ]);
    }

    private static function baseSelect(): string
    {
        return "SELECT t.id, t.tournament_id, t.name, t.coach_id, t.win, t.lose, t.draw, t.score,
                        u.first_name AS coach_first_name, u.last_name AS coach_last_name,
                        (SELECT COUNT(*) FROM players p WHERE p.team_id = t.id) AS player_count
                 FROM teams t
                 LEFT JOIN users u ON u.id = t.coach_id";
    }
}
