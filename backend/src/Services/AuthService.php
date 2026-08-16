<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ValidationException;
use App\Models\User;
use App\Utils\Validator;

/**
 * All sign-up/log-in business rules live here: validation, password
 * hashing, and the PHP session. Controllers stay thin HTTP wrappers around
 * this.
 */
final class AuthService
{
    private const MIN_PASSWORD_LENGTH = 8;
    private const MIN_AGE = 5;
    private const MAX_AGE = 100;

    /** @param array<string, mixed> $data */
    public function register(array $data): array
    {
        $validator = (new Validator())
            ->check(trim((string) ($data['firstName'] ?? '')) !== '', 'firstName', 'First name is required.')
            ->check(trim((string) ($data['lastName'] ?? '')) !== '', 'lastName', 'Last name is required.')
            ->check(
                is_numeric($data['age'] ?? null)
                    && (int) $data['age'] >= self::MIN_AGE
                    && (int) $data['age'] <= self::MAX_AGE,
                'age',
                'Enter a valid age.',
            )
            ->check(is_numeric($data['districtId'] ?? null), 'districtId', 'Select a district.')
            ->check(
                filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL) !== false,
                'email',
                'Enter a valid email address.',
            )
            ->check(
                strlen((string) ($data['password'] ?? '')) >= self::MIN_PASSWORD_LENGTH,
                'password',
                'Password must be at least ' . self::MIN_PASSWORD_LENGTH . ' characters.',
            );

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $email = strtolower(trim((string) $data['email']));

        if (User::findByEmail($email) !== null) {
            throw new ValidationException(['email' => 'An account with this email already exists.']);
        }

        $userId = User::create([
            'first_name' => trim((string) $data['firstName']),
            'last_name' => trim((string) $data['lastName']),
            'age' => (int) $data['age'],
            'district_id' => (int) $data['districtId'],
            'email' => $email,
            'password_hash' => password_hash((string) $data['password'], PASSWORD_DEFAULT),
        ]);

        $user = User::findById($userId);
        $_SESSION['user_id'] = $userId;

        return User::toPublic($user);
    }

    /** @param array<string, mixed> $data */
    public function login(array $data): array
    {
        $validator = (new Validator())
            ->check(
                filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL) !== false,
                'email',
                'Enter a valid email address.',
            )
            ->check(trim((string) ($data['password'] ?? '')) !== '', 'password', 'Enter your password.');

        if (!$validator->passes()) {
            throw new ValidationException($validator->errors());
        }

        $email = strtolower(trim((string) $data['email']));
        $user = User::findByEmail($email);

        if ($user === null || !password_verify((string) $data['password'], $user['password'])) {
            // Deliberately vague — never reveal whether the email exists.
            throw new ValidationException(['email' => 'Incorrect email or password.']);
        }

        if ((bool) $user['banned']) {
            throw new ValidationException(['email' => 'This account has been suspended.']);
        }

        $_SESSION['user_id'] = (int) $user['id'];

        return User::toPublic($user);
    }

    public function logout(): void
    {
        $_SESSION = [];
        session_destroy();
    }

    public function currentUser(): ?array
    {
        $userId = $_SESSION['user_id'] ?? null;

        if ($userId === null) {
            return null;
        }

        $user = User::findById((int) $userId);

        if ($user === null) {
            return null;
        }

        // Handles a user being banned while their session is still active —
        // they're signed out the next time anything checks who's logged in.
        if ((bool) $user['banned']) {
            $this->logout();

            return null;
        }

        return User::toPublic($user);
    }
}
