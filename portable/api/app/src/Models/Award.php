<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

/** Maps to the `achievements` table — named Award to match the trimmed-down feature scope. */
final class Award
{
    public static function findByTournament(int $tournamentId): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT a.*,
                    t1.name AS first_place_name,
                    t2.name AS second_place_name,
                    gb.first_name AS golden_boot_first_name, gb.last_name AS golden_boot_last_name,
                    gg.first_name AS golden_gloves_first_name, gg.last_name AS golden_gloves_last_name
             FROM achievements a
             LEFT JOIN teams t1 ON t1.id = a.first_place_team_id
             LEFT JOIN teams t2 ON t2.id = a.second_place_team_id
             LEFT JOIN users gb ON gb.id = a.golden_boot_winner_id
             LEFT JOIN users gg ON gg.id = a.golden_gloves_winner_id
             WHERE a.tournament_id = :tournament_id
             LIMIT 1'
        );
        $statement->execute(['tournament_id' => $tournamentId]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    public static function upsert(
        int $tournamentId,
        ?int $firstPlaceTeamId,
        ?int $secondPlaceTeamId,
        ?int $goldenBootWinnerId,
        ?int $goldenGlovesWinnerId,
    ): void {
        $existing = Database::connection()->prepare('SELECT id FROM achievements WHERE tournament_id = :tournament_id LIMIT 1');
        $existing->execute(['tournament_id' => $tournamentId]);
        $existingRow = $existing->fetch();

        $values = [
            'first_place_team_id' => $firstPlaceTeamId,
            'second_place_team_id' => $secondPlaceTeamId,
            'golden_boot_winner_id' => $goldenBootWinnerId,
            'golden_gloves_winner_id' => $goldenGlovesWinnerId,
        ];

        if ($existingRow === false) {
            $statement = Database::connection()->prepare(
                'INSERT INTO achievements
                    (tournament_id, first_place_team_id, second_place_team_id, golden_boot_winner_id, golden_gloves_winner_id)
                 VALUES
                    (:tournament_id, :first_place_team_id, :second_place_team_id, :golden_boot_winner_id, :golden_gloves_winner_id)'
            );
            $statement->execute(['tournament_id' => $tournamentId] + $values);

            return;
        }

        $statement = Database::connection()->prepare(
            'UPDATE achievements
             SET first_place_team_id = :first_place_team_id, second_place_team_id = :second_place_team_id,
                 golden_boot_winner_id = :golden_boot_winner_id, golden_gloves_winner_id = :golden_gloves_winner_id
             WHERE id = :id'
        );
        $statement->execute(['id' => (int) $existingRow['id']] + $values);
    }
}
