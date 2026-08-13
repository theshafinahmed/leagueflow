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
}
