<?php

declare(strict_types=1);

require_once __DIR__ . '/app/bootstrap/autoload.php';

use App\Config\Env;
use App\Core\Request;
use App\Core\Response;

Env::load(__DIR__ . '/.env');

// Same-origin setup — the frontend and this API share one address
// (http://localhost/ and http://localhost/api/), so no cross-origin
// cookie juggling is needed.
$isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => '',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

// Harmless same-origin no-op locally, kept so this file still works
// unchanged if this ever gets pointed at a separately-hosted frontend.
$allowedOrigin = Env::get('FRONTEND_URL', '*');
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/** @var \App\Core\Router $router */
$router = require __DIR__ . '/app/src/Routes/api.php';

try {
    $router->dispatch(new Request());
} catch (\Throwable $e) {
    $debug = Env::get('APP_ENV', 'production') === 'development';
    Response::error($debug ? $e->getMessage() : 'Internal Server Error', 500);
}
