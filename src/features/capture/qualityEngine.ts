export type QualityStatus = "ok" | "fail" | "checking";

export interface QualityState {
  frame: QualityStatus;
  angle: QualityStatus;
  focus: QualityStatus;
  glare: QualityStatus;
}

export interface CaptureMetrics {
  frameCoverage: number;
  angleDegrees: number;
  focusVariance: number;
  glareRatio: number;
  motionScore: number;
}

export interface EngineThresholds {
  frameCoverageMin: number;
  maxAngleDegrees: number;
  focusVarianceMin: number;
  glareRatioMax: number;
  motionMax: number;
}

export interface GlareBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface QualityEvaluation {
  quality: QualityState;
  metrics: CaptureMetrics;
  guidance: string;
  glareBoxes: GlareBox[];
}

export const DEFAULT_THRESHOLDS: EngineThresholds = {
  frameCoverageMin: 0.15,
  maxAngleDegrees: 12,
  focusVarianceMin: 15,
  glareRatioMax: 0.15,
  motionMax: 24,
};

const normalizeGray = (imageData: ImageData) => {
  const { data, width, height } = imageData;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
    gray[i] = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
  }
  return { gray, width, height };
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const computeFocusVariance = (gray: Float32Array, width: number, height: number) => {
  let sum = 0;
  let sumSq = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const lap =
        gray[i - width] +
        gray[i - 1] -
        4 * gray[i] +
        gray[i + 1] +
        gray[i + width];
      sum += lap;
      sumSq += lap * lap;
      count += 1;
    }
  }
  if (!count) {
    return 0;
  }
  const mean = sum / count;
  return sumSq / count - mean * mean;
};

const computeGlare = (gray: Float32Array, width: number, height: number) => {
  let brightCount = 0;
  const boxes: GlareBox[] = [];
  const blockSize = 8;
  for (let by = 0; by < height; by += blockSize) {
    for (let bx = 0; bx < width; bx += blockSize) {
      let blockBright = 0;
      let blockPixels = 0;
      for (let y = by; y < Math.min(by + blockSize, height); y += 1) {
        for (let x = bx; x < Math.min(bx + blockSize, width); x += 1) {
          const value = gray[y * width + x];
          blockPixels += 1;
          if (value >= 245) {
            blockBright += 1;
          }
        }
      }
      brightCount += blockBright;
      const density = blockPixels ? blockBright / blockPixels : 0;
      if (density > 0.35) {
        boxes.push({
          x: bx / width,
          y: by / height,
          width: Math.min(blockSize, width - bx) / width,
          height: Math.min(blockSize, height - by) / height,
        });
      }
    }
  }
  return {
    glareRatio: gray.length ? brightCount / gray.length : 0,
    glareBoxes: boxes.slice(0, 24),
  };
};

const computeMotionScore = (current: Float32Array, previous: Float32Array | null) => {
  if (!previous || previous.length !== current.length) {
    return 0;
  }
  let diff = 0;
  for (let i = 0; i < current.length; i += 1) {
    diff += Math.abs(current[i] - previous[i]);
  }
  return diff / current.length;
};

