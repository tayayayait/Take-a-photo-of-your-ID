const ID_ASPECT_RATIO = 1.586;
const CROP_PADDING_RATIO = 0.06;
export const MIN_RELIABLE_CONFIDENCE = 0.6;

export type MetricsReliabilityReason = "ok" | "fallback" | "low-confidence";

export interface NormalizedRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

export interface ProcessingMetrics {
  glareRatioBefore: number;
  glareRatioAfter: number;
  sharpnessBefore: number;
  sharpnessAfter: number;
  sharpnessGain: number;
}

export interface ProcessedImageResult {
  processedPhoto: string;
  originalCroppedPhoto: string;
  enhancedCroppedPhoto: string;
  idRegion: NormalizedRegion;
  glareBoxes: Array<{ x: number; y: number; width: number; height: number }>;
  metrics: ProcessingMetrics;
  isEnhanced: boolean;
  cropApplied: boolean;
  metricsReliable: boolean;
  metricsReliabilityReason: MetricsReliabilityReason;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const getLuminance = (data: Uint8ClampedArray, pixelIndex: number) =>
  data[pixelIndex] * 0.299 + data[pixelIndex + 1] * 0.587 + data[pixelIndex + 2] * 0.114;

const defaultRegion = (): NormalizedRegion => ({
  x: 0.08,
  y: 0.2,
  width: 0.84,
  height: 0.53,
  confidence: 0,
});

const defaultMetrics = (): ProcessingMetrics => ({
  glareRatioBefore: 0,
  glareRatioAfter: 0,
  sharpnessBefore: 0,
  sharpnessAfter: 0,
  sharpnessGain: 1,
});

const createFallback = (photo: string): ProcessedImageResult => ({
  processedPhoto: photo,
  originalCroppedPhoto: photo,
  enhancedCroppedPhoto: photo,
  idRegion: defaultRegion(),
  glareBoxes: [],
  metrics: defaultMetrics(),
  isEnhanced: false,
  cropApplied: false,
  metricsReliable: false,
  metricsReliabilityReason: "fallback",
});

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image-load-failed"));
    image.src = src;
  });

