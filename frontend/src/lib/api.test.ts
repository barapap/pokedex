import { describe, expect, it, vi } from "vitest";
import { jsonResponse, makePage } from "@/test/fixtures";
import { fetchPokemons } from "./api";

describe("fetchPokemons", () => {
  it("calls our Laravel API with page, limit and search", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(makePage(2)));
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchPokemons({ page: 3, limit: 2, search: "pika" });

    expect(result).toHaveLength(2);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/pokemons?page=3&limit=2&search=pika");
  });

  it("leaves search out when it is empty", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    await fetchPokemons({ page: 1, limit: 24, search: "" });

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/pokemons?page=1&limit=24");
  });

  it("throws when the API answers with an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ message: "down" }, 502)));

    await expect(fetchPokemons({ page: 1, limit: 24 })).rejects.toThrow("API error 502");
  });
});