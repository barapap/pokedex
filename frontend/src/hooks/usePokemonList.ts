"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchPokemons } from "@/lib/api";
import type { Pokemon } from "@/types/pokemon";

export type Status = "loading" | "idle" | "error";

type Query = { search: string; page: number };

export function usePokemonList(pageSize: number) {
  const [query, setQuery] = useState<Query>({ search: "", page: 1 });
  const [items, setItems] = useState<Pokemon[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchPokemons({ page: query.page, limit: pageSize, search: query.search, signal: controller.signal })
      .then((data) => {
        // later pages are added to the end of the prev list
        setItems((prev) => (query.page === 1 ? data : [...prev, ...data]));
        // set to false indicates the last page
        setHasMore(data.length === pageSize);
        setStatus("idle");
      })
      .catch(() => {
        if (controller.signal.aborted) return; //when we cancel
        setStatus("error");
      });

    // Runs before the next fetch (or on unmount): cancel this one so an old,
    // slow response can never overwrite a newer one.
    return () => controller.abort();
  }, [query, pageSize]);

  const changeSearch = useCallback(
    (search: string) => {
      if (search === query.search) return; // same search: nothing to do
      setItems([]);
      setStatus("loading");
      setQuery({ search, page: 1 });
    },
    [query.search],
  );

  const loadMore = useCallback(() => {
    if (status !== "idle" || !hasMore) return; // busy, or nothing left
    setStatus("loading");
    setQuery((q) => ({ ...q, page: q.page + 1 }));
  }, [status, hasMore]);

  // Same query, new object: React sees a change and the effect runs again.
  const retry = useCallback(() => {
    setStatus("loading");
    setQuery((q) => ({ ...q }));
  }, []);

  return { items, status, hasMore, search: query.search, changeSearch, loadMore, retry };
}