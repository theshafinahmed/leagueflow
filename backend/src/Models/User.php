<?php

declare(strict_types=1);

namespace App\Models;

use App\Config\Database;

/**
 * Direct data access for the `users` table. No business rules live here —
 * validation and password hashing belong to Services\AuthService.
 */
final class User
{
    public static function findByEmail(string $email): ?array
    {
        $statement = Database::connection()->prepare('SELECT * FROM users WHERE email = :email LIMIT 1');
        $statement->execute(['email' => $email]);
        $user = $statement->fetch();

        return $user !== false ? $user : null;
    }

    public static function findById(int $id): ?array
    {
        $statement = Database::connection()->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
        $statement->execute(['id' => $id]);
        $user = $statement->fetch();

        return $user !== false ? $user : null;
    }

    /**
     * @param array{
     *     first_name: string,
     *     last_name: string,
     *     age: int,
     *     district_id: int,
     *     email: string,
     *     password_hash: string,
     * } $data
     */
    public static function create(array $data): int
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO users (first_name, last_name, age, district_id, email, password)
             VALUES (:first_name, :last_name, :age, :district_id, :email, :password)'
        );

        $statement->execute([
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'age' => $data['age'],
            'district_id' => $data['district_id'],
            'email' => $data['email'],
            'password' => $data['password_hash'],
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    /** @param array{first_name: string, last_name: string, age: int, district_id: int} $data */
    public static function updateProfile(int $id, array $data): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE users
             SET first_name = :first_name, last_name = :last_name, age = :age, district_id = :district_id
             WHERE id = :id'
        );

        $statement->execute([
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'age' => $data['age'],
            'district_id' => $data['district_id'],
            'id' => $id,
        ]);
    }

    public static function updatePassword(int $id, string $passwordHash): void
    {
        $statement = Database::connection()->prepare('UPDATE users SET password = :password WHERE id = :id');
        $statement->execute(['password' => $passwordHash, 'id' => $id]);
    }

    /** @return array<int, array<string, mixed>> */
    public static function listAll(): array
    {
        $statement = Database::connection()->query(
            'SELECT u.*, d.name AS district_name
             FROM users u
             JOIN districts d ON d.id = u.district_id
             ORDER BY u.created_at DESC'
        );

        return $statement->fetchAll();
    }

    public static function updateBanned(int $id, bool $banned): void
    {
        $statement = Database::connection()->prepare('UPDATE users SET banned = :banned WHERE id = :id');
        $statement->execute(['banned' => $banned, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        $statement = Database::connection()->prepare('DELETE FROM users WHERE id = :id');
        $statement->execute(['id' => $id]);
    }

    public static function count(): int
    {
        $statement = Database::connection()->query('SELECT COUNT(*) AS count FROM users');
        $row = $statement->fetch();

        return (int) $row['count'];
    }

    /**
     * Strips the password hash and maps to camelCase before this ever
     * reaches the frontend.
     *
     * @param array<string, mixed> $user
     * @return array<string, mixed>
     */
    public static function toPublic(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'firstName' => $user['first_name'],
            'lastName' => $user['last_name'],
            'age' => (int) $user['age'],
            'districtId' => (int) $user['district_id'],
            'admin' => (bool) $user['admin'],
            'banned' => (bool) $user['banned'],
            'email' => $user['email'],
        ];
    }
}
