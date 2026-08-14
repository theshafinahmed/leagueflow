<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Models\Quote;

final class QuoteController
{
    public function random(Request $request): void
    {
        Response::json(['quote' => Quote::random()]);
    }
}
