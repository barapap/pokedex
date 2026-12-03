<?php

namespace App\Services;

/**
 * Business logic: which Pokémon belong on this page,
 * and what shape we send to the frontend.
 */
class PokemonService
{
    public function __construct(private PokeApiClient $client) {}

    /**
     * @return array<int, array{name: string, image: ?string, types: string[], height: int, weight: int}>
     */
    public function list(int $page, int $limit, ?string $search = null): array
    {
        $offset = ($page - 1) * $limit;

        $refs = $search
            ? $this->searchRefs($search, $limit, $offset)
            : $this->client->listPokemon($limit, $offset);

        return array_map(
            fn (array $detail) => self::toSummary($detail),
            $this->client->details($refs),
        );
    }

    /**
     * Turn one raw PokeAPI detail into the small object our API returns.
     */
    public static function toSummary(array $detail): array
    {
        return [
            'name' => $detail['name'],
            'image' => $detail['sprites']['other']['official-artwork']['front_default']
                ?? $detail['sprites']['front_default']
                ?? null,
            'types' => array_map(fn (array $t) => $t['type']['name'], $detail['types']),
            'height' => $detail['height'],
            'weight' => $detail['weight'],
        ];
    }

    private function searchRefs(string $search, int $limit, int $offset): array
    {
        $needle = strtolower(trim($search));

        $matches = array_filter(
            $this->client->allPokemon(),
            fn (array $ref) => str_contains($ref['name'], $needle),
        );

        return array_slice(array_values($matches), $offset, $limit);
    }
}