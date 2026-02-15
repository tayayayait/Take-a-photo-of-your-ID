import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, XCircle, Phone, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPrivacyPolicyConfig, type PrivacyPolicyConfig } from "@/features/settings/appConfigService";

const ResultScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { success?: boolean; receiptNumber?: string } | null;

  const isSuccess = state?.success ?? false;
  const receiptNumber = state?.receiptNumber ?? "";
  const [privacyPolicy, setPrivacyPolicy] = useState<PrivacyPolicyConfig>({
    title: "개인정보 처리방침",
    url: "https://example.com/privacy",
    summary: "전송 완료 후 기기 내 임시 이미지를 삭제합니다.",
  });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const policy = await getPrivacyPolicyConfig();
      if (mounted) setPrivacyPolicy(policy);
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleGoHome = () => {
    navigate("/");
  };

  const handleRetry = () => {
    navigate("/capture");
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-alt safe-area-top safe-area-bottom">
      <div className="flex flex-1 flex-col items-center justify-center px-space-4">
        {isSuccess ? (
          <>
            {/* Success icon */}
            <div className="mb-space-6 flex h-[100px] w-[100px] items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-[56px] w-[56px] text-success" />
            </div>

            <h1 className="mb-space-3 text-display text-foreground">제출 완료</h1>
            <p className="mb-space-8 text-center text-body text-muted-foreground">
              신분증 사진이 성공적으로 전송되었습니다.
            </p>

            {/* Receipt number card */}
            <div className="mb-space-8 w-full max-w-[320px] rounded-md border bg-card p-space-4 shadow-sm">
              <p className="mb-space-1 text-label text-muted-foreground">접수번호</p>
              <p className="text-h2 font-mono text-foreground">{receiptNumber}</p>
              <p className="mt-space-3 text-caption text-muted-foreground">
                위 접수번호를 보관해주세요. 처리 상태 확인 시 필요합니다.
              </p>
            </div>

            {/* Privacy notice */}
            <p className="max-w-[280px] text-center text-caption text-muted-foreground">
              {privacyPolicy.summary}{" "}
              <button
                className="text-primary underline"
                onClick={() => window.open(privacyPolicy.url, "_blank", "noopener,noreferrer")}
              >
                자세히
              </button>
            </p>
          </>
        ) : (
          <>
            {/* Failure icon */}
            <div className="mb-space-6 flex h-[100px] w-[100px] items-center justify-center rounded-full bg-destructive/10">
              <XCircle className="h-[56px] w-[56px] text-destructive" />
            </div>

            <h1 className="mb-space-3 text-display text-foreground">전송 실패</h1>
            <p className="mb-space-2 text-center text-body text-muted-foreground">
              사진 전송에 실패했습니다.
            </p>
            <p className="mb-space-8 text-center text-label text-muted-foreground">
              네트워크 연결을 확인하고 다시 시도해주세요.
            </p>
          </>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-col gap-space-3 px-space-4 pb-space-6 pt-space-4 safe-area-bottom">
        {isSuccess ? (
          <Button className="h-[56px] w-full rounded-md text-label" onClick={handleGoHome}>
            <Home className="mr-space-2 h-5 w-5" />
            처음으로
          </Button>
        ) : (
          <>
            <Button className="h-[56px] w-full rounded-md text-label" onClick={handleRetry}>
              <RotateCcw className="mr-space-2 h-5 w-5" />
              다시 시도
            </Button>
            <Button variant="outline" className="h-[48px] w-full rounded-md text-label" onClick={handleGoHome}>
              <Phone className="mr-space-2 h-5 w-5" />
              고객센터 문의
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default ResultScreen;
