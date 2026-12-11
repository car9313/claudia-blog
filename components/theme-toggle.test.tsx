// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { setThemeMock, themeState } = vi.hoisted(() => ({
  setThemeMock: vi.fn(),
  themeState: { theme: "system", resolvedTheme: "dark" as string | undefined },
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ ...themeState, setTheme: setThemeMock }),
}));

import { ThemeToggle } from "./theme-toggle";

afterEach(cleanup);

describe("ThemeToggle", () => {
  beforeEach(() => {
    setThemeMock.mockClear();
    themeState.theme = "system";
    themeState.resolvedTheme = "dark";
  });

  it("flips a system preference resolved to dark into the light theme", () => {
    const { getByRole } = render(<ThemeToggle />);

    fireEvent.click(getByRole("button", { name: /cambiar tema/i }));

    expect(setThemeMock).toHaveBeenCalledTimes(1);
    expect(setThemeMock).toHaveBeenCalledWith("light");
  });

  it("flips a system preference resolved to light into the dark theme", () => {
    themeState.resolvedTheme = "light";
    const { getByRole } = render(<ThemeToggle />);

    fireEvent.click(getByRole("button", { name: /cambiar tema/i }));

    expect(setThemeMock).toHaveBeenCalledTimes(1);
    expect(setThemeMock).toHaveBeenCalledWith("dark");
  });

  it("renders no theme-dependent icon before it mounts", () => {
    const html = renderToStaticMarkup(<ThemeToggle />);

    expect(html).toContain("<button");
    expect(html).toContain("Cambiar tema");
    expect(html).not.toContain("<svg");
  });
});
