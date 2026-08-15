<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ValidationException;
use App\Models\District;
use App\Models\Member;
use App\Models\Role;
use App\Models\Tournament;
use App\Utils\Validator;
use DateTimeImmutable;

final class TournamentService
{
    private const MAX_NAME_LENGTH = 255;
    private const ORGANIZER_ROLE = 'Organizer';

    /** @param array<string, mixed> $data */
    public function create(array $data, int $organizerId): array
    {
        $name = trim((string) ($data['name'] ?? ''));

        $validator = (new Validator())
            ->check($name !== '', 'name', 'Tournament name is required.')
            ->check(mb_strlen($name) <= self::MAX_NAME_LENGTH, 'name', 'Tournament name is too long.')
            ->check(is_numeric($data['districtId'] ?? null), 'districtId', 'Select a district.')
            ->check(self::isValidDate($data['startDate'] ?? null), 'startDate', 'Enter a valid start date.');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $districtId = (int) $data['districtId'];

        if (District::findById($districtId) === null) {
            throw new ValidationException(['districtId' => 'Select a valid district.']);
        }

        $tournamentId = Tournament::create([
            'name' => $name,
            'district_id' => $districtId,
            'start_date' => (string) $data['startDate'],
        ]);

        $organizerRoleId = Role::idForName(self::ORGANIZER_ROLE);

        if ($organizerRoleId !== null) {
            Member::create($organizerId, $tournamentId, $organizerRoleId);
        }

        return $this->find($tournamentId, $organizerId) ?? [];
    }

    /** @return array<int, array<string, mixed>> */
    public function list(?string $search, ?int $districtId): array
    {
        return Tournament::all($search, $districtId);
    }

    /** @return array<string, mixed>|null */
    public function find(int $id, int $viewerId): ?array
    {
        $tournament = Tournament::findById($id);

        if ($tournament === null) {
            return null;
        }

        $public = Tournament::toPublic($tournament);
        $public['viewerRole'] = Member::roleNameForUser($viewerId, $id);
        $public['viewerJoinRequest'] = $public['viewerRole'] === null
            ? (new JoinRequestService())->viewerLatest($id, $viewerId)
            : null;

        return $public;
    }

    private static function isValidDate(mixed $value): bool
    {
        if (!is_string($value) || $value === '') {
            return false;
        }

        $date = DateTimeImmutable::createFromFormat('Y-m-d', $value);

        return $date !== false && $date->format('Y-m-d') === $value;
    }
}
