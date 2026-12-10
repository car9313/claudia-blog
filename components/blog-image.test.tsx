// @vitest-environment jsdom
import React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BlogImage } from "./blog-image";

const IMAGE = {
  src: "/placeholder.svg?height=400&width=800",
  alt: "Captura del editor",
  width: 800,
  height: 400,
};

afterEach(cleanup);

describe("BlogImage overlay binding", () => {
  it("binds each overlay to its own image when two images are identical", () => {
    const { container } = render(
      <>
        <BlogImage {...IMAGE} />
        <BlogImage {...IMAGE} />
      </>,
    );

    const images = Array.from(container.querySelectorAll("img"));
    expect(images).toHaveLength(2);

    const firstWrapper = images[0].closest("[data-blog-image]");
    const secondWrapper = images[1].closest("[data-blog-image]");
    expect(firstWrapper).not.toBeNull();
    expect(secondWrapper).not.toBeNull();
    expect(firstWrapper).not.toBe(secondWrapper);

    // The second image fails: only its own overlay reacts.
    fireEvent.error(images[1]);

    expect(firstWrapper?.querySelector('[role="alert"]')).toBeNull();
    expect(secondWrapper?.querySelector('[role="alert"]')).not.toBeNull();
    expect(container.querySelectorAll('[role="alert"]')).toHaveLength(1);
  });

  it("binds the overlay of an inline image", () => {
    const { container } = render(<BlogImage {...IMAGE} inline />);

    const image = container.querySelector<HTMLImageElement>("img");
    expect(image).not.toBeNull();

    fireEvent.error(image as HTMLImageElement);

    const wrapper = image?.closest("[data-blog-image]");
    expect(wrapper?.querySelector('[role="alert"]')).not.toBeNull();
    expect(container.querySelectorAll('[role="alert"]')).toHaveLength(1);
  });

  it("keeps the overlay out of aria-hidden so its content is announced", () => {
    const { container } = render(<BlogImage {...IMAGE} />);

    expect(container.querySelectorAll("[aria-hidden]")).toHaveLength(0);
  });

  it("shows the loader while loading and skips it for an already loaded image", () => {
    const complete = vi
      .spyOn(HTMLImageElement.prototype, "complete", "get")
      .mockReturnValue(false);

    const loading = render(<BlogImage {...IMAGE} />);

    expect(loading.container.querySelector('[role="status"]')?.textContent).toContain(
      "Cargando imagen",
    );
    expect(loading.container.querySelector('[role="alert"]')).toBeNull();
    loading.unmount();

    // `img.complete` && naturalWidth > 0: the synchronous check must skip the loader.
    complete.mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(800);

    const loaded = render(<BlogImage {...IMAGE} />);
    expect(loaded.container.querySelector('[role="status"]')).toBeNull();
    expect(loaded.container.querySelector('[role="alert"]')).toBeNull();

    vi.restoreAllMocks();
  });

  it("reloads the image with a cache-busting parameter when retrying", () => {
    vi.useFakeTimers();
    const complete = vi
      .spyOn(HTMLImageElement.prototype, "complete", "get")
      .mockReturnValue(false);

    const { container } = render(<BlogImage {...IMAGE} />);
    const image = container.querySelector<HTMLImageElement>("img");
    expect(image).not.toBeNull();

    fireEvent.error(image as HTMLImageElement);

    const retry = container.querySelector('[role="alert"] button');
    expect(retry).not.toBeNull();
    fireEvent.click(retry as Element);

    expect(image?.getAttribute("src")).toMatch(/_r=\d+/);

    act(() => {
      vi.runAllTimers();
    });
    complete.mockRestore();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
});
