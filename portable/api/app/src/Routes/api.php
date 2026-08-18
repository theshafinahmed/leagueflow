<?php

declare(strict_types=1);

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\AwardController;
use App\Controllers\DistrictController;
use App\Controllers\FixtureController;
use App\Controllers\JoinRequestController;
use App\Controllers\MemberController;
use App\Controllers\NotificationController;
use App\Controllers\PlayerController;
use App\Controllers\QuoteController;
use App\Controllers\TeamController;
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

$router->get('/api/tournaments/:id/members', [MemberController::class, 'index']);
$router->post('/api/tournaments/:id/leave', [MemberController::class, 'leave']);
$router->patch('/api/members/:id', [MemberController::class, 'update']);
$router->delete('/api/members/:id', [MemberController::class, 'destroy']);

$router->get('/api/tournaments/:id/join-requests', [JoinRequestController::class, 'index']);
$router->post('/api/tournaments/:id/join-requests', [JoinRequestController::class, 'store']);
$router->post('/api/join-requests/:id/cancel', [JoinRequestController::class, 'cancel']);
$router->post('/api/join-requests/:id/accept', [JoinRequestController::class, 'accept']);
$router->post('/api/join-requests/:id/reject', [JoinRequestController::class, 'reject']);

$router->get('/api/tournaments/:id/teams', [TeamController::class, 'index']);
$router->post('/api/tournaments/:id/teams', [TeamController::class, 'store']);
$router->get('/api/tournaments/:id/available-players', [TeamController::class, 'availablePlayers']);
$router->get('/api/tournaments/:id/standings', [TeamController::class, 'standings']);
$router->get('/api/teams/:id', [TeamController::class, 'show']);
$router->patch('/api/teams/:id', [TeamController::class, 'update']);
$router->delete('/api/teams/:id', [TeamController::class, 'destroy']);
$router->post('/api/teams/:id/players', [PlayerController::class, 'store']);
$router->delete('/api/players/:id', [PlayerController::class, 'destroy']);

$router->get('/api/tournaments/:id/fixtures', [FixtureController::class, 'index']);
$router->post('/api/tournaments/:id/fixtures', [FixtureController::class, 'store']);
$router->patch('/api/fixtures/:id', [FixtureController::class, 'update']);
$router->patch('/api/fixtures/:id/result', [FixtureController::class, 'updateResult']);
$router->delete('/api/fixtures/:id', [FixtureController::class, 'destroy']);

$router->get('/api/tournaments/:id/awards', [AwardController::class, 'show']);
$router->patch('/api/tournaments/:id/awards', [AwardController::class, 'update']);

$router->get('/api/notifications', [NotificationController::class, 'index']);
$router->post('/api/notifications/read-all', [NotificationController::class, 'markAllRead']);
$router->post('/api/notifications/:id/read', [NotificationController::class, 'markRead']);

$router->get('/api/admin/stats', [AdminController::class, 'stats']);
$router->get('/api/admin/users', [AdminController::class, 'users']);
$router->patch('/api/admin/users/:id/ban', [AdminController::class, 'banUser']);
$router->delete('/api/admin/users/:id', [AdminController::class, 'deleteUser']);
$router->get('/api/admin/tournaments', [AdminController::class, 'tournaments']);
$router->patch('/api/admin/tournaments/:id/ban', [AdminController::class, 'banTournament']);
$router->delete('/api/admin/tournaments/:id', [AdminController::class, 'deleteTournament']);

return $router;
