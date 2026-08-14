<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Guard clause for protected endpoints. Call at the top of a controller
 * method: `$userId = RequireAuth::userId();` — ends the request with 401
 * if nobody is logged in, otherwise returns the session's user id.
 */
final class RequireAuth
{
    public static function userId(): int
    {
        $userId = $_SESSION['user_id'] ?? null;

        if ($userId === null) {
            Response::error('You must be logged in.', 401);
        }

        return (int) $userId;
    }
}
