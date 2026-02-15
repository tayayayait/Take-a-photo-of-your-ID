import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { uploadPhotoWithLifecycle } from "@/features/upload/uploadService";

interface UploadLocationState {
  photo?: string;
}

type UploadStatus = "uploading" | "failed";

const formatEta = (etaSeconds: number | null) => {
  if (etaSeconds === null) {
    return "남은 시간 계산 중";
  }
  if (etaSeconds < 1) {
    return "곧 완료";
  }
  if (etaSeconds < 60) {
    return `약 ${Math.ceil(etaSeconds)}초 남음`;
  }
  const minutes = Math.ceil(etaSeconds / 60);
  return `약 ${minutes}분 남음`;
};

const UploadScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const photo = (location.state as UploadLocationState | null)?.photo;

  const abortControllerRef = useRef<AbortController | null>(null);

  const [progress, setProgress] = useState(0);
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);
  const [status, setStatus] = useState<UploadStatus>("uploading");
  const [errorMessage, setErrorMessage] = useState("");

  const performUpload = useCallback(async () => {
    if (!photo) {
      navigate("/capture", { replace: true });
      return;
    }

    setProgress(0);
    setEtaSeconds(null);
    setStatus("uploading");
    setErrorMessage("");

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch(photo);
      const blob = await response.blob();
      const clientUploadId = crypto.randomUUID();
      const fileName = `id-${Date.now()}.jpg`;

      const result = await uploadPhotoWithLifecycle({
        file: blob,
        fileName,
        clientUploadId,
        captureMeta: {
          source: "web-camera",
          width: 0,
          height: 0,
        },
        signal: controller.signal,
        onProgress: (event) => {
          setProgress(Math.round(event.ratio * 100));
          setEtaSeconds(event.etaSeconds);
        },
      });

      setProgress(100);
      setEtaSeconds(0);

      navigate("/result", {
        replace: true,
        state: {
          success: true,
          receiptNumber: result.receiptNumber,
        },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setStatus("failed");
      setErrorMessage(error instanceof Error ? error.message : "업로드에 실패했습니다.");
    }
  }, [navigate, photo]);

  useEffect(() => {
    void performUpload();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [performUpload]);

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    navigate("/review", { replace: true, state: { photo } });
  };

  const handleRetry = () => {
    void performUpload();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-alt px-space-4 safe-area-top safe-area-bottom">
      {status === "uploading" ? (
        <div className="flex w-full max-w-[320px] flex-col items-center gap-space-8">
          <div className="flex h-[80px] w-[80px] items-center justify-center">
            <Loader2 className="h-[48px] w-[48px] animate-spin text-primary" />
          </div>

          <div className="flex w-full flex-col items-center gap-space-3">
            <h1 className="text-h1 text-foreground">업로드 중...</h1>
            <p className="text-body text-muted-foreground">신분증 사진을 전송하고 있습니다</p>
          </div>

          <div className="w-full">
            <Progress value={progress} className="h-2" />
            <p className="mt-space-2 text-center text-label text-muted-foreground">{progress}%</p>
            <p className="mt-space-1 text-center text-caption text-muted-foreground">{formatEta(etaSeconds)}</p>
          </div>

          <Button variant="ghost" onClick={handleCancel} className="text-label text-muted-foreground">
            <X className="mr-space-1 h-4 w-4" />
            취소
          </Button>
        </div>
      ) : (
        <div className="flex w-full max-w-[320px] flex-col items-center gap-space-6">
          <div className="flex h-[80px] w-[80px] items-center justify-center rounded-full bg-destructive/10">
            <X className="h-[40px] w-[40px] text-destructive" />
          </div>

          <div className="flex flex-col items-center gap-space-2 text-center">
            <h1 className="text-h1 text-foreground">업로드 실패</h1>
            <p className="text-body text-muted-foreground">{errorMessage}</p>
            <p className="text-label text-muted-foreground">네트워크를 확인 후 다시 시도해주세요.</p>
          </div>

          <div className="flex w-full flex-col gap-space-3">
            <Button className="h-[56px] w-full rounded-md text-label" onClick={handleRetry}>
              다시 시도
            </Button>
            <Button variant="outline" className="h-[48px] w-full rounded-md text-label" onClick={handleCancel}>
              돌아가기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadScreen;
