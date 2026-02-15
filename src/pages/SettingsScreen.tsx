import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, Camera, ExternalLink, Info, Shield, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCaptureSettings } from "@/features/settings/settingsStore";
import {
  getPrivacyPolicyConfig,
  getVersionPolicyConfig,
  listActiveAnnouncements,
  type AnnouncementItem,
  type PrivacyPolicyConfig,
  type VersionPolicyConfig,
} from "@/features/settings/appConfigService";

const defaultPrivacy: PrivacyPolicyConfig = {
  title: "개인정보 처리방침",
  url: "https://example.com/privacy",
  summary: "전송 완료 후 기기 내 임시 이미지를 삭제합니다.",
};

const defaultVersionPolicy: VersionPolicyConfig = {
  minimumVersion: "1.0.0",
  latestVersion: "1.0.0",
  forceUpdate: false,
};

const SettingsScreen = () => {
  const navigate = useNavigate();
  const { settings, updateSettings } = useCaptureSettings();

  const [privacyPolicy, setPrivacyPolicy] = useState<PrivacyPolicyConfig>(defaultPrivacy);
  const [versionPolicy, setVersionPolicy] = useState<VersionPolicyConfig>(defaultVersionPolicy);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [privacy, version, notices] = await Promise.all([
        getPrivacyPolicyConfig(),
        getVersionPolicyConfig(),
        listActiveAnnouncements(),
      ]);
      if (!mounted) {
        return;
      }
      setPrivacyPolicy(privacy);
      setVersionPolicy(version);
      setAnnouncements(notices);
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-surface-alt safe-area-top safe-area-bottom">
      <div className="flex h-[56px] items-center gap-space-3 border-b bg-background px-space-4">
        <button
          onClick={() => navigate(-1)}
          className="flex h-[44px] w-[44px] items-center justify-center"
          aria-label="뒤로"
        >
          <ArrowLeft className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="text-h1 text-foreground">설정</h1>
      </div>

      <div className="flex flex-col gap-space-4 px-space-4 py-space-4">
        <section className="rounded-md border bg-background">
          <div className="flex items-center gap-space-3 border-b px-space-4 py-space-3">
            <Camera className="h-5 w-5 text-primary" />
            <h2 className="text-label text-foreground">촬영 설정</h2>
          </div>

          <div className="space-y-space-3 p-space-4">
            <label className="flex items-center justify-between gap-space-4">
              <div>
                <p className="text-body-strong text-foreground">자동 촬영</p>
                <p className="text-caption text-muted-foreground">4개 품질 조건 충족 시 자동 캡처</p>
              </div>
              <input
                type="checkbox"
                className="h-5 w-5 accent-primary"
                checked={settings.autoCaptureEnabled}
                onChange={(event) => updateSettings({ autoCaptureEnabled: event.target.checked })}
              />
            </label>

            <label className="flex items-center justify-between gap-space-4">
              <div>
                <p className="text-body-strong text-foreground">셔터 사운드</p>
                <p className="text-caption text-muted-foreground">자동 촬영 완료 시 효과음 재생</p>
              </div>
              <input
                type="checkbox"
                className="h-5 w-5 accent-primary"
                checked={settings.shutterSoundEnabled}
                onChange={(event) => updateSettings({ shutterSoundEnabled: event.target.checked })}
              />
            </label>

            <label className="flex items-center justify-between gap-space-4">
              <div>
                <p className="text-body-strong text-foreground">빛반사 오버레이</p>
                <p className="text-caption text-muted-foreground">반사 영역을 빨간 마스크로 표시</p>
              </div>
              <input
                type="checkbox"
                className="h-5 w-5 accent-primary"
                checked={settings.glareOverlayEnabled}
                onChange={(event) => updateSettings({ glareOverlayEnabled: event.target.checked })}
              />
            </label>
          </div>
        </section>

        <section className="rounded-md border bg-background">
          <div className="flex items-center gap-space-3 border-b px-space-4 py-space-3">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-label text-foreground">{privacyPolicy.title}</h2>
          </div>
          <div className="space-y-space-3 p-space-4">
            <p className="text-body text-muted-foreground">{privacyPolicy.summary}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(privacyPolicy.url, "_blank", "noopener,noreferrer")}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              자세히 보기
            </Button>
          </div>
        </section>

        <section className="rounded-md border bg-background">
          <div className="flex items-center gap-space-3 border-b px-space-4 py-space-3">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="text-label text-foreground">공지사항</h2>
          </div>
          <div className="space-y-space-3 p-space-4">
            {announcements.length === 0 ? (
              <p className="text-label text-muted-foreground">표시할 공지가 없습니다.</p>
            ) : (
              announcements.slice(0, 3).map((notice) => (
                <div key={notice.id} className="rounded-sm border p-space-3">
                  <p className="text-body-strong text-foreground">{notice.title}</p>
                  <p className="mt-space-1 text-label text-muted-foreground">{notice.body}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-md border bg-background p-space-4">
          <div className="flex items-center gap-space-3">
            <Upload className="h-5 w-5 text-primary" />
            <div>
              <p className="text-body-strong text-foreground">버전 정책</p>
              <p className="text-caption text-muted-foreground">
                최소 버전 {versionPolicy.minimumVersion} / 최신 버전 {versionPolicy.latestVersion}
              </p>
            </div>
          </div>
          <p className="mt-space-2 text-caption text-muted-foreground">
            강제 업데이트: {versionPolicy.forceUpdate ? "활성화" : "비활성화"}
          </p>
        </section>
      </div>

      <div className="mt-auto border-t bg-background px-space-4 py-space-4 text-center">
        <p className="text-caption text-muted-foreground">
          <Info className="mr-1 inline h-3.5 w-3.5" />
          신분증 촬영·자동보정 앱
        </p>
      </div>
    </div>
  );
};

export default SettingsScreen;
