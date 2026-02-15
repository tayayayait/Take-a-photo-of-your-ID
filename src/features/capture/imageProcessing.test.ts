import { describe, it, expect } from "vitest";
import { 
  processCapturedImage, 
  detectIdRegion, 
  computeAutoCropRegion, 
  NormalizedRegion 
} from "./imageProcessing";

// A small white 10x10 pixel base64 image for testing
const TINY_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8/5+BmYEIwER94ytWAABX8QQDKL5t2gAAAABJRU5ErkJggg==";

describe("imageProcessing", () => {
  it("should process a valid image and return a result", async () => {
    const result = await processCapturedImage(TINY_IMAGE);
    expect(result).toBeDefined();
    expect(result.processedPhoto).toContain("data:image/");
    expect(result.metrics).toBeDefined();
    // For a tiny 10x10 image, it should fallback to original without enhancement
    expect(result.isEnhanced).toBe(false); 
    expect(result.metrics.sharpnessGain).toBe(1);
    // In JSDOM/node without real canvas impl, it might hit fallback or produce simple output.
    // We mainly want to ensure it doesn't crash.
  });

  it("should detect regions safely", () => {
    // Mock ImageData if not available
    const MockImageData = typeof ImageData !== 'undefined' ? ImageData : class {
      data: Uint8ClampedArray;
      width: number;
      height: number;
      constructor(data: Uint8ClampedArray, width: number, height: number) {
        this.data = data;
        this.width = width;
        this.height = height;
      }
    };

    // Mock ImageData
    const width = 100;
    const height = 100;
    const data = new Uint8ClampedArray(width * height * 4);
    // Fill with some data
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 100;     // R
      data[i + 1] = 100; // G
      data[i + 2] = 100; // B
      data[i + 3] = 255; // A
    }
    
    // Draw a "box" to detect edges
    for (let y = 30; y < 70; y++) {
      for (let x = 30; x < 70; x++) {
        const idx = (y * width + x) * 4;
        data[idx] = 200;
        data[idx + 1] = 200;
        data[idx + 2] = 200;
      }
    }

    // Mocking ImageData
    const imageData = new MockImageData(data, width, height) as ImageData;
    const region = detectIdRegion(imageData);
    
    expect(region).toBeDefined();
    expect(region.x).toBeGreaterThanOrEqual(0);
    expect(region.y).toBeGreaterThanOrEqual(0);
    expect(region.width).toBeGreaterThan(0);
    expect(region.height).toBeGreaterThan(0);
  });
});
