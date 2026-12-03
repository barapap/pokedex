import type { Pokemon } from "@/types/pokemon";

export function makePokemon(name: string, types: string[] = ["normal"]): Pokemon {
  return { name, image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/${name}.png`, types, height: 1, weight: 1 };
}

// A list of `count` fake Pokémon: poke1, poke2, ...
export function makePage(count: number, start = 1): Pokemon[] {
  return Array.from({ length: count }, (_, i) => makePokemon(`poke${start + i}`));
}

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}