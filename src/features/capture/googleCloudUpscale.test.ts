import { beforeEach, describe, expect, it, vi } from "vitest";
import { FunctionsHttpError } from "@supabase/supabase-js";

const { invokeMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    functions: {
      invoke: invokeMock,
    },
  },
}));

import { upscaleImage } from "./googleCloudUpscale";

describe("googleCloudUpscale", () => {
  beforeEach(() => {
    invokeMock.mockReset();
  });

  it("parses JSON edge error and returns code/status", async () => {
    const response = new Response(
      JSON.stringify({
        code: "MISSING_GOOGLE_CREDENTIALS",
        message: "Server configuration error: Missing Google Credentials",
      }),
      {
        status: 500,
        headers: { "content-type": "application/json" },
      },
    );
    invokeMock.mockResolvedValue({
      data: null,
      error: new FunctionsHttpError(response),
    });

    const result = await upscaleImage("data:image/jpeg;base64,ORIGINAL");

    expect(result.errorCode).toBe("MISSING_GOOGLE_CREDENTIALS");
    expect(result.status).toBe(500);
    expect(result.error).toBeDefined();
    expect(result.upscaledImage).toBeUndefined();
    expect(invokeMock).toHaveBeenCalledWith("upscale-image", {
      body: { base64Image: "data:image/jpeg;base64,ORIGINAL", upscaleFactor: "2x" },
    });
  });

  it("falls back to text message when JSON parsing fails", async () => {
    const response = new Response("upstream timeout", {
      status: 504,
      headers: { "content-type": "application/json" },
    });
    invokeMock.mockResolvedValue({
      data: null,
      error: new FunctionsHttpError(response),
    });

    const result = await upscaleImage("data:image/jpeg;base64,ORIGINAL");

    expect(result.errorCode).toBeUndefined();
    expect(result.status).toBe(504);
    expect(result.error).toContain("upstream timeout");
    expect(result.upscaledImage).toBeUndefined();
    expect(invokeMock).toHaveBeenCalledWith("upscale-image", {
      body: { base64Image: "data:image/jpeg;base64,ORIGINAL", upscaleFactor: "2x" },
    });
  });

  it("returns upscaled image when function succeeds", async () => {
    invokeMock.mockResolvedValue({
      data: { upscaledImage: "data:image/jpeg;base64,UPSCALED_IMAGE_DATA" },
      error: null,
    });

    const result = await upscaleImage("data:image/jpeg;base64,ORIGINAL");

    expect(result.upscaledImage).toBe("data:image/jpeg;base64,UPSCALED_IMAGE_DATA");
    expect(result.error).toBeUndefined();
    expect(result.errorCode).toBeUndefined();
    expect(result.status).toBeUndefined();
    expect(invokeMock).toHaveBeenCalledWith("upscale-image", {
      body: { base64Image: "data:image/jpeg;base64,ORIGINAL", upscaleFactor: "2x" },
    });
  });

  it("uses requested upscale factor when provided", async () => {
    invokeMock.mockResolvedValue({
      data: { upscaledImage: "data:image/jpeg;base64,UPSCALED_IMAGE_DATA" },
      error: null,
    });

    await upscaleImage("data:image/jpeg;base64,ORIGINAL", { upscaleFactor: "4x" });

    expect(invokeMock).toHaveBeenCalledWith("upscale-image", {
      body: { base64Image: "data:image/jpeg;base64,ORIGINAL", upscaleFactor: "4x" },
    });
  });
});
