"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

export function SearchBar({ onSearch }: { onSearch: (value: string) => void }) {
  const [value, setValue] = useState("");

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
    // show the full list again when cleared
    if (e.target.value === "") onSearch("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // prevent page reload
    onSearch(value.trim());
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="flex gap-2">
      <input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder="Pokémon name"
        aria-label="Pokémon name"
        className="w-full rounded-full border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
      />
      <button type="submit" className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-500">
        Search
      </button>
    </form>
  );
}