export interface GuideRoi {
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
}

interface CalculateGuideRoiInput {
  videoWidth: number;
  videoHeight: number;
  elementWidth: number;
  elementHeight: number;
  aspectRatio: number;
  framePaddingX?: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const calculateGuideRoi = ({
  videoWidth,
  videoHeight,
  elementWidth,
  elementHeight,
  aspectRatio,
  framePaddingX = 16,
}: CalculateGuideRoiInput): GuideRoi | null => {
  if (
    videoWidth <= 0 ||
    videoHeight <= 0 ||
    elementWidth <= 0 ||
    elementHeight <= 0 ||
    aspectRatio <= 0
  ) {
    return null;
  }

  // Map the guide box in the object-cover viewport back to source coordinates.
  const scale = Math.max(elementWidth / videoWidth, elementHeight / videoHeight);
  const visibleWidth = elementWidth / scale;
  const visibleHeight = elementHeight / scale;
  const visibleX = (videoWidth - visibleWidth) / 2;
  const visibleY = (videoHeight - visibleHeight) / 2;

  const maxGuideWidthByPadding = Math.max(1, elementWidth - framePaddingX * 2);
  const maxGuideWidthByHeight = elementHeight * aspectRatio;
  const guideBoxWidthUI = Math.max(1, Math.min(maxGuideWidthByPadding, maxGuideWidthByHeight));
  const guideBoxHeightUI = guideBoxWidthUI / aspectRatio;
  const guideBoxXUI = (elementWidth - guideBoxWidthUI) / 2;
  const guideBoxYUI = (elementHeight - guideBoxHeightUI) / 2;

  const sourceX = visibleX + guideBoxXUI / scale;
  const sourceY = visibleY + guideBoxYUI / scale;
  const sourceWidth = guideBoxWidthUI / scale;
  const sourceHeight = guideBoxHeightUI / scale;

  const clampedX = clamp(sourceX, 0, videoWidth - 1);
  const clampedY = clamp(sourceY, 0, videoHeight - 1);
  const maxWidth = Math.max(1, videoWidth - clampedX);
  const maxHeight = Math.max(1, videoHeight - clampedY);

  return {
    sourceX: clampedX,
    sourceY: clampedY,
    sourceWidth: clamp(sourceWidth, 1, maxWidth),
    sourceHeight: clamp(sourceHeight, 1, maxHeight),
  };
};
