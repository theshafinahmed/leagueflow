<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Carries field-level validation messages (e.g. ['email' => 'Enter a valid
 * email address.']) up to the controller, which turns them into a 422
 * response the frontend can show next to the right form field.
 */
final class ValidationException extends \RuntimeException
{
    /** @param array<string, string> $errors */
    public function __construct(private readonly array $errors)
    {
        parent::__construct('Validation failed.');
    }

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }
}
