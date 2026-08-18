<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Core\ValidationException;
use App\Services\TournamentService;

final class TournamentController
{
    private TournamentService $service;

    public function __construct()
    {
        $this->service = new TournamentService();
    }

    public function index(Request $request): void
    {
        RequireAuth::userId();

        $query = $request->query();
        $search = is_string($query['search'] ?? null) && $query['search'] !== '' ? $query['search'] : null;
        $districtId = is_numeric($query['districtId'] ?? null) ? (int) $query['districtId'] : null;

        Response::json(['tournaments' => $this->service->list($search, $districtId)]);
    }

    public function store(Request $request): void
    {
        $userId = RequireAuth::userId();

        try {
            $tournament = $this->service->create($request->body(), $userId);
            Response::json(['tournament' => $tournament], 201);
        } catch (ValidationException $e) {
            Response::json(['errors' => $e->errors()], 422);
        }
    }

    public function show(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        $tournament = $this->service->find($id, $userId);

        if ($tournament === null) {
            Response::error('Tournament not found.', 404);
        }

        Response::json(['tournament' => $tournament]);
    }
}
