import type { Pokemon } from "@/types/pokemon";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type FetchPokemonsParams = {
  page: number;
  limit: number;
  search?: string;
  signal?: AbortSignal;
};

export async function fetchPokemons({ page, limit, search, signal }: FetchPokemonsParams): Promise<Pokemon[]> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set("search", search);

  // fetch() only fails on network failure
  const res = await fetch(`${API_URL}/api/pokemons?${params}`, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }

  return res.json();
}