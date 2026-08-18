<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\JoinRequestService;

final class JoinRequestController
{
    private JoinRequestService $service;

    public function __construct()
    {
        $this->service = new JoinRequestService();
    }

    public function store(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            $joinRequest = $this->service->create($tournamentId, $userId, $request->body());
            Response::json(['joinRequest' => $joinRequest], 201);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function index(Request $request): void
    {
        $userId = RequireAuth::userId();
        $tournamentId = (int) $request->param('id');

        try {
            Response::json(['joinRequests' => $this->service->listPending($tournamentId, $userId)]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function cancel(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->cancel($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function accept(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->accept($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }

    public function reject(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        try {
            $this->service->reject($id, $userId);
            Response::json(['success' => true]);
        } catch (\Throwable $e) {
            Response::exception($e);
        }
    }
}
