<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\FixtureService;

final class FixtureController
{
    private FixtureService $service;

    public function __construct()
    {
        $this->service = new FixtureService();
    }

    public function index(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['fixtures' => $this->service->list($tournamentId)]);
    }

    public function store(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            $fixture = $this->service->create($tournamentId, $userId, $request->body());
            Response::json(['fixture' => $fixture], 201);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function update(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $fixture = $this->service->updateDetails($id, $userId, $request->body());
            Response::json(['fixture' => $fixture]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function updateResult(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $fixture = $this->service->updateResult($id, $userId, $request->body());
            Response::json(['fixture' => $fixture]);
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
}