export const detectIdRegion = (imageData: ImageData): NormalizedRegion => {
  const { data, width, height } = imageData;
  if (width < 32 || height < 32) {
    return defaultRegion();
  }

  const margin = Math.max(2, Math.floor(Math.min(width, height) * 0.03));
  const edgeThreshold = 68;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let edgeCount = 0;

  for (let y = margin + 1; y < height - margin - 1; y += 1) {
    for (let x = margin + 1; x < width - margin - 1; x += 1) {
      const p = (y * width + x) * 4;
      const left = p - 4;
      const right = p + 4;
      const top = p - width * 4;
      const bottom = p + width * 4;

      const lum = getLuminance(data, p);
      const gx = Math.abs(lum - getLuminance(data, left)) + Math.abs(lum - getLuminance(data, right));
      const gy = Math.abs(lum - getLuminance(data, top)) + Math.abs(lum - getLuminance(data, bottom));
      const edge = gx + gy;

      if (edge > edgeThreshold) {
        edgeCount += 1;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (edgeCount < width * height * 0.004 || maxX <= minX || maxY <= minY) {
    return defaultRegion();
  }

  let left = minX;
  let top = minY;
  let right = maxX;
  let bottom = maxY;

  const padX = Math.floor((right - left) * 0.08);
  const padY = Math.floor((bottom - top) * 0.08);
  left = clamp(left - padX, 0, width - 1);
  right = clamp(right + padX, 1, width);
  top = clamp(top - padY, 0, height - 1);
  bottom = clamp(bottom + padY, 1, height);

  const regionWidth = right - left;
  const regionHeight = bottom - top;
  const regionCenterX = left + regionWidth / 2;
  const regionCenterY = top + regionHeight / 2;

  let adjustedWidth = regionWidth;
  let adjustedHeight = regionHeight;
  const currentRatio = regionWidth / Math.max(1, regionHeight);

  if (currentRatio > ID_ASPECT_RATIO) {
    adjustedHeight = regionWidth / ID_ASPECT_RATIO;
  } else {
    adjustedWidth = regionHeight * ID_ASPECT_RATIO;
  }

  left = clamp(Math.round(regionCenterX - adjustedWidth / 2), 0, width - 1);
  right = clamp(Math.round(regionCenterX + adjustedWidth / 2), 1, width);
  top = clamp(Math.round(regionCenterY - adjustedHeight / 2), 0, height - 1);
  bottom = clamp(Math.round(regionCenterY + adjustedHeight / 2), 1, height);
  if (right <= left) {
    right = Math.min(width, left + 1);
  }
  if (bottom <= top) {
    bottom = Math.min(height, top + 1);
  }

  const confidence = clamp(edgeCount / (width * height * 0.08), 0.3, 0.99);

  return {
    x: left / width,
    y: top / height,
    width: clamp((right - left) / width, 0.2, 0.98),
    height: clamp((bottom - top) / height, 0.2, 0.98),
    confidence,
  };
};

const getRegionBounds = (region: NormalizedRegion, width: number, height: number) => {
  const left = clamp(Math.round(region.x * width), 0, width - 1);
  const top = clamp(Math.round(region.y * height), 0, height - 1);
  const right = clamp(Math.round((region.x + region.width) * width), left + 1, width);
  const bottom = clamp(Math.round((region.y + region.height) * height), top + 1, height);
  return { left, top, right, bottom };
};

export const isReliableDetection = (confidence: number) => confidence >= MIN_RELIABLE_CONFIDENCE;

export const computeAutoCropRegion = (
  region: NormalizedRegion,
  width: number,
  height: number,
  paddingRatio = CROP_PADDING_RATIO,
): NormalizedRegion => {
  const bounds = getRegionBounds(region, width, height);
  const regionWidth = bounds.right - bounds.left;
  const regionHeight = bounds.bottom - bounds.top;
  const padX = Math.round(regionWidth * paddingRatio);
  const padY = Math.round(regionHeight * paddingRatio);

  let left = bounds.left - padX;
  let right = bounds.right + padX;
  let top = bounds.top - padY;
  let bottom = bounds.bottom + padY;

  // Expand to target aspect ratio while preserving center.
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;
  let targetWidth = right - left;
  let targetHeight = bottom - top;
  const currentRatio = targetWidth / Math.max(1, targetHeight);
  if (currentRatio > ID_ASPECT_RATIO) {
    targetHeight = targetWidth / ID_ASPECT_RATIO;
  } else {
    targetWidth = targetHeight * ID_ASPECT_RATIO;
  }

  left = Math.round(centerX - targetWidth / 2);
  right = Math.round(centerX + targetWidth / 2);
  top = Math.round(centerY - targetHeight / 2);
  bottom = Math.round(centerY + targetHeight / 2);

  // Scale down uniformly when bounds overflow, preserving aspect ratio.
  const halfWidth = Math.max(0.5, targetWidth / 2);
  const halfHeight = Math.max(0.5, targetHeight / 2);
  const maxHalfWidth = Math.max(0.5, Math.min(centerX, width - centerX));
  const maxHalfHeight = Math.max(0.5, Math.min(centerY, height - centerY));
  const fitScale = Math.min(1, maxHalfWidth / halfWidth, maxHalfHeight / halfHeight);

  const fittedHalfWidth = halfWidth * fitScale;
  const fittedHalfHeight = halfHeight * fitScale;
  left = clamp(Math.round(centerX - fittedHalfWidth), 0, width - 1);
  right = clamp(Math.round(centerX + fittedHalfWidth), left + 1, width);
  top = clamp(Math.round(centerY - fittedHalfHeight), 0, height - 1);
  bottom = clamp(Math.round(centerY + fittedHalfHeight), top + 1, height);

  return {
    x: left / width,
    y: top / height,
    width: (right - left) / width,
    height: (bottom - top) / height,
    confidence: region.confidence,
  };
};

const createRegionContext = (
  sourceCanvas: HTMLCanvasElement,
  region: NormalizedRegion,
) => {
  const bounds = getRegionBounds(region, sourceCanvas.width, sourceCanvas.height);
  const regionWidth = Math.max(1, bounds.right - bounds.left);
  const regionHeight = Math.max(1, bounds.bottom - bounds.top);

  const regionCanvas = document.createElement("canvas");
  regionCanvas.width = regionWidth;
  regionCanvas.height = regionHeight;
  const regionContext = regionCanvas.getContext("2d", { willReadFrequently: true });
  if (!regionContext) {
    return null;
  }

  regionContext.drawImage(
    sourceCanvas,
    bounds.left,
    bounds.top,
    regionWidth,
    regionHeight,
    0,
    0,
    regionWidth,
    regionHeight,
  );

  const regionImageData = regionContext.getImageData(0, 0, regionWidth, regionHeight);
  return { regionCanvas, regionContext, regionImageData };
};

const detectGlare = (imageData: ImageData, region: NormalizedRegion) => {
  const { data, width, height } = imageData;
  const mask = new Uint8Array(width * height);
  const boxes: Array<{ x: number; y: number; width: number; height: number }> = [];
  const { left, top, right, bottom } = getRegionBounds(region, width, height);
  const blockSize = 12;
  const brightThreshold = 238;
  const saturationThreshold = 30;
  let glarePixels = 0;

  for (let by = top; by < bottom; by += blockSize) {
    for (let bx = left; bx < right; bx += blockSize) {
      let brightInBlock = 0;
      let pixelsInBlock = 0;
      const blockRight = Math.min(right, bx + blockSize);
      const blockBottom = Math.min(bottom, by + blockSize);

      for (let y = by; y < blockBottom; y += 1) {
        for (let x = bx; x < blockRight; x += 1) {
          const pixel = (y * width + x) * 4;
          const r = data[pixel];
          const g = data[pixel + 1];
          const b = data[pixel + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = getLuminance(data, pixel);

          pixelsInBlock += 1;
          if (lum > brightThreshold && max - min < saturationThreshold) {
            brightInBlock += 1;
          }
        }
      }

      const brightDensity = pixelsInBlock ? brightInBlock / pixelsInBlock : 0;
      if (brightDensity > 0.35) {
        boxes.push({
          x: bx / width,
          y: by / height,
          width: (blockRight - bx) / width,
          height: (blockBottom - by) / height,
        });

        for (let y = by; y < blockBottom; y += 1) {
          for (let x = bx; x < blockRight; x += 1) {
            const idx = y * width + x;
            if (!mask[idx]) {
              mask[idx] = 1;
              glarePixels += 1;
            }
          }
        }
      }
    }
  }

  const regionArea = Math.max(1, (right - left) * (bottom - top));
  return {
    mask,
    boxes: boxes.slice(0, 40),
    glareRatio: glarePixels / regionArea,
  };
};

const smoothGlare = (source: Uint8ClampedArray, mask: Uint8Array, width: number, height: number) => {
  const result = new Uint8ClampedArray(source);
  const radius = 2;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      if (!mask[idx]) {
        continue;
      }

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;

      for (let ny = Math.max(0, y - radius); ny <= Math.min(height - 1, y + radius); ny += 1) {
        for (let nx = Math.max(0, x - radius); nx <= Math.min(width - 1, x + radius); nx += 1) {
          const nIdx = ny * width + nx;
          if (mask[nIdx]) {
            continue;
          }
          const p = nIdx * 4;
          sumR += source[p];
          sumG += source[p + 1];
          sumB += source[p + 2];
          count += 1;
        }
      }

      const p = idx * 4;
      if (count > 0) {
        result[p] = Math.round(sumR / count);
        result[p + 1] = Math.round(sumG / count);
        result[p + 2] = Math.round(sumB / count);
      } else {
        result[p] = Math.max(0, source[p] - 32);
        result[p + 1] = Math.max(0, source[p + 1] - 32);
        result[p + 2] = Math.max(0, source[p + 2] - 32);
      }
    }
  }

  return result;
};

const computePercentile = (histogram: number[], targetCount: number) => {
  let cumulative = 0;
  for (let i = 0; i < histogram.length; i += 1) {
    cumulative += histogram[i];
    if (cumulative >= targetCount) {
      return i;
    }
  }
  return 255;
};

const stretchContrast = (data: Uint8ClampedArray) => {
  const histogram = new Array<number>(256).fill(0);

  for (let p = 0; p < data.length; p += 4) {
    const lum = Math.round(data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114);
    histogram[lum] += 1;
  }

  const pixelCount = Math.max(1, data.length / 4);
  const low = computePercentile(histogram, Math.floor(pixelCount * 0.01)); // Aggressive: 1%
  const high = computePercentile(histogram, Math.floor(pixelCount * 0.99)); // Aggressive: 99%
  const range = Math.max(24, high - low);

  const adjusted = new Uint8ClampedArray(data.length);
  for (let p = 0; p < data.length; p += 4) {
    adjusted[p] = clamp(((data[p] - low) * 255) / range, 0, 255);
    adjusted[p + 1] = clamp(((data[p + 1] - low) * 255) / range, 0, 255);
    adjusted[p + 2] = clamp(((data[p + 2] - low) * 255) / range, 0, 255);
    adjusted[p + 3] = data[p + 3];
  }
  return adjusted;
};

// 3x3 Median Filter to reduce noise before sharpening
const applyDenoise = (data: Uint8ClampedArray, width: number, height: number) => {
  const result = new Uint8ClampedArray(data.length);
  const windowSize = 3;
  const offset = Math.floor(windowSize / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      const neighborhoodR: number[] = [];
      const neighborhoodG: number[] = [];
      const neighborhoodB: number[] = [];

      for (let wy = -offset; wy <= offset; wy++) {
        for (let wx = -offset; wx <= offset; wx++) {
          const ny = Math.min(Math.max(y + wy, 0), height - 1);
          const nx = Math.min(Math.max(x + wx, 0), width - 1);
          const np = (ny * width + nx) * 4;
          neighborhoodR.push(data[np]);
          neighborhoodG.push(data[np + 1]);
          neighborhoodB.push(data[np + 2]);
        }
      }

      neighborhoodR.sort((a, b) => a - b);
      neighborhoodG.sort((a, b) => a - b);
      neighborhoodB.sort((a, b) => a - b);

      const mid = Math.floor(neighborhoodR.length / 2);
      result[p] = neighborhoodR[mid];
      result[p + 1] = neighborhoodG[mid];
      result[p + 2] = neighborhoodB[mid];
      result[p + 3] = data[p + 3]; // Preserve alpha
    }
  }
  return result;
};

const applyUnsharpMask = (data: Uint8ClampedArray, width: number, height: number) => {
  const result = new Uint8ClampedArray(data.length);
  const amount = 1.5; // Stronger sharpening
  const threshold = 10; // Avoid sharpening noise

  // Approximate Gaussian Blur with a 3x3 weighted kernel
  const kernel = [
    1, 2, 1,
    2, 4, 2,
    1, 2, 1
  ];
  const kernelSum = 16;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4;
      
      for (let c = 0; c < 3; c += 1) {
        let sum = 0;
        
        // Convolve
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const ny = clamp(y + ky, 0, height - 1);
            const nx = clamp(x + kx, 0, width - 1);
            const np = (ny * width + nx) * 4 + c;
            const kIdx = (ky + 1) * 3 + (kx + 1);
            sum += data[np] * kernel[kIdx];
          }
        }
        
        const blurred = sum / kernelSum;
        const diff = data[p + c] - blurred;
        
        // Only sharpen if difference is significant (thresholding)
        if (Math.abs(diff) > threshold) {
           const value = data[p + c] + amount * diff;
           result[p + c] = clamp(Math.round(value), 0, 255);
        } else {
           result[p + c] = data[p + c];
        }
      }
      result[p + 3] = data[p + 3];
    }
  }
  return result;
};

