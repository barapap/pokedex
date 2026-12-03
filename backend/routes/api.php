<?php

use Illuminate\Support\Facades\Route;

Route::get('/pokemons', fn () => ['hello' => 'pokedex']);
