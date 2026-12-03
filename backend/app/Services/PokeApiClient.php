<?php

namespace App\Services;

use App\Exceptions\PokeApiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * The only class that talks to PokeAPI.
 * Everything it returns is the raw PokeAPI data (no reshaping here).
 */
class PokeApiClient
{
    private string $baseUrl;

    private int $timeout;

    private int $cacheTtl;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('services.pokeapi.base_url'), '/');
        $this->timeout = config('services.pokeapi.timeout');
        $this->cacheTtl = config('services.pokeapi.cache_ttl');
    }

    public function listPokemon(int $limit, int $offset): array
    {
        return Cache::remember("pokeapi:list:{$limit}:{$offset}", $this->cacheTtl, function () use ($limit, $offset) {
            return $this->get("{$this->baseUrl}/pokemon", ['limit' => $limit, 'offset' => $offset])['results'];
        });
    }

    public function allPokemon(): array
    {
        return Cache::remember('pokeapi:all', $this->cacheTtl, function () {
            return $this->get("{$this->baseUrl}/pokemon", ['limit' => 100000, 'offset' => 0])['results'];
        });
    }

    /**
     * Details for many Pokémon at once.
     * Cached ones come from the cache; the rest are fetched in parallel.
     *
     * @param  array  $refs  [['name' => ..., 'url' => ...], ...]
     * @return array details in the same order as $refs
     */
    public function details(array $refs): array
    {
        $found = [];
        $missing = [];

        foreach ($refs as $ref) {
            $cached = Cache::get($this->detailKey($ref['name']));
            if ($cached !== null) {
                $found[$ref['name']] = $cached;
            } else {
                $missing[] = $ref;
            }
        }

        if ($missing !== []) {
            $responses = Http::pool(fn (Pool $pool) => array_map(
                fn (array $ref) => $pool->as($ref['name'])->timeout($this->timeout)->acceptJson()->get($ref['url']),
                $missing,
            ));

            foreach ($missing as $ref) {
                $response = $responses[$ref['name']];

                // A failed connection comes back as an exception object, not a Response.
                if (! $response instanceof Response || $response->failed()) {
                    throw new PokeApiException("Could not load details for {$ref['name']}");
                }

                $found[$ref['name']] = $response->json();
                Cache::put($this->detailKey($ref['name']), $found[$ref['name']], $this->cacheTtl);
            }
        }

        // Keep the original order (the pool can finish in any order).
        return array_map(fn (array $ref) => $found[$ref['name']], $refs);
    }

    private function get(string $url, array $query): array
    {
        try {
            $response = Http::timeout($this->timeout)->acceptJson()->get($url, $query);
        } catch (ConnectionException $e) {
            throw new PokeApiException('PokeAPI did not respond', previous: $e);
        }

        if ($response->failed()) {
            throw new PokeApiException("PokeAPI returned {$response->status()}");
        }

        return $response->json();
    }

    private function detailKey(string $name): string
    {
        return "pokeapi:pokemon:{$name}";
    }
}