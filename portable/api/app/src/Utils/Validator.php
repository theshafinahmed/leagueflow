<?php

declare(strict_types=1);

namespace App\Utils;

/**
 * Small fluent validator: chain `check()` calls, then read `passes()` /
 * `errors()`. Keeps every service's validation rules readable as a list
 * instead of a pile of nested if-statements.
 */
final class Validator
{
    /** @var array<string, string> */
    private array $errors = [];

    public function check(bool $condition, string $field, string $message): self
    {
        if (!$condition && !isset($this->errors[$field])) {
            $this->errors[$field] = $message;
        }

        return $this;
    }

    public function passes(): bool
    {
        return $this->errors === [];
    }

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }

    public static function isValidDate(mixed $value, string $format = 'Y-m-d'): bool
    {
        if (!is_string($value) || $value === '') {
            return false;
        }

        $date = \DateTimeImmutable::createFromFormat($format, $value);

        return $date !== false && $date->format($format) === $value;
    }

    /** Accepts "HH:MM" or "HH:MM:SS" — what a native <input type="time"> sends. */
    public static function isValidTime(mixed $value): bool
    {
        return is_string($value) && preg_match('/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/', $value) === 1;
    }
}
