<?php

namespace Tests\Unit;

use App\Services\PokemonService;
use PHPUnit\Framework\TestCase;

class PokemonSummaryTest extends TestCase
{
    private function detail(?string $artwork, ?string $sprite): array
    {
        return [
            'name' => 'ivysaur',
            'height' => 10,
            'weight' => 130,
            'types' => [['slot' => 1, 'type' => ['name' => 'grass']], ['slot' => 2, 'type' => ['name' => 'poison']]],
            'sprites' => ['front_default' => $sprite, 'other' => ['official-artwork' => ['front_default' => $artwork]]],
        ];
    }

    public function test_it_keeps_only_the_fields_the_frontend_needs(): void
    {
        $this->assertSame([
            'name' => 'ivysaur',
            'image' => 'artwork.png',
            'types' => ['grass', 'poison'],
            'height' => 10,
            'weight' => 130,
        ], PokemonService::toSummary($this->detail('artwork.png', 'sprite.png')));
    }

    public function test_it_falls_back_to_the_small_sprite(): void
    {
        $this->assertSame('sprite.png', PokemonService::toSummary($this->detail(null, 'sprite.png'))['image']);
    }

    public function test_image_is_null_when_there_is_no_picture_at_all(): void
    {
        $this->assertNull(PokemonService::toSummary($this->detail(null, null))['image']);
    }
}