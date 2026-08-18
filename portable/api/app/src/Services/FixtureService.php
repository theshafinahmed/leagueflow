<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ForbiddenException;
use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\Fixture;
use App\Models\Member;
use App\Models\Notification;
use App\Models\Player;
use App\Models\Team;
use App\Models\Tournament;
use App\Utils\Validator;

final class FixtureService
{
    private const MAX_VENUE_LENGTH = 255;
    private const MAX_GOALS = 99;
    private const POINTS_WIN = 3;
    private const POINTS_DRAW = 1;
    private const STATUSES = ['scheduled', 'ongoing', 'completed', 'postponed', 'cancelled'];

    /** @param array<string, mixed> $data */
    public function create(int $tournamentId, int $actingUserId, array $data): array
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        $this->assertOrganizer($tournamentId, $actingUserId);

        [$venue, $team1Id, $team2Id, $date, $time] = $this->validateDetails($data);
        $this->assertTeamsBelongToTournament($tournamentId, $team1Id, $team2Id);

        $fixtureId = Fixture::create([
            'tournament_id' => $tournamentId,
            'venue' => $venue,
            'team_1_id' => $team1Id,
            'team_2_id' => $team2Id,
            'date' => $date,
            'time' => $time,
        ]);

        $team1 = Team::findById($team1Id);
        $team2 = Team::findById($team2Id);
        Notification::createForMany(
            [...$this->teamRecipients($team1Id), ...$this->teamRecipients($team2Id)],
            'match_scheduled',
            sprintf(
                'New match scheduled: %s vs %s on %s at %s (%s).',
                $team1['name'] ?? 'TBD',
                $team2['name'] ?? 'TBD',
                $date,
                $time,
                $venue,
            ),
        );

