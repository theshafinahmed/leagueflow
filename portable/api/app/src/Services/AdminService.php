<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\Fixture;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\User;

final class AdminService
{
    /** @return array<int, array<string, mixed>> */
    public function listUsers(): array
    {
        return array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'name' => $row['first_name'] . ' ' . $row['last_name'],
                'email' => $row['email'],
                'districtName' => $row['district_name'],
                'admin' => (bool) $row['admin'],
                'banned' => (bool) $row['banned'],
                'createdAt' => $row['created_at'],
            ],
            User::listAll(),
        );
    }

    public function banUser(int $userId, bool $banned, int $actingAdminId): void
    {
        if ($userId === $actingAdminId) {
            throw new ValidationException(['user' => "You can't ban your own account."]);
        }

        if (User::findById($userId) === null) {
            throw new NotFoundException('User not found.');
        }

        User::updateBanned($userId, $banned);
    }

    public function deleteUser(int $userId, int $actingAdminId): void
    {
        if ($userId === $actingAdminId) {
            throw new ValidationException(['user' => "You can't delete your own account."]);
        }

        if (User::findById($userId) === null) {
            throw new NotFoundException('User not found.');
        }

        User::delete($userId);
    }

    /** @return array<int, array<string, mixed>> */
    public function listTournaments(): array
    {
        return array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'name' => $row['name'],
                'districtName' => $row['district_name'],
                'startDate' => $row['start_date'],
                'banned' => (bool) $row['banned'],
                'memberCount' => (int) $row['member_count'],
            ],
            Tournament::listAllForAdmin(),
        );
    }

    public function banTournament(int $tournamentId, bool $banned): void
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        Tournament::updateBanned($tournamentId, $banned);
    }

    public function deleteTournament(int $tournamentId): void
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        Tournament::delete($tournamentId);
    }

    /** @return array<string, int> */
    public function stats(): array
    {
        return [
            'totalUsers' => User::count(),
            'totalTournaments' => Tournament::count(),
            'totalTeams' => Team::count(),
            'totalMatches' => Fixture::count(),
            'completedMatches' => Fixture::countCompleted(),
        ];
    }
}
