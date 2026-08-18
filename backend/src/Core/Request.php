<?php

declare(strict_types=1);

namespace App\Core;

use App\Config\Env;

/**
 * Thin wrapper around the incoming HTTP request.
 */
final class Request
{
    /** @var array<string, mixed> */
    private array $body;

    /** @var array<string, string> */
    private array $params = [];

    public function __construct()
    {
        $this->body = $this->parseBody();
    }

    public function method(): string
    {
        return $_SERVER['REQUEST_METHOD'] ?? 'GET';
    }

    /**
     * Every route in Routes/api.php is written as if the app lived at the
     * domain root ("/api/districts"). When it's instead copied into a
     * subfolder (e.g. XAMPP's htdocs/leagueflow/), REQUEST_URI includes
     * that subfolder too ("/leagueflow/api/districts") — APP_BASE_PATH in
     * .env (empty by default) tells this method what prefix to strip back
     * off before route matching happens, so the routes never need to know
     * where the app actually lives.
     */
    public function path(): string
    {
        $uri = $_SERVER['REQUEST_URI'] ?? '/';
        $path = rtrim((string) parse_url($uri, PHP_URL_PATH), '/') ?: '/';

        $basePath = rtrim((string) Env::get('APP_BASE_PATH', ''), '/');
        if ($basePath !== '' && str_starts_with($path, $basePath)) {
            $path = substr($path, strlen($basePath));
            $path = $path === '' ? '/' : $path;
        }

        return $path;
    }

    /** @return array<string, mixed> */
    public function query(): array
    {
        return $_GET;
    }

    /** @return array<string, mixed> */
    public function body(): array
    {
        return $this->body;
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $_GET[$key] ?? $default;
    }

    /** @param array<string, string> $params */
    public function setParams(array $params): void
    {
        $this->params = $params;
    }

    public function param(string $key, ?string $default = null): ?string
    {
        return $this->params[$key] ?? $default;
    }

    /** @return array<string, mixed> */
    private function parseBody(): array
    {
        $raw = file_get_contents('php://input') ?: '';

        if ($raw === '') {
            return [];
        }

        $decoded = json_decode($raw, true);

        return is_array($decoded) ? $decoded : [];
    }
}
