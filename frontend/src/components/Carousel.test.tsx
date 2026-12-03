import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Carousel } from "./Carousel";

const SLIDES = [
  { src: "/a.svg", alt: "A" },
  { src: "/b.svg", alt: "B" },
  { src: "/c.svg", alt: "C" },
];

function currentDot() {
  return screen.getAllByRole("button").findIndex((b) => b.getAttribute("aria-current") === "true");
}

describe("Carousel", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("moves to the next slide on its own and wraps around", () => {
    render(<Carousel slides={SLIDES} interval={1000} />);
    expect(currentDot()).toBe(0);

    act(() => vi.advanceTimersByTime(1000));
    expect(currentDot()).toBe(1);

    act(() => vi.advanceTimersByTime(2000));
    expect(currentDot()).toBe(0); // 2 -> back to 0
  });

  it("jumps to a slide when you click its dot", () => {
    render(<Carousel slides={SLIDES} />);

    act(() => screen.getByRole("button", { name: "Show slide 3" }).click());

    expect(currentDot()).toBe(2);
  });
});