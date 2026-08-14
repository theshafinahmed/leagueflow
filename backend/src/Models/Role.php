<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class Role
{
    public static function idForName(string $name): ?int
    {
        $statement = Database::connection()->prepare('SELECT id FROM roles WHERE role = :role LIMIT 1');
        $statement->execute(['role' => $name]);
        $row = $statement->fetch();

        return $row !== false ? (int) $row['id'] : null;
    }
}
