<?php

declare(strict_types=1);

/**
 * Minimal PSR-4-style autoloader for the App\ namespace.
 * No Composer dependency is required for this project.
 *
 * App\Foo\Bar  ->  backend/src/Foo/Bar.php
 */
spl_autoload_register(static function (string $class): void {
    $prefix = 'App\\';
    $baseDir = __DIR__ . '/../src/';

    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $relativeClass = substr($class, strlen($prefix));
    $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';

    if (is_file($file)) {
        require $file;
    }
});
