import { supabase } from "@/integrations/supabase/client";

export interface PrivacyPolicyConfig {
  title: string;
  url: string;
  summary: string;
}

export interface VersionPolicyConfig {
  minimumVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  published_at: string | null;
}

const defaultPrivacyPolicy: PrivacyPolicyConfig = {
  title: "개인정보 처리방침",
  url: "https://example.com/privacy",
  summary: "전송 완료 후 기기 내 임시 이미지를 삭제합니다.",
};

const defaultVersionPolicy: VersionPolicyConfig = {
  minimumVersion: "1.0.0",
  latestVersion: "1.0.0",
  forceUpdate: false,
};

const readConfigValue = async <T>(key: string, fallback: T): Promise<T> => {
  const { data, error } = await supabase.from("app_config").select("value").eq("key", key).maybeSingle();
  if (error || !data?.value) {
    return fallback;
  }
  return data.value as T;
};

export const getPrivacyPolicyConfig = async () =>
  readConfigValue<PrivacyPolicyConfig>("privacy_policy", defaultPrivacyPolicy);

export const getVersionPolicyConfig = async () =>
  readConfigValue<VersionPolicyConfig>("version_policy", defaultVersionPolicy);

export const listActiveAnnouncements = async (): Promise<AnnouncementItem[]> => {
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, body, published_at")
    .eq("is_active", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(20);

  if (error || !data) {
    return [];
  }
  return data;
};
