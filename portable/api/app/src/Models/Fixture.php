<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

/**
 * Named Fixture, not Match — `match` is a reserved word in PHP 8 and can't
 * be used as a class name. Maps to the `matches` table.
 */
final class Fixture
{
    public static function count(): int
    {
        $statement = Database::connection()->query('SELECT COUNT(*) AS count FROM matches');
        $row = $statement->fetch();

        return (int) $row['count'];
    }

    public static function countCompleted(): int
    {
        $statement = Database::connection()->query("SELECT COUNT(*) AS count FROM matches WHERE status = 'completed'");
        $row = $statement->fetch();

        return (int) $row['count'];
    }

    /** @param array{tournament_id: int, venue: string, team_1_id: int, team_2_id: int, date: string, time: string} $data */
    public static function create(array $data): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO matches (tournament_id, venue, team_1_id, team_2_id, date, time)
             VALUES (:tournament_id, :venue, :team_1_id, :team_2_id, :date, :time)'
        );
        $statement->execute($data);

        return (int) Database::connection()->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare(self::baseSelect() . ' WHERE m.id = :id LIMIT 1');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function listForTournament(int $tournamentId): array
    {
        $statement = Database::connection()->prepare(
            self::baseSelect() . ' WHERE m.tournament_id = :tournament_id ORDER BY m.date ASC, m.time ASC'
        );
        $statement->execute(['tournament_id' => $tournamentId]);

        return $statement->fetchAll();
    }

    public static function updateDetails(int $id, string $venue, int $team1Id, int $team2Id, string $date, string $time): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE matches
             SET venue = :venue, team_1_id = :team_1_id, team_2_id = :team_2_id, date = :date, time = :time
             WHERE id = :id'
        );
        $statement->execute([
            'venue' => $venue,
            'team_1_id' => $team1Id,
            'team_2_id' => $team2Id,
            'date' => $date,
            'time' => $time,
            'id' => $id,
        ]);
    }

    public static function updateResult(int $id, int $team1Goal, int $team2Goal, string $status): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE matches SET team_1_goal = :g1, team_2_goal = :g2, status = :status WHERE id = :id'
        );
        $statement->execute(['g1' => $team1Goal, 'g2' => $team2Goal, 'status' => $status, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM matches WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    private static function baseSelect(): string
    {
        return 'SELECT m.*, t1.name AS team_1_name, t2.name AS team_2_name
                 FROM matches m
                 JOIN teams t1 ON t1.id = m.team_1_id
                 JOIN teams t2 ON t2.id = m.team_2_id';
    }
}
