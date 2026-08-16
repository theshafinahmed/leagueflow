<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\RequireAuth;
use App\Core\Response;
use App\Services\NotificationService;

final class NotificationController
{
    private NotificationService $service;

    public function __construct()
    {
        $this->service = new NotificationService();
    }

    public function index(Request $request): void
    {
        $userId = RequireAuth::userId();

        Response::json([
            'notifications' => $this->service->list($userId),
            'unreadCount' => $this->service->unreadCount($userId),
        ]);
    }

    public function markRead(Request $request): void
    {
        $userId = RequireAuth::userId();
        $id = (int) $request->param('id');

        $this->service->markRead($id, $userId);
        Response::json(['success' => true]);
    }

    public function markAllRead(Request $request): void
    {
        $userId = RequireAuth::userId();

        $this->service->markAllRead($userId);
        Response::json(['success' => true]);
    }
}
