import Image from "next/image";
import type { Pokemon } from "@/types/pokemon";
import { TypeBadge } from "./TypeBadge";

// normalise name format
function displayName(name: string) {
  return name.replaceAll("-", " ");
}

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <div className="relative size-14 shrink-0">
        {pokemon.image ? (
          <Image src={pokemon.image} alt={pokemon.name} fill sizes="56px" className="object-contain" />
        ) : (
          <div className="flex size-full items-center justify-center rounded bg-gray-100 text-xs text-gray-400">?</div>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="break-words text-sm font-semibold capitalize">{displayName(pokemon.name)}</h3>
        <div className="mt-1 flex flex-wrap gap-1">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
      </div>
    </li>
  );
}