const estimateSharpness = (imageData: ImageData, region: NormalizedRegion) => {
  const { data, width, height } = imageData;
  const { left, top, right, bottom } = getRegionBounds(region, width, height);
  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = Math.max(top + 1, 1); y < Math.min(bottom - 1, height - 1); y += 1) {
    for (let x = Math.max(left + 1, 1); x < Math.min(right - 1, width - 1); x += 1) {
      const center = (y * width + x) * 4;
      const leftPixel = center - 4;
      const rightPixel = center + 4;
      const topPixel = center - width * 4;
      const bottomPixel = center + width * 4;

      const lap =
        getLuminance(data, topPixel) +
        getLuminance(data, leftPixel) -
        4 * getLuminance(data, center) +
        getLuminance(data, rightPixel) +
        getLuminance(data, bottomPixel);

      sum += lap;
      sumSq += lap * lap;
      count += 1;
    }
  }

  if (!count) {
    return 0;
  }
  const mean = sum / count;
  return Math.max(0, sumSq / count - mean * mean);
};

const glareRatioFromMask = (mask: Uint8Array, region: NormalizedRegion, width: number, height: number) => {
  const { left, top, right, bottom } = getRegionBounds(region, width, height);
  let flagged = 0;
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      flagged += mask[y * width + x];
    }
  }
  return flagged / Math.max(1, (right - left) * (bottom - top));
};

