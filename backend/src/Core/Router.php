<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Minimal request router with `:param` style dynamic segments.
 *
 * Example:
 *   $router->get('/api/tournaments/:id', [TournamentController::class, 'show']);
 */
final class Router
{
    /** @var array<string, array<int, array{pattern: string, handler: array{0: class-string, 1: string}}>> */
    private array $routes = [
        'GET' => [],
        'POST' => [],
        'PUT' => [],
        'PATCH' => [],
        'DELETE' => [],
    ];

    /** @param array{0: class-string, 1: string} $handler */
    public function get(string $pattern, array $handler): void
    {
        $this->routes['GET'][] = ['pattern' => $pattern, 'handler' => $handler];
    }

    /** @param array{0: class-string, 1: string} $handler */
    public function post(string $pattern, array $handler): void
    {
        $this->routes['POST'][] = ['pattern' => $pattern, 'handler' => $handler];
    }

    /** @param array{0: class-string, 1: string} $handler */
    public function put(string $pattern, array $handler): void
    {
        $this->routes['PUT'][] = ['pattern' => $pattern, 'handler' => $handler];
    }

    /** @param array{0: class-string, 1: string} $handler */
    public function patch(string $pattern, array $handler): void
    {
        $this->routes['PATCH'][] = ['pattern' => $pattern, 'handler' => $handler];
    }

    /** @param array{0: class-string, 1: string} $handler */
    public function delete(string $pattern, array $handler): void
    {
        $this->routes['DELETE'][] = ['pattern' => $pattern, 'handler' => $handler];
    }

    public function dispatch(Request $request): void
    {
        $method = $request->method();
        $path = $request->path();

        foreach ($this->routes[$method] ?? [] as $route) {
            $params = $this->match($route['pattern'], $path);

            if ($params === null) {
                continue;
            }

            $request->setParams($params);

            [$controllerClass, $action] = $route['handler'];
            $controller = new $controllerClass();
            $controller->{$action}($request);

            return;
        }

        Response::error('Not Found', 404);
    }

    /** @return array<string, string>|null */
    private function match(string $pattern, string $path): ?array
    {
        $patternParts = explode('/', trim($pattern, '/'));
        $pathParts = explode('/', trim($path, '/'));

        if (count($patternParts) !== count($pathParts)) {
            return null;
        }

        $params = [];

        foreach ($patternParts as $i => $part) {
            if (str_starts_with($part, ':')) {
                $params[substr($part, 1)] = $pathParts[$i];
                continue;
            }

            if ($part !== $pathParts[$i]) {
                return null;
            }
        }

        return $params;
    }
}
