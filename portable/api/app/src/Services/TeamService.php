<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ForbiddenException;
use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\Member;
use App\Models\Notification;
use App\Models\Player;
use App\Models\Team;
use App\Models\Tournament;
use App\Utils\Validator;

final class TeamService
{
    private const MAX_NAME_LENGTH = 255;
    private const MIN_JERSEY = 1;
    private const MAX_JERSEY = 99;

    /** @param array<string, mixed> $data */
    public function create(int $tournamentId, int $actingUserId, array $data): array
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        $this->assertOrganizer($tournamentId, $actingUserId);

        $name = trim((string) ($data['name'] ?? ''));

        $validator = (new Validator())
            ->check($name !== '', 'name', 'Team name is required.')
            ->check(mb_strlen($name) <= self::MAX_NAME_LENGTH, 'name', 'Team name is too long.');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $coachId = $this->resolveCoachId($tournamentId, $data['coachId'] ?? null);

        $teamId = Team::create($tournamentId, $name, $coachId);

        return self::toPublic(Team::findById($teamId) ?? []);
    }

    /** @param array<string, mixed> $data */
    public function update(int $teamId, int $actingUserId, array $data): array
    {
        $team = Team::findById($teamId);

        if ($team === null) {
            throw new NotFoundException('Team not found.');
        }

        $tournamentId = (int) $team['tournament_id'];
        $this->assertOrganizer($tournamentId, $actingUserId);

        if (array_key_exists('name', $data)) {
            $name = trim((string) $data['name']);

            $validator = (new Validator())
                ->check($name !== '', 'name', 'Team name is required.')
                ->check(mb_strlen($name) <= self::MAX_NAME_LENGTH, 'name', 'Team name is too long.');

            if (!$validator->passes()) {
                throw new ValidationException($validator->errors());
            }

            Team::updateName($teamId, $name);
        }

        if (array_key_exists('coachId', $data)) {
            Team::updateCoach($teamId, $this->resolveCoachId($tournamentId, $data['coachId']));
        }

        return self::toPublic(Team::findById($teamId) ?? []);
    }

    public function delete(int $teamId, int $actingUserId): void
    {
        $team = Team::findById($teamId);

        if ($team === null) {
            throw new NotFoundException('Team not found.');
        }

        $this->assertOrganizer((int) $team['tournament_id'], $actingUserId);

        Team::delete($teamId);
    }

    /** @return array<int, array<string, mixed>> */
    public function list(int $tournamentId): array
    {
        return array_map([self::class, 'toPublic'], Team::listForTournament($tournamentId));
    }

    public function find(int $teamId): ?array
    {
        $team = Team::findById($teamId);

        if ($team === null) {
            return null;
        }

        $public = self::toPublic($team);
        $public['roster'] = array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'userId' => (int) $row['player_id'],
                'name' => $row['first_name'] . ' ' . $row['last_name'],
                'jerseyNo' => (int) $row['jersey_no'],
                'goals' => (int) $row['goal'],
                'assists' => (int) $row['assist'],
                'yellowCards' => (int) $row['yellow_card'],
                'redCards' => (int) $row['red_card'],
            ],
            Player::listForTeam($teamId),
        );

        return $public;
    }

    /** @param array<string, mixed> $data */
    public function addPlayer(int $teamId, int $actingUserId, array $data): array
    {
        $team = Team::findById($teamId);

        if ($team === null) {
            throw new NotFoundException('Team not found.');
        }

        $tournamentId = (int) $team['tournament_id'];
        $this->assertOrganizerOrTeamCoach($team, $actingUserId);

        $userId = is_numeric($data['userId'] ?? null) ? (int) $data['userId'] : null;
        $jerseyNo = is_numeric($data['jerseyNo'] ?? null) ? (int) $data['jerseyNo'] : null;

        $validator = (new Validator())
            ->check($userId !== null, 'userId', 'Select a player.')
            ->check(
                $jerseyNo !== null && $jerseyNo >= self::MIN_JERSEY && $jerseyNo <= self::MAX_JERSEY,
                'jerseyNo',
                'Jersey number must be between 1 and 99.',
            );

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        if (Member::roleNameForUser($userId, $tournamentId) !== 'Player') {
            throw new ValidationException(['userId' => 'This person is not a Player in this tournament.']);
        }

        if (in_array($userId, Player::rosteredUserIdsForTournament($tournamentId), true)) {
            throw new ValidationException(['userId' => 'This player is already on a team in this tournament.']);
        }

        if (Player::jerseyTakenInTeam($teamId, $jerseyNo)) {
            throw new ValidationException(['jerseyNo' => 'That jersey number is already taken on this team.']);
        }

        Player::create($teamId, $userId, $jerseyNo);

        $tournament = Tournament::findById($tournamentId);
        Notification::create(
            $userId,
            'team_added',
            sprintf('You were added to %s in "%s".', $team['name'], $tournament['name'] ?? 'a tournament'),
        );

        return $this->find($teamId) ?? [];
    }

    public function removePlayer(int $playerId, int $actingUserId): void
    {
        $player = Player::findById($playerId);

        if ($player === null) {
            throw new NotFoundException('Player not found on this team.');
        }

        $team = Team::findById((int) $player['team_id']);

        if ($team === null) {
            throw new NotFoundException('Team not found.');
        }

        $this->assertOrganizerOrTeamCoach($team, $actingUserId);

        Player::delete($playerId);

        $tournament = Tournament::findById((int) $team['tournament_id']);
        Notification::create(
            (int) $player['player_id'],
            'team_removed',
            sprintf('You were removed from %s in "%s".', $team['name'], $tournament['name'] ?? 'a tournament'),
        );
    }

    /** @return array<int, array<string, mixed>> */
    public function standings(int $tournamentId): array
    {
        $rows = Team::standingsForTournament($tournamentId);
        $position = 0;

        return array_map(static function (array $row) use (&$position): array {
            $goalsFor = (int) $row['goals_for'];
            $goalsAgainst = (int) $row['goals_against'];
            $wins = (int) $row['win'];
            $losses = (int) $row['lose'];
            $draws = (int) $row['draw'];

            $position++;

            return [
                'teamId' => (int) $row['id'],
                'name' => $row['name'],
                'position' => $position,
                'played' => $wins + $losses + $draws,
                'wins' => $wins,
                'draws' => $draws,
                'losses' => $losses,
                'goalsFor' => $goalsFor,
                'goalsAgainst' => $goalsAgainst,
                'goalDifference' => $goalsFor - $goalsAgainst,
                'points' => (float) $row['score'],
            ];
        }, $rows);
    }

    /** Tournament members with the Player role who aren't already rostered anywhere. */
    public function listAvailablePlayers(int $tournamentId): array
    {
        $rosteredUserIds = Player::rosteredUserIdsForTournament($tournamentId);

        $players = array_filter(
            Member::listForTournament($tournamentId),
            static fn (array $row): bool => $row['role_name'] === 'Player'
                && !in_array((int) $row['user_id'], $rosteredUserIds, true),
        );

        return array_values(array_map(
            static fn (array $row): array => [
                'userId' => (int) $row['user_id'],
                'name' => $row['first_name'] . ' ' . $row['last_name'],
            ],
            $players,
        ));
    }

    private function resolveCoachId(int $tournamentId, mixed $rawCoachId): ?int
    {
        if ($rawCoachId === null || $rawCoachId === '') {
            return null;
        }

        if (!is_numeric($rawCoachId)) {
            throw new ValidationException(['coachId' => 'Select a valid coach.']);
        }

        $coachId = (int) $rawCoachId;

        if (Member::roleNameForUser($coachId, $tournamentId) !== 'Coach') {
            throw new ValidationException(['coachId' => 'Select a tournament member with the Coach role.']);
        }

        return $coachId;
    }

    private function assertOrganizer(int $tournamentId, int $userId): void
    {
        if (Member::roleNameForUser($userId, $tournamentId) !== 'Organizer') {
            throw new ForbiddenException('Only the organizer can do this.');
        }
    }

    /** @param array<string, mixed> $team */
    private function assertOrganizerOrTeamCoach(array $team, int $userId): void
    {
        $isOrganizer = Member::roleNameForUser($userId, (int) $team['tournament_id']) === 'Organizer';
        $isTeamCoach = $team['coach_id'] !== null && (int) $team['coach_id'] === $userId;

        if (!$isOrganizer && !$isTeamCoach) {
            throw new ForbiddenException("Only the organizer or this team's coach can do this.");
        }
    }

    /** @param array<string, mixed> $row */
    private static function toPublic(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'tournamentId' => (int) $row['tournament_id'],
            'name' => $row['name'],
            'coachId' => $row['coach_id'] !== null ? (int) $row['coach_id'] : null,
            'coachName' => $row['coach_first_name'] !== null
                ? $row['coach_first_name'] . ' ' . $row['coach_last_name']
                : null,
            'wins' => (int) $row['win'],
            'losses' => (int) $row['lose'],
            'draws' => (int) $row['draw'],
            'score' => (float) $row['score'],
            'playerCount' => (int) ($row['player_count'] ?? 0),
        ];
    }
}
