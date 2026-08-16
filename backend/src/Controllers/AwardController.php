<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\AwardService;

final class AwardController
{
    private AwardService $service;

    public function __construct()
    {
        $this->service = new AwardService();
    }

    public function show(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['awards' => $this->service->find($tournamentId)]);
    }

    public function update(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            $awards = $this->service->update($tournamentId, $userId, $request->body());
            Response::json(['awards' => $awards]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }
}
