<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\MemberService;

final class MemberController
{
    private MemberService $service;

    public function __construct()
    {
        $this->service = new MemberService();
    }

    public function index(Request $request): void
    {
        RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        Response::json(['members' => $this->service->list($tournamentId)]);
    }

    public function update(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');
        $role = $request->input('role');

        try {
            $this->service->updateRole($id, $userId, is_string($role) ? $role : '');
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function destroy(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->remove($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function leave(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            $this->service->leave($tournamentId, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }
}
