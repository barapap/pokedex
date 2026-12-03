<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

class PokeApiExceptions extends RuntimeException{

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => 'Could not load Pokémon from PokeAPI. Please try again.'
        ], 502);
    }
}