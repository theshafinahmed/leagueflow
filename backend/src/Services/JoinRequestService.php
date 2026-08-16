<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ForbiddenException;
use App\Core\NotFoundException;
use App\Core\ValidationException;
use App\Models\JoinRequest;
use App\Models\Member;
use App\Models\Notification;
use App\Models\Role;
use App\Models\Tournament;
use App\Utils\Validator;

final class JoinRequestService
{
    /** Organizer isn't self-selectable — you become one by promotion, not by request. */
    private const JOINABLE_ROLES = ['Coach', 'Player', 'Viewer'];
    private const MAX_MESSAGE_LENGTH = 255;

    /** @param array<string, mixed> $data */
    public function create(int $tournamentId, int $userId, array $data): array
    {
        if (Tournament::findById($tournamentId) === null) {
            throw new NotFoundException('Tournament not found.');
        }

        if (Member::findByUserAndTournament($userId, $tournamentId) !== null) {
            throw new ValidationException(['role' => 'You are already a member of this tournament.']);
        }

        $existing = JoinRequest::findLatestForUser($tournamentId, $userId);

        if ($existing !== null && $existing['status'] === 'pending') {
            throw new ValidationException(['role' => 'You already have a pending request for this tournament.']);
        }

        $role = is_string($data['role'] ?? null) ? $data['role'] : '';
        $message = isset($data['message']) && is_string($data['message']) ? trim($data['message']) : null;
        $message = $message === '' ? null : $message;

        $validator = (new Validator())
            ->check(in_array($role, self::JOINABLE_ROLES, true), 'role', 'Select a valid role to join as.')
            ->check($message === null || mb_strlen($message) <= self::MAX_MESSAGE_LENGTH, 'message', 'Message is too long.');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $roleId = Role::idForName($role);

        if ($roleId === null) {
            throw new ValidationException(['role' => 'Select a valid role to join as.']);
        }

        $id = JoinRequest::create($tournamentId, $userId, $roleId, $message);

        return self::toPublic(JoinRequest::findById($id) ?? []);
    }

    public function cancel(int $requestId, int $userId): void
    {
        $request = JoinRequest::findById($requestId);

        if ($request === null || (int) $request['user_id'] !== $userId) {
            throw new NotFoundException('Join request not found.');
        }

        if ($request['status'] !== 'pending') {
            throw new ValidationException(['status' => 'Only pending requests can be cancelled.']);
        }

        JoinRequest::updateStatus($requestId, 'cancelled');
    }

    public function accept(int $requestId, int $organizerId): void
    {
        $request = JoinRequest::findById($requestId);

        if ($request === null) {
            throw new NotFoundException('Join request not found.');
        }

        $this->assertOrganizer((int) $request['tournament_id'], $organizerId);

        if ($request['status'] !== 'pending') {
            throw new ValidationException(['status' => 'This request has already been handled.']);
        }

        if (Member::findByUserAndTournament((int) $request['user_id'], (int) $request['tournament_id']) === null) {
            Member::create((int) $request['user_id'], (int) $request['tournament_id'], (int) $request['role_id']);
        }

        JoinRequest::updateStatus($requestId, 'accepted');

        $tournament = Tournament::findById((int) $request['tournament_id']);
        Notification::create(
            (int) $request['user_id'],
            'join_accepted',
            sprintf(
                'Your request to join "%s" as %s was accepted.',
                $tournament['name'] ?? 'a tournament',
                $request['role_name'],
            ),
        );
    }

    public function reject(int $requestId, int $organizerId): void
    {
        $request = JoinRequest::findById($requestId);

        if ($request === null) {
            throw new NotFoundException('Join request not found.');
        }

        $this->assertOrganizer((int) $request['tournament_id'], $organizerId);

        if ($request['status'] !== 'pending') {
            throw new ValidationException(['status' => 'This request has already been handled.']);
        }

        JoinRequest::updateStatus($requestId, 'rejected');

        $tournament = Tournament::findById((int) $request['tournament_id']);
        Notification::create(
            (int) $request['user_id'],
            'join_rejected',
            sprintf('Your request to join "%s" was declined.', $tournament['name'] ?? 'a tournament'),
        );
    }

    /** @return array<int, array<string, mixed>> */
    public function listPending(int $tournamentId, int $organizerId): array
    {
        $this->assertOrganizer($tournamentId, $organizerId);

        return array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'userId' => (int) $row['user_id'],
                'name' => $row['first_name'] . ' ' . $row['last_name'],
                'role' => $row['role_name'],
                'message' => $row['message'],
                'createdAt' => $row['created_at'],
            ],
            JoinRequest::listPendingForTournament($tournamentId),
        );
    }

    /** The viewer's own latest request for a tournament, shown on the detail page. */
    public function viewerLatest(int $tournamentId, int $userId): ?array
    {
        $request = JoinRequest::findLatestForUser($tournamentId, $userId);

        return $request !== null ? self::toPublic($request) : null;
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
            'status' => $row['status'],
            'role' => $row['role_name'],
            'message' => $row['message'],
            'createdAt' => $row['created_at'],
        ];
    }
}
