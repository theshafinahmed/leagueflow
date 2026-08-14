<?php

declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\DistrictController;
use App\Controllers\QuoteController;
use App\Controllers\TournamentController;
use App\Core\Router;

/**
 * Central route table. Register feature routes here as they're built.
 */
$router = new Router();

$router->get('/api/districts', [DistrictController::class, 'index']);
$router->get('/api/quotes/random', [QuoteController::class, 'random']);

$router->post('/api/auth/register', [AuthController::class, 'register']);
$router->post('/api/auth/login', [AuthController::class, 'login']);
$router->post('/api/auth/logout', [AuthController::class, 'logout']);
$router->get('/api/auth/me', [AuthController::class, 'me']);

$router->get('/api/tournaments', [TournamentController::class, 'index']);
$router->post('/api/tournaments', [TournamentController::class, 'store']);
$router->get('/api/tournaments/:id', [TournamentController::class, 'show']);

return $router;
