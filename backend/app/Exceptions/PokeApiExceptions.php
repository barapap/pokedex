<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

class PokeApiExceptions extends RuntimeException{

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => 'PokeApi is not available',
            'status' => 'bad_gateway',
        ], 502);
    }
}