const TYPE_COLORS: Record<string, string> = {
    normal: "bg-stone-100 text-stone-700",
    fire: "bg-orange-100 text-orange-700",
    water: "bg-blue-100 text-blue-700",
    grass: "bg-green-100 text-green-700",
    electric: "bg-yellow-100 text-yellow-700",
    ice: "bg-cyan-100 text-cyan-700",
    fighting: "bg-red-100 text-red-700",
    poison: "bg-purple-100 text-purple-700",
    ground: "bg-amber-100 text-amber-800",
    flying: "bg-sky-100 text-sky-700",
    psychic: "bg-pink-100 text-pink-700",
    bug: "bg-lime-100 text-lime-700",
    rock: "bg-yellow-200 text-yellow-900",
    ghost: "bg-violet-100 text-violet-700",
    dragon: "bg-indigo-100 text-indigo-700",
    dark: "bg-neutral-200 text-neutral-800",
    steel: "bg-slate-200 text-slate-700",
    fairy: "bg-rose-100 text-rose-700",
  };
  
  export function TypeBadge({ type }: { type: string }) {
    const color = TYPE_COLORS[type] ?? "bg-gray-100 text-gray-700";
  
    return <span className={`rounded px-1.5 py-0.5 text-xs font-medium capitalize ${color}`}>{type}</span>;
  }