const buildImageData = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  pixels: Uint8ClampedArray,
) => {
  const imageData = context.createImageData(width, height);
  imageData.data.set(pixels);
  return imageData;
};

export const processCapturedImage = async (photo: string): Promise<ProcessedImageResult> => {
  const isJSDOM = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
  if (isJSDOM || typeof document === "undefined") {
    return createFallback(photo);
  }

  try {
    const image = await loadImage(photo);
    const canvas = document.createElement("canvas");
    const width = Math.max(1, image.naturalWidth || image.width);
    const height = Math.max(1, image.naturalHeight || image.height);
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return createFallback(photo);
    }

    context.drawImage(image, 0, 0, width, height);
    const sourceImageData = context.getImageData(0, 0, width, height);
    const detectedRegion = detectIdRegion(sourceImageData);
    const metricsReliable = isReliableDetection(detectedRegion.confidence);
    const cropRegion = metricsReliable
      ? computeAutoCropRegion(detectedRegion, width, height)
      : ({
          x: 0,
          y: 0,
          width: 1,
          height: 1,
          confidence: detectedRegion.confidence,
        } satisfies NormalizedRegion);
    const cropApplied = metricsReliable;

    const regionContextResult = createRegionContext(canvas, cropRegion);
    if (!regionContextResult) {
      return createFallback(photo);
    }

    const { regionCanvas, regionContext, regionImageData } = regionContextResult;
    const regionWidth = regionCanvas.width;
    const regionHeight = regionCanvas.height;
    const metricRegion = cropApplied
      ? ({
          x: 0,
          y: 0,
          width: 1,
          height: 1,
          confidence: detectedRegion.confidence,
        } satisfies NormalizedRegion)
      : detectedRegion;

    const sharpnessBefore = estimateSharpness(regionImageData, metricRegion);
    const glareDetection = detectGlare(regionImageData, metricRegion);
    
    // Processing Pipeline:
    // 1. Remove Glare
    const deGlaredPixels = smoothGlare(regionImageData.data, glareDetection.mask, regionWidth, regionHeight);
    
    // 2. Denoise (New Step) - Reduce grain before sharpening
    const denoisedPixels = applyDenoise(deGlaredPixels, regionWidth, regionHeight);

    // 3. Stretch Contrast (Tuned)
    const contrastPixels = stretchContrast(denoisedPixels);
    
    // 4. Sharpen (Improved Unsharp Mask)
    const sharpenedPixels = applyUnsharpMask(contrastPixels, regionWidth, regionHeight);
    
    const enhancedImageData = buildImageData(regionContext, regionWidth, regionHeight, sharpenedPixels);

    const glareAfterMask = detectGlare(enhancedImageData, metricRegion).mask;
    const glareRatioAfter = glareRatioFromMask(glareAfterMask, metricRegion, regionWidth, regionHeight);
    const sharpnessAfter = estimateSharpness(enhancedImageData, metricRegion);

    const originalCroppedPhoto = regionCanvas.toDataURL("image/jpeg", 0.94);
    regionContext.putImageData(enhancedImageData, 0, 0);
    const enhancedCroppedPhoto = regionCanvas.toDataURL("image/jpeg", 0.94);

    return {
      processedPhoto: enhancedCroppedPhoto,
      originalCroppedPhoto,
      enhancedCroppedPhoto,
      idRegion: detectedRegion,
      glareBoxes: glareDetection.boxes,
      metrics: {
        glareRatioBefore: glareDetection.glareRatio,
        glareRatioAfter,
        sharpnessBefore,
        sharpnessAfter,
        sharpnessGain: sharpnessBefore > 0 ? sharpnessAfter / sharpnessBefore : 1,
      },
      isEnhanced: true,
      cropApplied,
      metricsReliable,
      metricsReliabilityReason: metricsReliable ? "ok" : "low-confidence",
    };
  } catch {
    return createFallback(photo);
  }
};
