<?php

declare(strict_types=1);

require_once __DIR__ . '/../bootstrap/autoload.php';

use App\Config\Env;
use App\Core\Request;
use App\Core\Response;

Env::load();

// Session-based login. A specific origin (not "*") is required for the
// browser to accept a credentialed (cookie-carrying) cross-port request.
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => '',
    'secure' => false,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

// Allow the Vite dev server to call this API during development.
$allowedOrigin = Env::get('FRONTEND_URL', 'http://localhost:5173');
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/** @var \App\Core\Router $router */
$router = require __DIR__ . '/../src/Routes/api.php';

try {
    $router->dispatch(new Request());
} catch (\Throwable $e) {
    $debug = Env::get('APP_ENV', 'production') === 'development';
    Response::error($debug ? $e->getMessage() : 'Internal Server Error', 500);
}
