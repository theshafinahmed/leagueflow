<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\TeamService;

/** Manages roster entries (the `players` table) on a team. */
final class PlayerController
{
    private TeamService $service;

    public function __construct()
    {
        $this->service = new TeamService();
    }

    public function store(Request $request): void
    {
        $userId = RequireAuth::userId();
        $teamId = (int) $request->param('id');

        try {
            $team = $this->service->addPlayer($teamId, $userId, $request->body());
            Response::json(['team' => $team], 201);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function destroy(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->removePlayer($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }
}
