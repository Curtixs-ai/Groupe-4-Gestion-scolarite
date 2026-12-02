<?php

namespace App\Http\Controllers;

use App\Models\Inscription;
use App\Services\SoldeService;


class SoldeController extends Controller
{
    public function show(Inscription $inscription, SoldeService $service)
    {
        return $service->calculer($inscription);
    }
}
