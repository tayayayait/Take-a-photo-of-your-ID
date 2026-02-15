import { describe, expect, it } from "vitest";

import {
  MIN_RELIABLE_CONFIDENCE,
  computeAutoCropRegion,
  isReliableDetection,
  type NormalizedRegion,
} from "@/features/capture/imageProcessing";

describe("imageProcessing helpers", () => {
  it("applies the 60% reliability threshold", () => {
    expect(isReliableDetection(MIN_RELIABLE_CONFIDENCE - 0.01)).toBe(false);
    expect(isReliableDetection(MIN_RELIABLE_CONFIDENCE)).toBe(true);
  });

  it("expands and clamps crop region with id aspect ratio", () => {
    const region: NormalizedRegion = {
      x: 0.25,
      y: 0.3,
      width: 0.4,
      height: 0.2,
      confidence: 0.9,
    };

    const crop = computeAutoCropRegion(region, 1000, 700);

    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.y).toBeGreaterThanOrEqual(0);
    expect(crop.x + crop.width).toBeLessThanOrEqual(1);
    expect(crop.y + crop.height).toBeLessThanOrEqual(1);
    expect(crop.width).toBeGreaterThan(region.width);
    expect(crop.height).toBeGreaterThan(region.height);

    const ratio = (crop.width * 1000) / (crop.height * 700);
    expect(ratio).toBeGreaterThan(1.55);
    expect(ratio).toBeLessThan(1.62);
  });
});
