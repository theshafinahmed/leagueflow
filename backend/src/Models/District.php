<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class District
{
    /** @return array<int, array{id: int, name: string}> */
    public static function all(): array
    {
        $statement = Database::connection()->query('SELECT id, name FROM districts ORDER BY name ASC');

        return array_map(
            static fn (array $row): array => ['id' => (int) $row['id'], 'name' => $row['name']],
            $statement->fetchAll(),
        );
    }
}
