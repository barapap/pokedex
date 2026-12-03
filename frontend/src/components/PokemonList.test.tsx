import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { jsonResponse, makePage, makePokemon } from "@/test/fixtures";
import { PokemonList } from "./PokemonList";

// The URL of the n-th fetch call, so we can check page/limit/search.
function urlOf(fetchMock: ReturnType<typeof vi.fn>, call: number) {
  return new URL(fetchMock.mock.calls[call][0]);
}

describe("PokemonList", () => {
  it("loads the first page when it appears", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(makePage(24)));
    vi.stubGlobal("fetch", fetchMock);

    render(<PokemonList />);

    expect(screen.getByText("Loading Pokémon…")).toBeInTheDocument();
    expect(await screen.findByText("poke1")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(24);
    expect(urlOf(fetchMock, 0).searchParams.get("page")).toBe("1");
  });

  it("adds the next page to the end when you click Load more", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(makePage(24, 1)))
      .mockResolvedValueOnce(jsonResponse(makePage(24, 25)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<PokemonList />);
    await user.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByText("poke48")).toBeInTheDocument();
    expect(screen.getByText("poke1")).toBeInTheDocument(); // old ones are still there
    expect(urlOf(fetchMock, 1).searchParams.get("page")).toBe("2");
  });

  it("stops offering more when a page comes back short", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(makePage(5))));

    render(<PokemonList />);

    expect(await screen.findByText("That's all of them!")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("searches by name and replaces the list", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(makePage(24)))
      .mockResolvedValueOnce(jsonResponse([makePokemon("pikachu", ["electric"])]));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<PokemonList />);
    await screen.findByText("poke1");
    await user.type(screen.getByRole("searchbox", { name: "Pokémon name" }), "pika");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("pikachu")).toBeInTheDocument();
    expect(screen.queryByText("poke1")).not.toBeInTheDocument();
    expect(urlOf(fetchMock, 1).searchParams.get("search")).toBe("pika");
    expect(urlOf(fetchMock, 1).searchParams.get("page")).toBe("1");
  });

  it("says so when nothing matches", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse(makePage(24))).mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<PokemonList />);
    await screen.findByText("poke1");
    await user.type(screen.getByRole("searchbox"), "zzz{Enter}");

    expect(await screen.findByText("No Pokémon found for “zzz”.")).toBeInTheDocument();
  });

  it("shows an error with a retry button that works", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "down" }, 502))
      .mockResolvedValueOnce(jsonResponse(makePage(3)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<PokemonList />);
    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByText("poke3")).toBeInTheDocument();
    expect(screen.queryByText("Could not load Pokémon.")).not.toBeInTheDocument();
  });

  it("shows everything again when the search box is cleared", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(makePage(24)))
      .mockResolvedValueOnce(jsonResponse([makePokemon("pikachu")]))
      .mockResolvedValueOnce(jsonResponse(makePage(24)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<PokemonList />);
    await screen.findByText("poke1");
    const box = screen.getByRole("searchbox");
    await user.type(box, "pika{Enter}");
    await screen.findByText("pikachu");
    await user.clear(box);

    expect(await screen.findByText("poke1")).toBeInTheDocument();
    expect(urlOf(fetchMock, 2).searchParams.get("search")).toBeNull();
  });
});