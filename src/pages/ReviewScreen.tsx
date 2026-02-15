import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { RotateCcw, Check, AlertTriangle, Loader2, Info, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { analyzeImageQuality, type ImageQualityResult } from "@/lib/gemini";
import { processCapturedImage, type ProcessedImageResult } from "@/features/capture/imageProcessing";
import { upscaleImage } from "@/features/capture/googleCloudUpscale";
import { applyTextPreservingUpscaleBlend } from "@/features/capture/textPreservingUpscale";
import type { QualityStatus } from "@/features/capture/qualityEngine";

interface CaptureGateState {
  frame: QualityStatus;
  angle: QualityStatus;
  focus: QualityStatus;
  glare: QualityStatus;
  allOk: boolean;
}

interface ReviewLocationState {
  photo?: string;
  captureGate?: CaptureGateState;
}

type PhotoSource = "original" | "enhanced";

const statusLabel = (status: QualityStatus) => {
  if (status === "ok") return "OK";
  if (status === "fail") return "FAIL";
  return "CHECK";
};

const UPSCALE_TOAST_BY_CODE: Record<string, string> = {
  INVALID_INPUT: "업스케일할 이미지가 비어 있습니다.",
  MISSING_GOOGLE_CREDENTIALS: "서버 업스케일 설정이 누락되었습니다. 관리자에게 문의해주세요.",
  INVALID_GOOGLE_CREDENTIALS_JSON: "서버 인증 정보가 올바르지 않습니다. 관리자에게 문의해주세요.",
  VERTEX_API_ERROR: "AI 고해상도 변환 서비스 호출에 실패했습니다. 잠시 후 다시 시도해주세요.",
  INTERNAL_ERROR: "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
};

const ReviewScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as ReviewLocationState | null) ?? null;
  const photo = locationState?.photo;
  const captureGate = locationState?.captureGate;

  const [isProcessing, setIsProcessing] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [isUpscaling, setIsUpscaling] = useState(false);
  const [processed, setProcessed] = useState<ProcessedImageResult | null>(null);
  const [analysis, setAnalysis] = useState<ImageQualityResult | null>(null);
  const [selectedSource, setSelectedSource] = useState<PhotoSource>("enhanced");

  useEffect(() => {
    if (!photo) {
      navigate("/capture", { replace: true });
      return;
    }

    let active = true;
    const runPipeline = async () => {
      setIsProcessing(true);
      setIsAnalyzing(true);

      const processedResult = await processCapturedImage(photo);
      if (!active) {
        return;
      }

      setProcessed(processedResult);
      setIsProcessing(false);
      if (!processedResult.isEnhanced) {
        setSelectedSource("original");
      }

      const result = await analyzeImageQuality(processedResult.enhancedCroppedPhoto);
      if (!active) {
        return;
      }

      setAnalysis(result);
      setIsAnalyzing(false);
    };

    void runPipeline();
    return () => {
      active = false;
    };
  }, [navigate, photo]);

  const previewPhoto = useMemo(() => {
    if (!photo) {
      return "";
    }
    if (!processed) {
      return photo;
    }
    if (selectedSource === "enhanced" && processed.isEnhanced) {
      return processed.enhancedCroppedPhoto;
    }
    return processed.originalCroppedPhoto;
  }, [photo, processed, selectedSource]);

  if (!photo) return null;

  const handleRetake = () => {
    navigate("/capture");
  };

  const handleUse = () => {
    navigate("/upload", {
      state: {
        photo: previewPhoto,
        originalPhoto: processed?.originalCroppedPhoto ?? photo,
        analysis,
        processing: processed,
      },
    });
  };

  const handleUpscale = async () => {
    const upscaleSource = processed?.originalCroppedPhoto ?? processed?.enhancedCroppedPhoto;
    if (!upscaleSource) return;

    setIsUpscaling(true);
    toast.info("AI 고해상도 변환 중입니다... (약 5-10초 소요)");

    try {
      const result = await upscaleImage(upscaleSource, { upscaleFactor: "2x" });
      
      if (result.upscaledImage) {
        const textPreservingImage = await applyTextPreservingUpscaleBlend(
          upscaleSource,
          result.upscaledImage,
        );
        setProcessed((prev) =>
          prev ? { ...prev, enhancedCroppedPhoto: textPreservingImage } : null,
        );
        setSelectedSource("enhanced");
        toast.success("고해상도 변환 완료!");
        
        // Re-analyze the new high-res image
        setIsAnalyzing(true);
        const newAnalysis = await analyzeImageQuality(textPreservingImage);
        setAnalysis(newAnalysis);
        setIsAnalyzing(false);
      } else {
        const mappedMessage =
          (result.errorCode ? UPSCALE_TOAST_BY_CODE[result.errorCode] : undefined) ||
          result.error ||
          "AI 고해상도 변환에 실패했습니다.";
        toast.error(mappedMessage);
      }
    } catch {
      toast.error("변환 중 오류가 발생했습니다.");
    } finally {
      setIsUpscaling(false);
    }
  };

  const bypassLabel = analysis?.source === "gemini" && !analysis.isGood;

  return (
    <div className="flex min-h-screen flex-col bg-surface-alt safe-area-top safe-area-bottom">
      <div className="flex h-[56px] items-center justify-center px-space-4">
        <h1 className="text-h1 text-foreground">보정 결과 확인</h1>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-space-4 px-space-4 py-space-4">
        <div className="grid w-full max-w-sm grid-cols-2 gap-space-2 rounded-md border bg-background p-space-1">
          <button
            type="button"
            onClick={() => setSelectedSource("original")}
            className={`rounded-sm px-space-3 py-space-2 text-label transition-colors ${
              selectedSource === "original" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            원본
          </button>
          <button
            type="button"
            onClick={() => setSelectedSource("enhanced")}
            disabled={!processed?.isEnhanced}
            className={`rounded-sm px-space-3 py-space-2 text-label transition-colors ${
              selectedSource === "enhanced" && processed?.isEnhanced
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            자동 보정
          </button>
        </div>

        <div className="relative w-full overflow-hidden rounded-md border shadow-sm">
          <img
            src={previewPhoto}
            alt={selectedSource === "enhanced" ? "자동 보정된 신분증" : "촬영된 신분증 원본"}
            className="w-full object-contain"
            style={{ aspectRatio: `${1.586}` }}
          />

          {(isProcessing || isAnalyzing || isUpscaling) && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-space-2 text-white">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="text-label">
                  {isUpscaling ? "AI 고해상도 변환 중..." : isProcessing ? "이미지 자동 보정 중..." : "AI 품질 분석 중..."}
                </span>
              </div>
            </div>
          )}
        </div>

        {captureGate ? (
          <div className="w-full max-w-sm rounded-sm border bg-background px-space-3 py-space-3">
            <p className="text-caption text-muted-foreground">촬영 가이드 상태</p>
            <p className={`text-label ${captureGate.allOk ? "text-success" : "text-warning"}`}>
              {captureGate.allOk ? "4개 기준 통과" : "4개 기준 일부 미통과"}
            </p>
            <div className="mt-space-2 flex flex-wrap gap-space-2 text-caption text-muted-foreground">
              <span>프레임 {statusLabel(captureGate.frame)}</span>
              <span>각도 {statusLabel(captureGate.angle)}</span>
              <span>초점 {statusLabel(captureGate.focus)}</span>
              <span>빛반사 {statusLabel(captureGate.glare)}</span>
            </div>
          </div>
        ) : null}

        {!isAnalyzing && analysis ? (
          <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4">
            {analysis.source === "fallback" ? (
              <Alert className="border-border bg-background text-foreground">
                <Info className="h-4 w-4" />
                <AlertTitle>AI 분석 미실행</AlertTitle>
                <AlertDescription>
                  {analysis.issues[0] ?? "AI 분석 결과를 가져오지 못했습니다."}
                </AlertDescription>
              </Alert>
            ) : analysis.isGood ? (
              <Alert className="border-success/50 bg-success/10 text-success-foreground">
                <Check className="h-4 w-4" />
                <AlertTitle>분석 통과</AlertTitle>
                <AlertDescription>보정 후 이미지가 업로드 가능한 품질입니다. ({analysis.score}점)</AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive" className="bg-destructive/10 text-destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>재촬영 권장</AlertTitle>
                <AlertDescription>
                  <ul className="list-inside list-disc text-sm">
                    {analysis.issues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                  <p className="mt-space-2 text-caption">
                    촬영 4개 가이드 통과와 최종 AI 판정은 별개 기준입니다.
                  </p>
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : null}

          {/* Upscale Button Area */}
          <div className="w-full max-w-sm">
             <Button 
              variant="secondary" 
              className="w-full" 
              onClick={handleUpscale} 
              disabled={isUpscaling || isProcessing || !processed?.isEnhanced}
             >
               <Sparkles className="mr-2 h-4 w-4" />
               AI 고해상도 변환 (2배 자연 보정)
             </Button>
          </div>
      </div>

      <div className="sticky bottom-0 flex gap-space-3 border-t bg-background px-space-4 py-space-4 safe-area-bottom">
        <Button variant="outline" className="h-[56px] flex-1 rounded-md text-label" onClick={handleRetake}>
          <RotateCcw className="mr-space-2 h-5 w-5" />
          재촬영
        </Button>
        <Button className="h-[56px] flex-1 rounded-md text-label" onClick={handleUse} disabled={isProcessing || isAnalyzing}>
          <Check className="mr-space-2 h-5 w-5" />
          {bypassLabel ? "무시하고 사용" : "사용하기"}
        </Button>
      </div>
    </div>
  );
};

export default ReviewScreen;
