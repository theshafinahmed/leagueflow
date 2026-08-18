<?php

declare(strict_types=1);

namespace App\Config;

/**
 * Loads key=value pairs from backend/.env into getenv()/$_ENV.
 * Deliberately dependency-free — no vlucas/phpdotenv.
 */
final class Env
{
    private static bool $loaded = false;

    public static function load(string $path = __DIR__ . '/../../.env'): void
    {
        if (self::$loaded || !is_file($path)) {
            return;
        }

        foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            $line = trim($line);

            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }

            [$key, $value] = array_pad(explode('=', $line, 2), 2, '');
            $key = trim($key);
            $value = trim($value, " \t\n\r\0\x0B\"'");

            if ($key === '') {
                continue;
            }

            putenv("{$key}={$value}");
            $_ENV[$key] = $value;
        }

        self::$loaded = true;
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        // Checked first because some shared hosts (InfinityFree included)
        // sandbox putenv()/getenv() between pooled requests, silently
        // making getenv() always miss even right after we just set it.
        // $_ENV is a plain PHP array we control ourselves, so it isn't
        // subject to that restriction.
        if (array_key_exists($key, $_ENV)) {
            return (string) $_ENV[$key];
        }

        $value = getenv($key);

        return $value === false ? $default : $value;
    }
}
