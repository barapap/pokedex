# Pokédex

A Pokédex built with a **Laravel** API that aggregates PokeAPI and a **Next.js** frontend.  

![App Screenshot](./docs/screenshot.png)

## Requirements

- PHP 8.2+ with curl, xml, sqlite extensions, and Composer
- Node.js 22 (see `.nvmrc`)

## Setup

### Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve            # will run on http://localhost:8000
```

No database needed (cache and sessions use files).

### Frontend (Next.js)

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                  # http://localhost:3000
```

### Tests

```bash
cd backend && php artisan test
cd frontend && npm test
```

## API

### `GET /api/pokemons`

| Query | Type | Default | Rules |
|---|---|---|---|
| `page` | integer | 1 | ≥ 1 |
| `limit` | integer | 20 | 1–100 |
| `search` | string | – | optional, max 50, case-insensitive "name contains" |

#### **200 OK**

`GET /api/pokemons?page=1&limit=2`

```json
[
  {
    "name": "bulbasaur",
    "image": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
    "types": ["grass", "poison"],
    "height": 7,
    "weight": 69
  },
  {
    "name": "ivysaur",
    "image": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/2.png",
    "types": ["grass", "poison"],
    "height": 10,
    "weight": 130
  }
]
```

- `image` is `sprites.other["official-artwork"].front_default`, or `sprites.front_default` if there's no artwork, or `null` if there's neither.
- `height` is in decimetres and `weight` in hectograms (PokeAPI's units).
- A page **past the end** returns `[]`. A page **shorter than** `limit` is the last page.

#### **422 Unprocessable Content: invalid query**

`GET /api/pokemons?page=0&limit=500`

```json
{
  "message": "The page field must be at least 1. (and 1 more error)",
  "errors": {
    "page": ["The page field must be at least 1."],
    "limit": ["The limit field must not be greater than 100."]
  }
}
```

#### **502 Bad Gateway: PokeAPI is down or returned an error**

```json
{
  "message": "Could not load Pokémon from PokeAPI. Please try again."
}
```

If any of the page's PokeAPI calls fails, the whole request returns 502 rather than a partial page (a partial page would look like "the last page" to the frontend).

#### **How it works**

1. `offset = (page − 1) × limit`
2. Without `search`: `GET https://pokeapi.co/api/v2/pokemon?limit={limit}&offset={offset}`. With `search`: the full name list (`?limit=100000`, about 1,350 names) is fetched once, filtered by name, then sliced with the same offset and limit. PokeAPI has no partial-name search, and `/pokemon/{name}` only finds exact names.
3. The details for that page are fetched **in parallel** (`Http::pool`).
4. They're reshaped into the 5 fields above and returned in Pokédex order.

Every PokeAPI response is **cached for 24 hours** (file cache). The first request for a page takes about 1–3 s; repeating it takes about 0.02 s.

## Project structure

```json
pokedex/
├── .gitignore
├── .nvmrc
├── README.md
├── backend/                         (Laravel)
│   ├── app/
│   │   ├── Exceptions/PokeApiException.php
│   │   ├── Http/Controllers/Api/PokemonController.php
│   │   ├── Http/Requests/ListPokemonsRequest.php
│   │   └── Services/
│   │       ├── PokeApiClient.php       the only class that talks to PokeAPI
│   │       └── PokemonService.php      business logic
│   ├── bootstrap/app.php               turns on routes/api.php + JSON errors
│   ├── config/services.php             PokeAPI settings
│   ├── routes/api.php                  GET /api/pokemons
│   └── tests/ (Feature/PokemonApiTest.php, Unit/PokemonSummaryTest.php)
└── frontend/                        (Next.js)
    ├── public/banners/*.svg            placeholder images
    ├── next.config.ts
    ├── vitest.config.mts
    └── src/
        ├── app/ (layout.tsx, page.tsx, globals.css)
        ├── components/ (Carousel, TopBanners, SideImage, SearchBar, PokemonList, PokemonCard, TypeBadge + tests)
        ├── hooks/usePokemonList.ts     loading pages, search, errors
        ├── lib/api.ts                  the only place that calls your API
        ├── test/ (setup.ts, fixtures.ts)
        └── types/pokemon.ts
```

## Decisions

- Kept the exact response shape from the brief (plain array)…
- Image: `sprites.other['official-artwork'].front_default` (the brief says `office-artwork`, a typo), falls back to `sprites.front_default`
- Search runs on the backend across all Pokémon…
- Sticky layout…

## What I'd do next

- Add a Pokémon detail modal/drawer on card click showing stats, abilities, and cries.
- Switch from file cache to Redis and add rate limiting (throttle) on /api/pokemons for production readiness. (scalability)
- Add type filter pills (e.g., Fire, Water, Grass) alongside the text search. (opening up options for query)

## AI usage

See the [AI USAGE LOG](AI_USAGE.md) for details on how AI tools were used during development