<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\AdminService;

final class AdminController
{
    private AdminService $service;

    public function __construct()
    {
        $this->service = new AdminService();
    }

    public function stats(Request $request): void
    {
        RequireAuth::adminUserId();
        Response::json(['stats' => $this->service->stats()]);
    }

    public function users(Request $request): void
    {
        RequireAuth::adminUserId();
        Response::json(['users' => $this->service->listUsers()]);
    }

    public function banUser(Request $request): void
    {
        $adminId = RequireAuth::adminUserId();
        $id = (int) $request->param('id');
        $banned = (bool) $request->input('banned');

        try {
            $this->service->banUser($id, $banned, $adminId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function deleteUser(Request $request): void
    {
        $adminId = RequireAuth::adminUserId();
        $id = (int) $request->param('id');

        try {
            $this->service->deleteUser($id, $adminId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function tournaments(Request $request): void
    {
        RequireAuth::adminUserId();
        Response::json(['tournaments' => $this->service->listTournaments()]);
    }

    public function banTournament(Request $request): void
    {
        RequireAuth::adminUserId();
        $id = (int) $request->param('id');
        $banned = (bool) $request->input('banned');

        try {
            $this->service->banTournament($id, $banned);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function deleteTournament(Request $request): void
    {
        RequireAuth::adminUserId();
        $id = (int) $request->param('id');

        try {
            $this->service->deleteTournament($id);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }
}
