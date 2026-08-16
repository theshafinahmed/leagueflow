<?php

declare(strict_types=1);

namespace App\Core;

use App\Models\User;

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

    /** Same as userId(), but also ends the request with 403 if the user isn't an admin. */
    public static function adminUserId(): int
    {
        $userId = self::userId();
        $user = User::findById($userId);

        if ($user === null || !(bool) $user['admin']) {
            Response::error('Admin access required.', 403);
        }

        return $userId;
    }
}
