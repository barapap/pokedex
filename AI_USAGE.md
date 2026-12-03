# AI Usage Log

## Summary

I used Claude (Claude Code) quite a bit for this assessment, and I want to be upfront about how and why I used it.

I got the brief on 2 Dec with a deadline of 4 Dec. After reading through the requirements, the actual problem—paginating, searching, and reshaping PokeAPI data—was pretty straightforward. The only real gap was the tech stack: my background is in Next.js/React and NestJS, and I had never touched Laravel or PHP before.

While the Functional Requirements section listed `Laravel / PHP / Node.js` as options, Section 1.0 (Goal) specifically called for a Laravel backend. Rather than falling back on Node.js where I'm already comfortable, I chose to stick with Laravel. My thinking was: "Instead of waiting until later to learn it, why not take this chance and learn it now?" I also believe assessments like this are given for a reason—as a starting point (mukadimah) for the actual day-to-day stack if I get the role. Because of that, I didn't want to just pass the test with generated code; I needed to make sure I actually understood the fundamentals of the framework itself.

Instead of asking Claude to blindly build the project for me, I gave it the brief and asked for a step-by-step build guide tailored to someone coming from NestJS, explaining the syntax roughly and why each piece of Laravel is structured the way it is.

**How I actually used it:**

* **Read the brief first:** Before prompting anything, I went through the requirements myself, mapped out the endpoints and UI behavior, and caught a few quirks in the spec (like the `office-artwork` typo and the plain-array response without a `total` field).
* **Typed everything out myself:** Rather than copy-pasting, I typed every file manually part-by-part so I could get used to PHP syntax and Laravel's folder structure. My Git commits follow those parts in order.
* **Tested at every step:** I ran the checks at the end of each part (`curl` requests, test suites, browser checks) before moving on to the next one.
* **Debugged and pushed back:** I fixed a few errors I ran into along the way (a file/class naming mismatch in Laravel, a syntax error in a config file, and a Next.js image warning), and questioned one of the guide's design choices on how search works.
* **Looked things up on my own:** Whenever I didn't understand a Laravel or CSS concept from the guide, I Googled the docs to see how it worked (things like Laravel `FormRequest` validation, PHP's `array_map` vs `array_filter`, and how `position: sticky` behaves).

The overall architecture (the backend layers, caching, parallel requests, the frontend hook, and the sticky layout) came from the guide. Everything in the "Key decisions" section below is written in my own words, and I'm comfortable walking through any file in the interview.

---

## Key Decisions (In My Own Words)

* **Backend layers:** I split the backend into `PokeApiClient` (the only class that talks to PokeAPI), `PokemonService` (handles offset pagination, search filtering, and reshaping), `ListPokemonsRequest` (validates query params), and `PokemonController` (just handles HTTP). Coming from NestJS, keeping business logic out of the controller made a lot of sense and kept things easy to test.
* **Parallel requests + caching:** Loading one page of Pokémon takes `1 + limit` calls to PokeAPI. Using `Http::pool` runs all those detail requests at the same time instead of one by one, and caching the results means repeat requests cost zero external calls. In my local tests, a cold request took ~3s while a cached one took ~0.02s.
* **Plain array response:** Returned a flat JSON array to match the brief's example directly. The frontend knows it has hit the end of the list whenever a page comes back with fewer items than `limit`.
* **Returning** `502` **instead of partial data:** If one of the upstream PokeAPI calls fails mid-batch, returning a partial page would trick the frontend into thinking it reached the end of the Pokédex. Returning a `502` avoids that.
* **Filtering search on the backend:** PokeAPI only supports exact lookups by ID or full name, not partial "contains" matching. Filtering on the frontend would only search cards already loaded in memory, so caching the full list of names on the backend and filtering there was the cleanest way to make search work properly.
* **Frontend hook & race conditions:** A custom hook holds the query state and fetches inside a single `useEffect`. I used `AbortController` to cancel in-flight requests whenever the search input changes so a slow, outdated response can't overwrite newer results.
* **Infinite scroll:** Used `IntersectionObserver` on a sentinel `div` at the bottom of the list, plus a manual "Load more" button as a fallback. For its backend service, I have used Offset Pagination instead of Keyset Pagination after considering this assessment's requirements and the time given.
* **Sticky layout:** Used `position: sticky` instead of `fixed` so the side artwork and search bar scroll normally until the top banners leave the screen, then lock into place like the mock.
* **Tests:** Backend tests use `Http::fake()` and frontend tests mock `fetch` so nothing hits the live PokeAPI during test runs.

