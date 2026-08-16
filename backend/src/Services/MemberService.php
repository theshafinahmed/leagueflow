<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ForbiddenException;
use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\Member;
use App\Models\Notification;
use App\Models\Role;
use App\Models\Tournament;

final class MemberService
{
    private const ASSIGNABLE_ROLES = ['Organizer', 'Coach', 'Player', 'Viewer'];
    private const ORGANIZER_ROLE = 'Organizer';

    /** @return array<int, array<string, mixed>> */
    public function list(int $tournamentId): array
    {
        return array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'userId' => (int) $row['user_id'],
                'name' => $row['first_name'] . ' ' . $row['last_name'],
                'role' => $row['role_name'],
            ],
            Member::listForTournament($tournamentId),
        );
    }

    public function updateRole(int $memberId, int $actingUserId, string $newRole): void
    {
        $member = Member::findById($memberId);

        if ($member === null) {
            throw new NotFoundException('Member not found.');
        }

        $tournamentId = (int) $member['tournament_id'];
        $this->assertOrganizer($tournamentId, $actingUserId);

        if (!in_array($newRole, self::ASSIGNABLE_ROLES, true)) {
            throw new ValidationException(['role' => 'Select a valid role.']);
        }

        $newRoleId = Role::idForName($newRole);
        $organizerRoleId = Role::idForName(self::ORGANIZER_ROLE);

        if ($newRoleId === null || $organizerRoleId === null) {
            throw new ValidationException(['role' => 'Select a valid role.']);
        }

        $currentRoleId = (int) $member['role_id'];

        if ($currentRoleId === $organizerRoleId && $newRoleId !== $organizerRoleId
            && Member::countByRole($tournamentId, $organizerRoleId) <= 1) {
            throw new ValidationException(['role' => 'Promote another organizer before changing this one.']);
        }

        Member::updateRole($memberId, $newRoleId);

        if ($newRoleId !== $currentRoleId) {
            $tournament = Tournament::findById($tournamentId);
            Notification::create(
                (int) $member['user_id'],
                'role_assigned',
                sprintf('Your role in "%s" was changed to %s.', $tournament['name'] ?? 'a tournament', $newRole),
            );
        }
    }

    public function remove(int $memberId, int $actingUserId): void
    {
        $member = Member::findById($memberId);

        if ($member === null) {
            throw new NotFoundException('Member not found.');
        }

        $this->assertOrganizer((int) $member['tournament_id'], $actingUserId);

        if ((int) $member['user_id'] === $actingUserId) {
            throw new ValidationException(['member' => 'Use "Leave tournament" to remove yourself.']);
        }

        Member::delete($memberId);
    }

    public function leave(int $tournamentId, int $userId): void
    {
        $member = Member::findByUserAndTournament($userId, $tournamentId);

        if ($member === null) {
            throw new NotFoundException('You are not a member of this tournament.');
        }

        $organizerRoleId = Role::idForName(self::ORGANIZER_ROLE);

        if ((int) $member['role_id'] === $organizerRoleId
            && Member::countByRole($tournamentId, (int) $organizerRoleId) <= 1) {
            throw new ValidationException(['member' => 'Promote another organizer before leaving.']);
        }

        Member::delete((int) $member['id']);
    }

    private function assertOrganizer(int $tournamentId, int $userId): void
    {
        if (Member::roleNameForUser($userId, $tournamentId) !== 'Organizer') {
            throw new ForbiddenException('Only the organizer can do this.');
        }
    }
}
