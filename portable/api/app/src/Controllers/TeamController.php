<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\TeamService;

final class TeamController
{
    private TeamService $service;

    public function __construct()
    {
        $this->service = new TeamService();
    }

    public function index(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['teams' => $this->service->list($tournamentId)]);
    }

    public function store(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            $team = $this->service->create($tournamentId, $userId, $request->body());
            Response::json(['team' => $team], 201);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function show(Request $request): void
    {
        RequireAuth::userId();
        $id = (int) $request->param('id');

        $team = $this->service->find($id);

        if ($team === null) {
            Response::error('Team not found.', 404);
        }

        Response::json(['team' => $team]);
    }

    public function update(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $team = $this->service->update($id, $userId, $request->body());
            Response::json(['team' => $team]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function destroy(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->delete($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function availablePlayers(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['players' => $this->service->listAvailablePlayers($tournamentId)]);
    }

    public function standings(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['standings' => $this->service->standings($tournamentId)]);
    }
}
