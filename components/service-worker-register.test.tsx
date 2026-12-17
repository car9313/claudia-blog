// @vitest-environment jsdom
import React from "react";
import { cleanup, render, waitFor } from "@testing-library/react";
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

  it("unregisters an existing production worker during development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const unregister = vi.fn().mockResolvedValue(true);
    const register = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "serviceWorker", {
      configurable: true,
      value: {
        register,
        getRegistrations: vi.fn().mockResolvedValue([{ unregister }]),
      },
    });

    render(<ServiceWorkerRegister />);

    await waitFor(() => expect(unregister).toHaveBeenCalledTimes(1));
    expect(register).not.toHaveBeenCalled();
  });

  it("renders without registering when service workers are unsupported", () => {
    vi.stubEnv("NODE_ENV", "production");

    const { container } = render(<ServiceWorkerRegister />);

    expect(container.firstChild).toBeNull();
  });
});