        return self::toPublic(Fixture::findById($fixtureId) ?? []);
    }

    /** @param array<string, mixed> $data */
    public function updateDetails(int $fixtureId, int $actingUserId, array $data): array
    {
        $fixture = Fixture::findById($fixtureId);

        if ($fixture === null) {
            throw new NotFoundException('Fixture not found.');
        }

        $tournamentId = (int) $fixture['tournament_id'];
        $this->assertOrganizer($tournamentId, $actingUserId);

        [$venue, $team1Id, $team2Id, $date, $time] = $this->validateDetails($data);

        $teamsChanged = $team1Id !== (int) $fixture['team_1_id'] || $team2Id !== (int) $fixture['team_2_id'];

        if ($fixture['status'] === 'completed' && $teamsChanged) {
            throw new ValidationException(['team1Id' => "Can't change teams after the match is completed."]);
        }

        $this->assertTeamsBelongToTournament($tournamentId, $team1Id, $team2Id);

        Fixture::updateDetails($fixtureId, $venue, $team1Id, $team2Id, $date, $time);

        return self::toPublic(Fixture::findById($fixtureId) ?? []);
    }

    /** @param array<string, mixed> $data */
    public function updateResult(int $fixtureId, int $actingUserId, array $data): array
    {
        $fixture = Fixture::findById($fixtureId);

        if ($fixture === null) {
            throw new NotFoundException('Fixture not found.');
        }

        $this->assertOrganizer((int) $fixture['tournament_id'], $actingUserId);

        $status = is_string($data['status'] ?? null) ? $data['status'] : '';
        $goal1 = array_key_exists('team1Goal', $data) ? $data['team1Goal'] : $fixture['team_1_goal'];
        $goal2 = array_key_exists('team2Goal', $data) ? $data['team2Goal'] : $fixture['team_2_goal'];

        $validator = (new Validator())
            ->check(in_array($status, self::STATUSES, true), 'status', 'Select a valid status.')
            ->check(self::isValidGoal($goal1), 'team1Goal', 'Enter a valid score (0-99).')
            ->check(self::isValidGoal($goal2), 'team2Goal', 'Enter a valid score (0-99).');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $goal1 = (int) $goal1;
        $goal2 = (int) $goal2;

        // Undo whatever this fixture previously contributed to standings,
        // then re-apply based on the new status/score — this way editing a
        // score, changing status away from completed, or re-completing a
        // match all stay consistent without special-casing each transition.
        if ($fixture['status'] === 'completed') {
            $this->applyResult(
                (int) $fixture['team_1_id'],
                (int) $fixture['team_2_id'],
                (int) $fixture['team_1_goal'],
                (int) $fixture['team_2_goal'],
                -1,
            );
        }

        Fixture::updateResult($fixtureId, $goal1, $goal2, $status);

        if ($status === 'completed') {
            $this->applyResult((int) $fixture['team_1_id'], (int) $fixture['team_2_id'], $goal1, $goal2, 1);
        }

        $updated = Fixture::findById($fixtureId) ?? [];

        // Only announce on the transition into "completed" — re-saving an
        // already-completed match (e.g. fixing a typo) shouldn't re-notify.
        if ($status === 'completed' && $fixture['status'] !== 'completed') {
            Notification::createForMany(
                [
                    ...$this->teamRecipients((int) $fixture['team_1_id']),
                    ...$this->teamRecipients((int) $fixture['team_2_id']),
                ],
                'match_result',
                sprintf(
                    'Result published: %s %d - %d %s.',
                    $updated['team_1_name'] ?? 'Team 1',
                    $goal1,
                    $goal2,
                    $updated['team_2_name'] ?? 'Team 2',
                ),
            );
        }

        return self::toPublic($updated);
    }

    public function delete(int $fixtureId, int $actingUserId): void
    {
        $fixture = Fixture::findById($fixtureId);

        if ($fixture === null) {
            throw new NotFoundException('Fixture not found.');
        }

        $this->assertOrganizer((int) $fixture['tournament_id'], $actingUserId);

        if ($fixture['status'] === 'completed') {
            $this->applyResult(
                (int) $fixture['team_1_id'],
                (int) $fixture['team_2_id'],
                (int) $fixture['team_1_goal'],
                (int) $fixture['team_2_goal'],
                -1,
            );
        }

        Fixture::delete($fixtureId);
    }

    /** @return array<int, array<string, mixed>> */
    public function list(int $tournamentId): array
    {
        return array_map([self::class, 'toPublic'], Fixture::listForTournament($tournamentId));
    }

    /**
     * @param array<string, mixed> $data
     * @return array{0: string, 1: int, 2: int, 3: string, 4: string}
     */
    private function validateDetails(array $data): array
    {
        $venue = trim((string) ($data['venue'] ?? ''));
        $team1Id = is_numeric($data['team1Id'] ?? null) ? (int) $data['team1Id'] : null;
        $team2Id = is_numeric($data['team2Id'] ?? null) ? (int) $data['team2Id'] : null;
        $date = $data['date'] ?? null;
        $time = $data['time'] ?? null;

        $validator = (new Validator())
            ->check($venue !== '', 'venue', 'Venue is required.')
            ->check(mb_strlen($venue) <= self::MAX_VENUE_LENGTH, 'venue', 'Venue is too long.')
            ->check($team1Id !== null, 'team1Id', 'Select the home team.')
            ->check($team2Id !== null, 'team2Id', 'Select the away team.')
            ->check($team1Id === null || $team2Id === null || $team1Id !== $team2Id, 'team2Id', 'Pick two different teams.')
            ->check(Validator::isValidDate($date), 'date', 'Enter a valid match date.')
            ->check(Validator::isValidTime($time), 'time', 'Enter a valid match time.');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        return [$venue, (int) $team1Id, (int) $team2Id, (string) $date, (string) $time];
    }

    private function assertTeamsBelongToTournament(int $tournamentId, int $team1Id, int $team2Id): void
    {
        foreach ([$team1Id, $team2Id] as $teamId) {
            $team = Team::findById($teamId);

            if ($team === null || (int) $team['tournament_id'] !== $tournamentId) {
                throw new ValidationException(['team1Id' => 'Both teams must belong to this tournament.']);
            }
        }
    }

    /** A team's coach plus every rostered player — who should hear about its matches. */
    private function teamRecipients(int $teamId): array
    {
        $team = Team::findById($teamId);
        $recipients = [];

        if ($team !== null && $team['coach_id'] !== null) {
            $recipients[] = (int) $team['coach_id'];
        }

        foreach (Player::listForTeam($teamId) as $player) {
            $recipients[] = (int) $player['player_id'];
        }

        return $recipients;
    }

    private function applyResult(int $team1Id, int $team2Id, int $goal1, int $goal2, int $sign): void
    {
        if ($goal1 > $goal2) {
            Team::adjustRecord($team1Id, 1 * $sign, 0, 0, self::POINTS_WIN * $sign);
            Team::adjustRecord($team2Id, 0, 1 * $sign, 0, 0);
        } elseif ($goal1 < $goal2) {
            Team::adjustRecord($team2Id, 1 * $sign, 0, 0, self::POINTS_WIN * $sign);
            Team::adjustRecord($team1Id, 0, 1 * $sign, 0, 0);
        } else {
            Team::adjustRecord($team1Id, 0, 0, 1 * $sign, self::POINTS_DRAW * $sign);
            Team::adjustRecord($team2Id, 0, 0, 1 * $sign, self::POINTS_DRAW * $sign);
        }
    }

    private static function isValidGoal(mixed $value): bool
    {
        return is_numeric($value) && (int) $value >= 0 && (int) $value <= self::MAX_GOALS;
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
            'id' => (int) $row['id'],
            'tournamentId' => (int) $row['tournament_id'],
            'venue' => $row['venue'],
            'team1Id' => (int) $row['team_1_id'],
            'team1Name' => $row['team_1_name'],
            'team2Id' => (int) $row['team_2_id'],
            'team2Name' => $row['team_2_name'],
            'team1Goal' => (int) $row['team_1_goal'],
            'team2Goal' => (int) $row['team_2_goal'],
            'date' => $row['date'],
            'time' => substr((string) $row['time'], 0, 5),
            'status' => $row['status'],
        ];
    }
}