const computeEdgeMetrics = (gray: Float32Array, width: number, height: number) => {
  // Define a margin for what we consider "the frame border"
  const margin = 10; // pixels
  const roiX = margin;
  const roiY = margin;
  const roiW = width - 2 * margin;
  const roiH = height - 2 * margin;

  let frameEdgePixels = 0;
  let dominantX = 0;
  let dominantY = 0;

  // We only scan the ROI border area to save perf and avoid internal text
  // Scan Top & Bottom rows
  for (let x = roiX; x < roiX + roiW; x++) {
    // Top edge
    const iTop = roiY * width + x;
    const gTop = Math.abs(gray[iTop - 1] - gray[iTop + 1]) + Math.abs(gray[iTop - width] - gray[iTop + width]);
    if (gTop > 40) frameEdgePixels++;

    // Bottom edge
    const iBot = (roiY + roiH) * width + x;
    const gBot = Math.abs(gray[iBot - 1] - gray[iBot + 1]) + Math.abs(gray[iBot - width] - gray[iBot + width]);
    if (gBot > 40) frameEdgePixels++;
  }

  // Scan Left & Right columns
  for (let y = roiY; y < roiY + roiH; y++) {
    // Left edge
    const iLeft = y * width + roiX;
    const gLeft = Math.abs(gray[iLeft - 1] - gray[iLeft + 1]) + Math.abs(gray[iLeft - width] - gray[iLeft + width]);
    if (gLeft > 40) frameEdgePixels++;

    // Right edge
    const iRight = y * width + (roiX + roiW);
    const gRight = Math.abs(gray[iRight - 1] - gray[iRight + 1]) + Math.abs(gray[iRight - width] - gray[iRight + width]);
    if (gRight > 40) frameEdgePixels++;
  }

  const perimeter = 2 * (roiW + roiH);
  // Calculate coverage as: Detected Edges / Total Perimeter
  // Ideally this should be close to 1.0 if the frame is perfectly aligned
  const frameCoverage = frameEdgePixels / perimeter;

  console.log(`Frame Coverage: ${frameCoverage.toFixed(2)} (Edges: ${frameEdgePixels}, Perimeter: ${perimeter})`);

  // Simple Angle Detection (using gradients from the center cross)
  // This is a simplified version; for robustness, we keep the previous dominant direction logic
  // but apply it only to the center to avoid border noise if needed.
  // For now, let's just use a basic check or keep previous angle logic if it was working.
  // To keep it simple and consistent with the new "border-only" approach, we can stick to 
  // the previous angle logic but maybe run it on a sub-sample?
  // Let's re-use the full scan for angle but keep it efficient.
  
  // Re-implementing a quick Sobel for angle on the center of the image
  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);
  const sampleSize = 40; // 40x40 patch in center
  
  for (let y = centerY - sampleSize; y < centerY + sampleSize; y++) {
    for (let x = centerX - sampleSize; x < centerX + sampleSize; x++) {
       const i = y * width + x;
       const gx = -gray[i - 1] + gray[i + 1];
       const gy = -gray[i - width] + gray[i + width];
       if (Math.abs(gx) > 20 || Math.abs(gy) > 20) {
         dominantX += Math.abs(gx);
         dominantY += Math.abs(gy);
       }
    }
  }

  const angleDegrees = Math.atan2(dominantY, dominantX || 1) * (180 / Math.PI) - 45;

  return { frameCoverage, angleDegrees: Math.abs(angleDegrees) };
};

export const evaluateFrameQuality = (
  imageData: ImageData,
  previousFrame: Float32Array | null,
  thresholds: EngineThresholds = DEFAULT_THRESHOLDS,
): QualityEvaluation & { nextFrame: Float32Array } => {
  const { gray, width, height } = normalizeGray(imageData);
  const focusVariance = computeFocusVariance(gray, width, height);
  const { glareRatio, glareBoxes } = computeGlare(gray, width, height);
  const motionScore = computeMotionScore(gray, previousFrame);
  const { frameCoverage, angleDegrees } = computeEdgeMetrics(gray, width, height);

  const frame = frameCoverage >= thresholds.frameCoverageMin ? "ok" : "fail";
  const angle = angleDegrees <= thresholds.maxAngleDegrees ? "ok" : "fail";
  const focus = focusVariance >= thresholds.focusVarianceMin && motionScore <= thresholds.motionMax ? "ok" : "fail";
  const glare = glareRatio <= thresholds.glareRatioMax ? "ok" : "fail";

  const quality: QualityState = { frame, angle, focus, glare };
  const guidance =
    frame === "fail"
      ? "신분증을 프레임 안에 맞춰주세요"
      : angle === "fail"
        ? "수평을 맞춰주세요"
        : focus === "fail"
          ? "휴대폰을 고정하세요"
          : glare === "fail"
            ? "빛반사를 줄여주세요"
            : "좋습니다! 잠시 유지해주세요";

  return {
    quality,
    guidance,
    glareBoxes,
    metrics: {
      frameCoverage: clamp(frameCoverage, 0, 1),
      angleDegrees,
      focusVariance,
      glareRatio: clamp(glareRatio, 0, 1),
      motionScore,
    },
    nextFrame: gray,
  };
};
