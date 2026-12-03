"use client";

import { useEffect, useRef } from "react";
import { usePokemonList } from "@/hooks/usePokemonList";
import { PokemonCard } from "./PokemonCard";
import { SearchBar } from "./SearchBar";

const PAGE_SIZE = 24; // 8 rows of 3

export function PokemonList() {
  const { items, status, hasMore, search, changeSearch, loadMore, retry } = usePokemonList(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Infinite scroll: empty div under the list as trigger
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px" }, // start loading a bit before end
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <section aria-label="Pokémon list" className="min-w-0">
      {/* Sticky Search Bar */}
      <div className="sticky top-0 z-10 bg-gray-50 py-3">
        <SearchBar onSearch={changeSearch} />
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((pokemon) => (
          <PokemonCard key={pokemon.name} pokemon={pokemon} />
        ))}
      </ul>

      {status === "loading" && <p className="py-6 text-center text-sm text-gray-500">Loading Pokémon…</p>}

      {status === "error" && (
        <div className="py-6 text-center text-sm">
          <p className="text-red-600">Could not load Pokémon.</p>
          <button onClick={retry} className="mt-2 rounded-full border border-gray-300 px-4 py-1.5 hover:bg-gray-100">
            Try again
          </button>
        </div>
      )}

      {status === "idle" && items.length === 0 && (
        <p className="py-6 text-center text-sm text-gray-500">No Pokémon found for “{search}”.</p>
      )}

      {status === "idle" && hasMore && (
        <div className="py-6 text-center">
          <button onClick={loadMore} className="rounded-full border border-gray-300 bg-white px-5 py-2 text-sm hover:bg-gray-100">
            Load more
          </button>
        </div>
      )}

      {status === "idle" && !hasMore && items.length > 0 && (
        <p className="py-6 text-center text-sm text-gray-400">That&apos;s all of them!</p>
      )}

      <div ref={sentinelRef} aria-hidden="true" />
    </section>
  );
}