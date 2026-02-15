import { describe, expect, it } from "vitest";

import { estimateEtaSeconds } from "@/features/upload/uploadService";

describe("estimateEtaSeconds", () => {
  it("returns null when input is invalid", () => {
    expect(estimateEtaSeconds(0, 100, 1)).toBeNull();
    expect(estimateEtaSeconds(50, 100, 0)).toBeNull();
    expect(estimateEtaSeconds(150, 100, 1)).toBeNull();
  });

  it("estimates remaining seconds from throughput", () => {
    const eta = estimateEtaSeconds(50, 100, 5);
    expect(eta).not.toBeNull();
    expect(eta).toBeGreaterThan(4);
    expect(eta).toBeLessThan(6);
  });
});
