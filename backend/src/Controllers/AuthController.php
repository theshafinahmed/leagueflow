<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\ValidationException;
use App\Services\AuthService;

final class AuthController
{
    private AuthService $authService;

    public function __construct()
    {
        $this->authService = new AuthService();
    }

    public function register(Request $request): void
    {
        try {
            $user = $this->authService->register($request->body());
            Response::json(['user' => $user], 201);
        } catch (ValidationException $e) {
            Response::json(['errors' => $e->errors()], 422);
        }
    }

    public function login(Request $request): void
    {
        try {
            $user = $this->authService->login($request->body());
            Response::json(['user' => $user]);
        } catch (ValidationException $e) {
            Response::json(['errors' => $e->errors()], 422);
        }
    }

    public function logout(Request $request): void
    {
        $this->authService->logout();
        Response::json(['success' => true]);
    }

    public function me(Request $request): void
    {
        Response::json(['user' => $this->authService->currentUser()]);
    }
}
