import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const PermissionScreen = () => {
  const navigate = useNavigate();
  const [permissionState, setPermissionState] = useState<"prompt" | "granted" | "denied" | "checking">("checking");

  const checkPermission = useCallback(async () => {
    try {
      const result = await navigator.permissions.query({ name: "camera" as PermissionName });
      setPermissionState(result.state as "prompt" | "granted" | "denied");
      result.onchange = () => {
        setPermissionState(result.state as "prompt" | "granted" | "denied");
      };
    } catch {
      setPermissionState("prompt");
    }
  }, []);

  useEffect(() => {
    void checkPermission();
  }, [checkPermission]);

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      stream.getTracks().forEach((t) => t.stop());
      setPermissionState("granted");
      navigate("/capture");
    } catch {
      setPermissionState("denied");
    }
  }, [navigate]);

  useEffect(() => {
    if (permissionState === "granted") {
      navigate("/capture");
    }
  }, [permissionState, navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-alt px-space-4 safe-area-top safe-area-bottom">
      <div className="flex flex-1 flex-col items-center justify-center gap-space-8">
        {/* Icon */}
        <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full bg-primary/10">
          <Camera className="h-[48px] w-[48px] text-primary" />
        </div>

        {/* Title & Description */}
        <div className="flex flex-col items-center gap-space-3 text-center">
          <h1 className="text-display text-foreground">카메라 권한이 필요합니다</h1>
          <p className="text-body text-muted-foreground max-w-[280px]">
            신분증을 촬영하기 위해 카메라 접근 권한이 필요합니다. 촬영된 사진은 안전하게 전송됩니다.
          </p>
        </div>

        {/* Permission info cards */}
        <div className="flex w-full max-w-[320px] flex-col gap-space-3">
          <div className="flex items-center gap-space-3 rounded-md border bg-card p-space-4">
            <Camera className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-label text-foreground">카메라 접근</p>
              <p className="text-caption text-muted-foreground">신분증 촬영에 사용됩니다</p>
            </div>
          </div>
          <div className="flex items-center gap-space-3 rounded-md border bg-card p-space-4">
            <Shield className="h-5 w-5 shrink-0 text-success" />
            <div>
              <p className="text-label text-foreground">개인정보 보호</p>
              <p className="text-caption text-muted-foreground">전송 후 기기에 저장하지 않습니다</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="pb-space-6 pt-space-4">
        {permissionState === "denied" ? (
          <div className="flex flex-col gap-space-3">
            <p className="text-center text-label text-destructive">
              카메라 권한이 거부되었습니다
            </p>
            <Button
              className="h-[56px] w-full rounded-md text-label"
              onClick={() => {
                // Can't open settings from web, inform user
                alert("브라우저 설정에서 카메라 권한을 허용해주세요.");
              }}
            >
              <Settings className="mr-space-2 h-5 w-5" />
              설정으로 이동
            </Button>
          </div>
        ) : (
          <Button
            className="h-[56px] w-full rounded-md text-label"
            onClick={requestPermission}
            disabled={permissionState === "checking"}
          >
            카메라 권한 허용하기
          </Button>
        )}
      </div>
    </div>
  );
};

export default PermissionScreen;
