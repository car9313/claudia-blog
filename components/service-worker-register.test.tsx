// @vitest-environment jsdom
import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ServiceWorkerRegister } from "./service-worker-register";

function mockServiceWorker(register = vi.fn().mockResolvedValue(undefined)) {
  Object.defineProperty(window.navigator, "serviceWorker", {
    configurable: true,
    value: { register },
  });

  return register;
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  Reflect.deleteProperty(window.navigator, "serviceWorker");
});

describe("ServiceWorkerRegister", () => {
  it("registers the production worker once", () => {
    vi.stubEnv("NODE_ENV", "production");
    const register = mockServiceWorker();

    const { container } = render(<ServiceWorkerRegister />);

    expect(container.firstChild).toBeNull();
    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith("/sw.js");
  });

  it("does not register the worker during development", () => {
    vi.stubEnv("NODE_ENV", "development");
    const register = mockServiceWorker();

    render(<ServiceWorkerRegister />);

    expect(register).not.toHaveBeenCalled();
  });

  it("renders without registering when service workers are unsupported", () => {
    vi.stubEnv("NODE_ENV", "production");

    const { container } = render(<ServiceWorkerRegister />);

    expect(container.firstChild).toBeNull();
  });
});
