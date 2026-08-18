<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Small helper for sending consistent JSON responses.
 */
final class Response
{
    public static function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function error(string $message, int $status = 400): never
    {
        self::json(['error' => $message], $status);
    }

    /**
     * Maps the small set of exceptions services throw to the right HTTP
     * response, so controllers can collapse their try/catch down to one
     * `catch (\Throwable $e) { Response::exception($e); }`.
     */
    public static function exception(\Throwable $e): never
    {
        if ($e instanceof ValidationException) {
            self::json(['errors' => $e->errors()], 422);
        }

        if ($e instanceof NotFoundException) {
            self::error($e->getMessage(), 404);
        }

        if ($e instanceof ForbiddenException) {
            self::error($e->getMessage(), 403);
        }

        self::error('Something went wrong.', 500);
    }
}
