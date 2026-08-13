<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Models\District;

final class DistrictController
{
    public function index(Request $request): void
    {
        Response::json(['districts' => District::all()]);
    }
}
