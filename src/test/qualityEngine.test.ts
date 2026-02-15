import { describe, expect, it } from "vitest";

import { evaluateFrameQuality } from "@/features/capture/qualityEngine";

const createImageData = (width: number, height: number, valueFn: (x: number, y: number) => number) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const value = valueFn(x, y);
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
      data[index + 3] = 255;
    }
  }
  return { data, width, height } as unknown as ImageData;
};

describe("evaluateFrameQuality", () => {
  it("fails glare and focus on full white frame", () => {
    const imageData = createImageData(120, 76, () => 255);
    const result = evaluateFrameQuality(imageData, null);

    expect(result.quality.glare).toBe("fail");
    expect(result.quality.focus).toBe("fail");
    expect(result.metrics.glareRatio).toBeGreaterThan(0.9);
  });

  it("returns metric payload for textured image", () => {
    const imageData = createImageData(120, 76, (x, y) => ((x + y) % 2 ? 40 : 180));
    const result = evaluateFrameQuality(imageData, null);

    expect(result.metrics.frameCoverage).toBeGreaterThanOrEqual(0);
    expect(result.metrics.frameCoverage).toBeLessThanOrEqual(1);
    expect(Number.isFinite(result.metrics.focusVariance)).toBe(true);
    expect(result.guidance.length).toBeGreaterThan(0);
  });
});
