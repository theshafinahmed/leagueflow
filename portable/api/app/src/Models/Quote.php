<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

final class Quote
{
    /** @return array{id: int, text: string, author: string|null}|null */
    public static function random(): ?array
    {
        $statement = Database::connection()->query('SELECT id, text, author FROM quotes ORDER BY RAND() LIMIT 1');
        $quote = $statement->fetch();

        if ($quote === false) {
            return null;
        }

        return [
            'id' => (int) $quote['id'],
            'text' => $quote['text'],
            'author' => $quote['author'],
        ];
    }
}
