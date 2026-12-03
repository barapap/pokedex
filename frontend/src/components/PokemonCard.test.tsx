import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makePokemon } from "@/test/fixtures";
import { PokemonCard } from "./PokemonCard";

describe("PokemonCard", () => {
  it("shows the name, picture and one badge per type", () => {
    render(<PokemonCard pokemon={makePokemon("ivysaur", ["grass", "poison"])} />);

    expect(screen.getByRole("heading", { name: "ivysaur" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ivysaur" })).toBeInTheDocument();
    expect(screen.getByText("grass")).toBeInTheDocument();
    expect(screen.getByText("poison")).toBeInTheDocument();
  });

  it("turns dashes in the name into spaces", () => {
    render(<PokemonCard pokemon={makePokemon("mr-mime")} />);

    expect(screen.getByRole("heading", { name: "mr mime" })).toBeInTheDocument();
  });

  it("shows a placeholder when there is no picture", () => {
    render(<PokemonCard pokemon={{ ...makePokemon("missingno"), image: null }} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("?")).toBeInTheDocument();
  });
});