---

## Prompts

### 1. Getting a step-by-step guide

**Prompt (with the assessment PDF attached):**

> I have an assesment, can you do a guide of top layer instruction for me just so I can learn Laravel along the way?

* **What it gave me:** A 15-part guide (parts 0–14) comparing PHP to TypeScript and Laravel to NestJS (the Claude memory kept track of my familiar tech stack), walking through backend setup → backend tests → Next.js setup → custom hook → UI components → layout → frontend tests → README → this log. It used Laravel to align with Section 1.0 (Goal) and the submission guidelines, and it also flagged the `office-artwork` typo and missing `total` field in the brief.
* **What I did:** Even though Node.js was listed under the backend options, Section 1.0 explicitly stated Laravel, so I took this as a chance to get hands-on with Laravel right away instead of falling back on Node. I followed the guide in order and typed out every file myself + matching with my understanding from NextJs and nestjs—getting used to PHP syntax (`->`, `=>`, associative arrays) and Laravel's service container was the main adjustment, and doing it manually helped the fundamentals stick. Also, I went to the [pokeapi.co](http://pokeapi.co) page and read through the documentations just to make sure what Claude flagged regarding the office-artwork was actually correct.

### 2. Checking `.env` queue settings

**Prompt:**

> for point 2.2, how about queue_connection=database ? do i need to update it to sync?

* **What it said:** No. Laravel only touches the queue connection when dispatching background jobs, and this app doesn't use queues. We only changed `CACHE_STORE` and `SESSION_DRIVER` to `file` because the app actually uses those, which lets it run without setting up a database.
* **What I did / learned:** Left `QUEUE_CONNECTION=database` as-is. Good reminder that `.env` config only matters if a code path actually uses it. Also understood that scaffolded env, for that specific variable, it is used for dispatching background jobs.

### 3. Fixing a class-not-found error after part 4.4

**Prompt:**

> after 4.4, the check is not working

* **What it found:** Earlier I had fixed a PHP syntax error in `config/services.php` on my own, and at part 4.4 Laravel logged `Class "App\Http\Requests\ListPokemonsRequest" does not exist`. I had named the file `ListPokemonRequest.php` (singular) while the class inside was `ListPokemonsRequest` (plural). I also forgot the `namespace` line at the top of my exception file.
* **What I did / learned:** Renamed the file to match the class name, added the namespace, and used `PokeApiExceptions` consistently.

### 4. Next.js image warning and "Cache disabled" badge

**Prompt:**

> Its basically done, but FE Nextjs tag shows cache disabled.  
> FE log:  
> [browser] Image with src "http://localhost:3000/banners/side-left.svg" has "fill" and parent element with invalid "position". Provided "sticky" should be one of absolute,fixed,relative.

* **What it said:** The image warning was actually a bug in the guide—`next/image` with `fill` expects a parent with `relative`, `absolute`, or `fixed`, not `sticky`. The fix was splitting it into an outer `sticky` wrapper and an inner `relative` frame. The "Cache disabled" badge in Next.js dev tools just meant browser DevTools had "Disable cache" toggled on.
* **What I did:** Updated `SideImage` with the two wrappers. The console warning disappeared and the side banners still stick properly on scroll. Understood about the importance of SOLID's (S). One function for each, not cramping multiple functionality into one div (for this case, which is seperating the div for sticking, and div for holding the static image). Also understood that on first load/ hard refresh, cache warning is normal, nothing to worry.
