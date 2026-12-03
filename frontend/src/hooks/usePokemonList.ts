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
        // false indicates its the last page
        setHasMore(data.length === pageSize);
        setStatus("idle");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setStatus("error");
      });

    return () => controller.abort();
  }, [query, pageSize]);

  const changeSearch = useCallback(
    (search: string) => {
      if (search === query.search) return; // same query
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

  // Reset query, useEffect runs again.
  const retry = useCallback(() => {
    setStatus("loading");
    setQuery((q) => ({ ...q }));
  }, []);

  return { items, status, hasMore, search: query.search, changeSearch, loadMore, retry };
}