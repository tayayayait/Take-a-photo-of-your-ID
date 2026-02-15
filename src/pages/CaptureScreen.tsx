import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HelpCircle, X, Zap } from "lucide-react";

import { evaluateFrameQuality, type GlareBox, type QualityState } from "@/features/capture/qualityEngine";
import { calculateGuideRoi } from "@/features/capture/guideRoi";
import { useCaptureSettings } from "@/features/settings/settingsStore";

const ID_ASPECT_RATIO = 1.586;
const ANALYZE_INTERVAL_MS = 200;

const initialQuality: QualityState = {
  frame: "checking",
  angle: "checking",
  focus: "checking",
  glare: "checking",
};

const CaptureScreen = () => {
  const navigate = useNavigate();
  const { settings } = useCaptureSettings();

  const videoRef = useRef<HTMLVideoElement>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previousFrameRef = useRef<Float32Array | null>(null);
  const qualityLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [quality, setQuality] = useState<QualityState>(initialQuality);
  const [guidanceText, setGuidanceText] = useState("신분증을 프레임에 맞춰주세요");
  const [glareBoxes, setGlareBoxes] = useState<GlareBox[]>([]);
  const [isFlashOn, setIsFlashOn] = useState(false);

  const allOk = useMemo(
    () => quality.frame === "ok" && quality.angle === "ok" && quality.focus === "ok" && quality.glare === "ok",
    [quality],
  );

  const getGuideRoi = useCallback((video: HTMLVideoElement) => {
    return calculateGuideRoi({
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      elementWidth: video.clientWidth || video.videoWidth,
      elementHeight: video.clientHeight || video.videoHeight,
      aspectRatio: ID_ASPECT_RATIO,
      framePaddingX: 16,
    });
  }, []);

  const stopCamera = useCallback(() => {
    if (qualityLoopRef.current) {
      clearInterval(qualityLoopRef.current);
      qualityLoopRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const playShutterSound = useCallback(() => {
    if (!settings.shutterSoundEnabled) {
      return;
    }
    try {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = 920;
      gain.gain.value = 0.05;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.08);
      void context.close();
    } catch {
      // Ignore browser audio restrictions.
    }
  }, [settings.shutterSoundEnabled]);

  const capturePhoto = useCallback(
    (source: "auto" | "manual") => {
      const video = videoRef.current;
      const canvas = captureCanvasRef.current;
      if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
        return;
      }

      const roi = getGuideRoi(video);
      if (!roi) {
        return;
      }

      canvas.width = Math.max(1, Math.round(roi.sourceWidth));
      canvas.height = Math.max(1, Math.round(roi.sourceHeight));
      const context = canvas.getContext("2d");
      if (!context) {
        return;
      }

      context.drawImage(
        video,
        roi.sourceX,
        roi.sourceY,
        roi.sourceWidth,
        roi.sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      if (source === "auto") {
        playShutterSound();
      }

      stopCamera();
      navigate("/review", {
        state: {
          photo: dataUrl,
          captureGate: {
            frame: quality.frame,
            angle: quality.angle,
            focus: quality.focus,
            glare: quality.glare,
            allOk,
          },
        },
      });
    },
    [allOk, getGuideRoi, navigate, playShutterSound, quality.angle, quality.focus, quality.frame, quality.glare, stopCamera],
  );

  const analyzeFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      return;
    }

    if (!analysisCanvasRef.current) {
      analysisCanvasRef.current = document.createElement("canvas");
    }

    const canvas = analysisCanvasRef.current;
    // Analysis resolution (enough for edge detection, but not too heavy)
    const targetWidth = 320;
    const targetHeight = Math.round(targetWidth / ID_ASPECT_RATIO);
    
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return;
    }

    const roi = getGuideRoi(video);
    if (!roi) {
      return;
    }

    context.drawImage(video, roi.sourceX, roi.sourceY, roi.sourceWidth, roi.sourceHeight, 0, 0, targetWidth, targetHeight);
    
    const imageData = context.getImageData(0, 0, targetWidth, targetHeight);
    const result = evaluateFrameQuality(imageData, previousFrameRef.current);
    previousFrameRef.current = result.nextFrame;

    setQuality(result.quality);
    setGuidanceText(result.guidance);
    setGlareBoxes(result.glareBoxes);
  }, [getGuideRoi]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    void startCamera();
    qualityLoopRef.current = setInterval(analyzeFrame, ANALYZE_INTERVAL_MS);

    return () => {
      stopCamera();
    };
  }, [analyzeFrame, startCamera, stopCamera]);

  useEffect(() => {
    const canAutoCapture = settings.autoCaptureEnabled && allOk;
    if (!canAutoCapture) {
      return;
    }
    capturePhoto("auto");
  }, [allOk, capturePhoto, settings.autoCaptureEnabled]);

  const toggleFlash = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) {
      return;
    }

    const capabilities = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
    if (!("torch" in capabilities)) {
      return;
    }

    const next = !isFlashOn;
    await track.applyConstraints({
      advanced: [{ torch: next } as MediaTrackConstraintSet],
    });
    setIsFlashOn(next);
  }, [isFlashOn]);

  const handleManualCapture = () => {
    capturePhoto("manual");
  };

  const frameBorderColor = allOk
    ? "border-camera-frame-ok"
    : quality.frame === "fail" || quality.angle === "fail" || quality.focus === "fail" || quality.glare === "fail"
      ? "border-camera-frame-bad"
      : "border-camera-frame-idle";

  const getStatusChip = (label: string, status: QualityState[keyof QualityState]) => {
    const colorClass =
      status === "ok"
        ? "bg-success/20 text-success"
        : status === "fail"
          ? "bg-destructive/20 text-destructive"
          : "bg-white/10 text-white/70";

    return (
      <span
        key={label}
        className={`inline-flex h-[28px] items-center gap-space-1 rounded-xs px-space-3 text-label ${colorClass}`}
      >
        {status === "ok" ? "OK" : status === "fail" ? "FAIL" : "..."} {label}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-camera-bg">
      <canvas ref={captureCanvasRef} className="hidden" />

      <div className="relative z-header flex h-[56px] items-center justify-between px-space-4 safe-area-top">
        <button
          onClick={() => navigate("/")}
          className="flex h-[44px] w-[44px] items-center justify-center text-white"
          aria-label="닫기"
        >
          <X className="h-6 w-6" />
        </button>
        <div className="flex gap-space-2">
          <button
            onClick={() => void toggleFlash()}
            className={`flex h-[44px] w-[44px] items-center justify-center ${isFlashOn ? "text-warning" : "text-white"}`}
            aria-label="플래시"
          >
            <Zap className="h-6 w-6" />
          </button>
          <button
            onClick={() => navigate("/settings")}
            className="flex h-[44px] w-[44px] items-center justify-center text-white"
            aria-label="도움말"
          >
            <HelpCircle className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="relative z-overlay flex flex-wrap justify-center gap-space-2 px-space-4 pb-space-2 pt-space-2">
        {getStatusChip("프레임", quality.frame)}
        {getStatusChip("각도", quality.angle)}
        {getStatusChip("초점", quality.focus)}
        {getStatusChip("빛반사", quality.glare)}
      </div>

      <div className="relative flex flex-1 items-center justify-center px-space-4">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" />

        <div className="absolute inset-0 z-overlay flex items-center justify-center px-space-4">
          <div
            className={`relative border-2 ${frameBorderColor} rounded-camera-frame shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] transition-colors duration-base ease-standard`}
            style={{
              width: "calc(100vw - 32px)",
              aspectRatio: `${ID_ASPECT_RATIO}`,
            }}
          >
            <div className="absolute -left-[1px] -top-[1px] h-6 w-6 rounded-tl-camera-frame border-l-[3px] border-t-[3px] border-inherit" />
            <div className="absolute -right-[1px] -top-[1px] h-6 w-6 rounded-tr-camera-frame border-r-[3px] border-t-[3px] border-inherit" />
            <div className="absolute -bottom-[1px] -left-[1px] h-6 w-6 rounded-bl-camera-frame border-b-[3px] border-l-[3px] border-inherit" />
            <div className="absolute -bottom-[1px] -right-[1px] h-6 w-6 rounded-br-camera-frame border-b-[3px] border-r-[3px] border-inherit" />

            {settings.glareOverlayEnabled
              ? glareBoxes.map((box, index) => (
                  <div
                    key={`${box.x}-${box.y}-${index}`}
                    className="absolute border border-camera-frame-bad bg-camera-glare-mask"
                    style={{
                      left: `${box.x * 100}%`,
                      top: `${box.y * 100}%`,
                      width: `${box.width * 100}%`,
                      height: `${box.height * 100}%`,
                    }}
                  />
                ))
              : null}
          </div>
        </div>

        <div className="absolute bottom-space-6 left-0 right-0 z-overlay text-center">
          <p className="text-label text-white/90">{guidanceText}</p>
        </div>
      </div>

      <div className="relative z-header flex h-[120px] flex-col items-center justify-center safe-area-bottom">
        <button
          onClick={handleManualCapture}
          className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-[4px] border-white/80 bg-white/20 transition-colors duration-fast active:bg-white/40"
          aria-label="촬영"
        >
          <div className="h-[56px] w-[56px] rounded-full bg-white" />
        </button>
      </div>
    </div>
  );
};

export default CaptureScreen;
