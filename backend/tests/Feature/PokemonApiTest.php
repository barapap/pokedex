<?php

namespace Tests\Feature;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PokemonApiTest extends TestCase
{
    private const API = 'https://pokeapi.co/api/v2';

    /** A fake PokeAPI "detail" response. */
    private function detail(int $id, string $name, array $types, ?string $artwork = 'art'): array
    {
        return [
            'id' => $id,
            'name' => $name,
            'height' => $id * 10,
            'weight' => $id * 100,
            'types' => array_map(fn ($t, $i) => ['slot' => $i + 1, 'type' => ['name' => $t]], $types, array_keys($types)),
            'sprites' => [
                'front_default' => "sprite-{$id}.png",
                'other' => ['official-artwork' => ['front_default' => $artwork ? "{$artwork}-{$id}.png" : null]],
            ],
        ];
    }

    /** Fake PokeAPI: a list of 4 Pokémon, and a detail page for each. */
    private function fakePokeApi(): void
    {
        $all = [
            [1, 'bulbasaur', ['grass', 'poison']],
            [2, 'ivysaur', ['grass', 'poison']],
            [25, 'pikachu', ['electric']],
            [26, 'raichu', ['electric']],
        ];

        Http::fake(function (Request $request) use ($all) {
            $url = parse_url($request->url());

            // List: /pokemon?limit=..&offset=..
            if ($url['path'] === '/api/v2/pokemon') {
                parse_str($url['query'] ?? '', $q);
                $slice = array_slice($all, (int) $q['offset'], (int) $q['limit']);

                return Http::response([
                    'count' => count($all),
                    'results' => array_map(fn ($p) => ['name' => $p[1], 'url' => self::API."/pokemon/{$p[0]}/"], $slice),
                ]);
            }

            // Detail: /pokemon/{id}/
            foreach ($all as [$id, $name, $types]) {
                if ($url['path'] === "/api/v2/pokemon/{$id}/") {
                    return Http::response($this->detail($id, $name, $types));
                }
            }

            return Http::response([], 404);
        });
    }

    public function test_it_returns_merged_pokemon_in_the_documented_shape(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?page=1&limit=2')
            ->assertOk()
            ->assertExactJson([
                ['name' => 'bulbasaur', 'image' => 'art-1.png', 'types' => ['grass', 'poison'], 'height' => 10, 'weight' => 100],
                ['name' => 'ivysaur', 'image' => 'art-2.png', 'types' => ['grass', 'poison'], 'height' => 20, 'weight' => 200],
            ]);
    }

    public function test_it_turns_page_and_limit_into_an_offset(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?page=2&limit=2')
            ->assertOk()
            ->assertJsonPath('0.name', 'pikachu')
            ->assertJsonCount(2);

        Http::assertSent(fn (Request $r) => $r->url() === self::API.'/pokemon?limit=2&offset=2');
    }

    public function test_it_uses_page_1_and_limit_20_by_default(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons')->assertOk()->assertJsonCount(4);

        Http::assertSent(fn (Request $r) => $r->url() === self::API.'/pokemon?limit=20&offset=0');
    }

    public function test_it_returns_an_empty_array_after_the_last_page(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?page=5&limit=2')->assertOk()->assertExactJson([]);
    }

    public function test_it_rejects_bad_query_values(): void
    {
        Http::fake();

        $this->get('/api/pokemons?page=0')->assertStatus(422)->assertJsonValidationErrors('page');
        $this->get('/api/pokemons?page=abc')->assertStatus(422)->assertJsonValidationErrors('page');
        $this->get('/api/pokemons?limit=0')->assertStatus(422)->assertJsonValidationErrors('limit');
        $this->get('/api/pokemons?limit=101')->assertStatus(422)->assertJsonValidationErrors('limit');

        Http::assertNothingSent();
    }

    public function test_search_filters_by_name_and_ignores_case(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?search=CHU')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.name', 'pikachu')
            ->assertJsonPath('1.name', 'raichu');
    }

    public function test_search_results_are_paginated_too(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?search=chu&page=2&limit=1')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'raichu');
    }

    public function test_it_caches_pokemon_details(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?limit=2')->assertOk();
        $this->getJson('/api/pokemons?limit=2')->assertOk();

        // 1 list call + 2 detail calls. The second request is served from the cache.
        Http::assertSentCount(3);
    }

    public function test_it_returns_502_when_pokeapi_is_down(): void
    {
        Http::fake(['*' => Http::response('Server Error', 500)]);

        $this->getJson('/api/pokemons')
            ->assertStatus(502)
            ->assertJsonPath('message', 'Could not load Pokémon from PokeAPI. Please try again.');
    }

    public function test_it_returns_502_when_one_detail_fails(): void
    {
        Http::fake(function (Request $request) {
            if (str_contains($request->url(), 'offset=')) {
                return Http::response(['results' => [['name' => 'missingno', 'url' => self::API.'/pokemon/0/']]]);
            }

            return Http::response([], 500);
        });

        $this->getJson('/api/pokemons')->assertStatus(502);
    }

    public function test_the_frontend_is_allowed_by_cors(): void
    {
        $this->fakePokeApi();

        $this->getJson('/api/pokemons?limit=1', ['Origin' => 'http://localhost:3000'])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', '*');
    }
}