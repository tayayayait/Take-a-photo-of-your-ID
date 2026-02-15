import { describe, expect, it } from "vitest";

import { calculateGuideRoi } from "@/features/capture/guideRoi";

describe("calculateGuideRoi", () => {
  it("returns null for invalid dimensions", () => {
    const roi = calculateGuideRoi({
      videoWidth: 0,
      videoHeight: 1080,
      elementWidth: 360,
      elementHeight: 640,
      aspectRatio: 1.586,
    });

    expect(roi).toBeNull();
  });

  it("maps guide frame to source coordinates within video bounds", () => {
    const roi = calculateGuideRoi({
      videoWidth: 1920,
      videoHeight: 1080,
      elementWidth: 360,
      elementHeight: 640,
      aspectRatio: 1.586,
      framePaddingX: 16,
    });

    expect(roi).not.toBeNull();
    if (!roi) return;

    expect(roi.sourceX).toBeGreaterThanOrEqual(0);
    expect(roi.sourceY).toBeGreaterThanOrEqual(0);
    expect(roi.sourceX + roi.sourceWidth).toBeLessThanOrEqual(1920);
    expect(roi.sourceY + roi.sourceHeight).toBeLessThanOrEqual(1080);

    const ratio = roi.sourceWidth / roi.sourceHeight;
    expect(ratio).toBeGreaterThan(1.55);
    expect(ratio).toBeLessThan(1.62);
  });
});
