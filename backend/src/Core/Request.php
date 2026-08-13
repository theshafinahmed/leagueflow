<?php

declare(strict_types=1);

namespace App\Core;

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

    public function path(): string
    {
        $uri = $_SERVER['REQUEST_URI'] ?? '/';

        return rtrim((string) parse_url($uri, PHP_URL_PATH), '/') ?: '/';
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
