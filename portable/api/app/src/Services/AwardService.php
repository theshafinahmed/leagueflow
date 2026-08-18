<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ForbiddenException;
use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\Award;
use App\Models\Member;
use App\Models\Team;
use App\Models\Tournament;

final class AwardService
{
    public function find(int $tournamentId): array
    {
        $row = Award::findByTournament($tournamentId);

        return $row !== null ? self::toPublic($row) : self::emptyPublic();
    }

    /** @param array<string, mixed> $data */
    public function update(int $tournamentId, int $actingUserId, array $data): array
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        $this->assertOrganizer($tournamentId, $actingUserId);

        $existing = Award::findByTournament($tournamentId);

        $firstPlaceTeamId = array_key_exists('firstPlaceTeamId', $data)
            ? $this->resolveTeamId($tournamentId, $data['firstPlaceTeamId'], 'firstPlaceTeamId')
            : self::existingId($existing, 'first_place_team_id');

        $secondPlaceTeamId = array_key_exists('secondPlaceTeamId', $data)
            ? $this->resolveTeamId($tournamentId, $data['secondPlaceTeamId'], 'secondPlaceTeamId')
            : self::existingId($existing, 'second_place_team_id');

        $goldenBootWinnerId = array_key_exists('goldenBootWinnerId', $data)
            ? $this->resolvePlayerId($tournamentId, $data['goldenBootWinnerId'], 'goldenBootWinnerId')
            : self::existingId($existing, 'golden_boot_winner_id');

        $goldenGlovesWinnerId = array_key_exists('goldenGlovesWinnerId', $data)
            ? $this->resolvePlayerId($tournamentId, $data['goldenGlovesWinnerId'], 'goldenGlovesWinnerId')
            : self::existingId($existing, 'golden_gloves_winner_id');

        if ($firstPlaceTeamId !== null && $secondPlaceTeamId !== null && $firstPlaceTeamId === $secondPlaceTeamId) {
            throw new ValidationException(['secondPlaceTeamId' => 'Champion and runner-up must be different teams.']);
        }

        Award::upsert($tournamentId, $firstPlaceTeamId, $secondPlaceTeamId, $goldenBootWinnerId, $goldenGlovesWinnerId);

        return $this->find($tournamentId);
    }

    /** @param array<string, mixed>|null $row */
    private static function existingId(?array $row, string $column): ?int
    {
        return $row !== null && $row[$column] !== null ? (int) $row[$column] : null;
    }

    private function resolveTeamId(int $tournamentId, mixed $raw, string $field): ?int
    {
        if ($raw === null || $raw === '') {
            return null;
        }

        if (!is_numeric($raw)) {
            throw new ValidationException([$field => 'Select a valid team.']);
        }

        $teamId = (int) $raw;
        $team = Team::findById($teamId);

        if ($team === null || (int) $team['tournament_id'] !== $tournamentId) {
            throw new ValidationException([$field => 'Select a team from this tournament.']);
        }

        return $teamId;
    }

    private function resolvePlayerId(int $tournamentId, mixed $raw, string $field): ?int
    {
        if ($raw === null || $raw === '') {
            return null;
        }

        if (!is_numeric($raw)) {
            throw new ValidationException([$field => 'Select a valid player.']);
        }

        $userId = (int) $raw;

        if (Member::roleNameForUser($userId, $tournamentId) !== 'Player') {
            throw new ValidationException([$field => 'Select a Player from this tournament.']);
        }

        return $userId;
    }

    private function assertOrganizer(int $tournamentId, int $userId): void
    {
        if (Member::roleNameForUser($userId, $tournamentId) !== 'Organizer') {
            throw new ForbiddenException('Only the organizer can do this.');
        }
    }

    /** @param array<string, mixed> $row */
    private static function toPublic(array $row): array
    {
        return [
            'firstPlaceTeamId' => $row['first_place_team_id'] !== null ? (int) $row['first_place_team_id'] : null,
            'firstPlaceTeamName' => $row['first_place_name'],
            'secondPlaceTeamId' => $row['second_place_team_id'] !== null ? (int) $row['second_place_team_id'] : null,
            'secondPlaceTeamName' => $row['second_place_name'],
            'goldenBootWinnerId' => $row['golden_boot_winner_id'] !== null ? (int) $row['golden_boot_winner_id'] : null,
            'goldenBootWinnerName' => $row['golden_boot_first_name'] !== null
                ? $row['golden_boot_first_name'] . ' ' . $row['golden_boot_last_name']
                : null,
            'goldenGlovesWinnerId' => $row['golden_gloves_winner_id'] !== null ? (int) $row['golden_gloves_winner_id'] : null,
            'goldenGlovesWinnerName' => $row['golden_gloves_first_name'] !== null
                ? $row['golden_gloves_first_name'] . ' ' . $row['golden_gloves_last_name']
                : null,
        ];
    }

    /** @return array<string, mixed> */
    private static function emptyPublic(): array
    {
        return [
            'firstPlaceTeamId' => null,
            'firstPlaceTeamName' => null,
            'secondPlaceTeamId' => null,
            'secondPlaceTeamName' => null,
            'goldenBootWinnerId' => null,
            'goldenBootWinnerName' => null,
            'goldenGlovesWinnerId' => null,
            'goldenGlovesWinnerName' => null,
        ];
    }
}
