const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(Math.max(value, minimum), maximum);

const loadImage = (source: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image-load-failed"));
    image.src = source;
  });

const getLuminance = (data: Uint8ClampedArray, pixelOffset: number) =>
  data[pixelOffset] * 0.299 + data[pixelOffset + 1] * 0.587 + data[pixelOffset + 2] * 0.114;

const blendChannel = (baseValue: number, overlayValue: number, overlayWeight: number) =>
  Math.round(baseValue * (1 - overlayWeight) + overlayValue * overlayWeight);

export const applyTextPreservingUpscaleBlend = async (
  originalImage: string,
  upscaledImage: string,
): Promise<string> => {
  if (typeof document === "undefined") {
    return upscaledImage;
  }

  try {
    const [original, upscaled] = await Promise.all([loadImage(originalImage), loadImage(upscaledImage)]);
    const width = Math.max(1, upscaled.naturalWidth || upscaled.width);
    const height = Math.max(1, upscaled.naturalHeight || upscaled.height);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return upscaledImage;
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(original, 0, 0, width, height);
    const originalData = context.getImageData(0, 0, width, height);

    context.drawImage(upscaled, 0, 0, width, height);
    const upscaledData = context.getImageData(0, 0, width, height);

    const outputData = context.createImageData(width, height);
    outputData.data.set(upscaledData.data);

    const edgeThreshold = 30;
    const edgeRange = 90;
    const maxOriginalWeight = 0.82;

    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const pixelOffset = (y * width + x) * 4;
        const leftOffset = pixelOffset - 4;
        const rightOffset = pixelOffset + 4;
        const topOffset = pixelOffset - width * 4;
        const bottomOffset = pixelOffset + width * 4;

        const luminanceLeft = getLuminance(originalData.data, leftOffset);
        const luminanceRight = getLuminance(originalData.data, rightOffset);
        const luminanceTop = getLuminance(originalData.data, topOffset);
        const luminanceBottom = getLuminance(originalData.data, bottomOffset);

        const edgeMagnitude =
          Math.abs(luminanceRight - luminanceLeft) + Math.abs(luminanceBottom - luminanceTop);
        const edgeWeight = clamp((edgeMagnitude - edgeThreshold) / edgeRange, 0, 1);
        const originalWeight = edgeWeight * maxOriginalWeight;

        outputData.data[pixelOffset] = blendChannel(
          upscaledData.data[pixelOffset],
          originalData.data[pixelOffset],
          originalWeight,
        );
        outputData.data[pixelOffset + 1] = blendChannel(
          upscaledData.data[pixelOffset + 1],
          originalData.data[pixelOffset + 1],
          originalWeight,
        );
        outputData.data[pixelOffset + 2] = blendChannel(
          upscaledData.data[pixelOffset + 2],
          originalData.data[pixelOffset + 2],
          originalWeight,
        );
        outputData.data[pixelOffset + 3] = upscaledData.data[pixelOffset + 3];
      }
    }

    context.putImageData(outputData, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.96);
  } catch {
    return upscaledImage;
  }
};
