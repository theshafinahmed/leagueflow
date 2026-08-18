<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class Tournament
{
    /** @param array{name: string, district_id: int, start_date: string} $data */
    public static function create(array $data): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO tournaments (name, district_id, start_date) VALUES (:name, :district_id, :start_date)'
        );
        $statement->execute($data);

        return (int) Database::connection()->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare(self::baseSelect() . ' WHERE t.id = :id LIMIT 1');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row !== false ? $row : null;
    }

    /**
     * @param string|null $search Matched against the tournament name (soft, partial match).
     * @param int|null $districtId Soft filter — narrows results, never restricts visibility.
     * @return array<int, array<string, mixed>>
     */
    public static function all(?string $search, ?int $districtId): array
    {
        // Banned tournaments never show up in the public browse/search list.
        $conditions = ['t.banned = 0'];
        $params = [];

        if ($search !== null && $search !== '') {
            $conditions[] = 't.name LIKE :search';
            $params['search'] = '%' . $search . '%';
        }

        if ($districtId !== null) {
            $conditions[] = 't.district_id = :district_id';
            $params['district_id'] = $districtId;
        }

        $where = $conditions !== [] ? 'WHERE ' . implode(' AND ', $conditions) : '';

        $statement = Database::connection()->prepare(self::baseSelect() . " {$where} ORDER BY t.start_date DESC");
        $statement->execute($params);

        return array_map([self::class, 'toPublic'], $statement->fetchAll());
    }

    /** Every tournament, banned or not — for the admin listing only. */
    public static function listAllForAdmin(): array
    {
        $statement = Database::connection()->query(
            'SELECT t.id, t.name, t.district_id, t.start_date, t.banned, d.name AS district_name,
                    (SELECT COUNT(*) FROM members m WHERE m.tournament_id = t.id) AS member_count
             FROM tournaments t
             JOIN districts d ON d.id = t.district_id
             ORDER BY t.created_at DESC'
        );

        return $statement->fetchAll();
    }

    public static function updateBanned(int $id, bool $banned): void
    {
        $statement = Database::connection()->prepare('UPDATE tournaments SET banned = :banned WHERE id = :id');
        $statement->execute(['banned' => $banned, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM tournaments WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    public static function count(): int
    {
        $statement = Database::connection()->query('SELECT COUNT(*) AS count FROM tournaments');
        $row = $statement->fetch();

        return (int) $row['count'];
    }

    private static function baseSelect(): string
    {
        return 'SELECT t.id, t.name, t.district_id, t.start_date, d.name AS district_name,
                        (SELECT COUNT(*) FROM members m WHERE m.tournament_id = t.id) AS member_count
                 FROM tournaments t
                 JOIN districts d ON d.id = t.district_id';
    }

    /**
     * Status is derived, never stored: a start date in the future reads as
     * "upcoming", otherwise "ongoing". "Finished" isn't determinable yet —
     * it depends on match data that doesn't exist as a feature yet.
     *
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    public static function toPublic(array $row): array
    {
        $startDate = (string) $row['start_date'];

        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'districtId' => (int) $row['district_id'],
            'districtName' => $row['district_name'],
            'startDate' => $startDate,
            'status' => $startDate > date('Y-m-d') ? 'upcoming' : 'ongoing',
            'memberCount' => (int) $row['member_count'],
        ];
    }
}
