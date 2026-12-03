<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListPokemonsRequest;
use App\Services\PokemonService;
use Illuminate\Http\JsonResponse;

class PokemonController extends Controller
{
    public function __construct(private PokemonService $pokemon) {}

    /**
     * GET /api/pokemons?page=1&limit=20&search=pika
     */
    public function index(ListPokemonsRequest $request): JsonResponse
    {
        $page = $request->integer('page', 1);
        $limit = $request->integer('limit', 20);
        $search = $request->string('search')->trim()->value() ?: null;

        return response()->json($this->pokemon->list($page, $limit, $search));
    }
}