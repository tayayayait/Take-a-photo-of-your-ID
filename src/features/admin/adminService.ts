import { supabase } from "@/integrations/supabase/client";

export interface AdminUploadRow {
  id: string;
  receipt_number: string;
  status: string;
  file_name: string | null;
  file_size: number | null;
  file_url: string | null;
  client_upload_id: string | null;
  failure_reason: string | null;
  created_at: string;
  uploaded_at: string | null;
  updated_at: string;
}

export interface ListUploadFilters {
  query?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export interface AdminAnnouncementInput {
  title: string;
  body: string;
  is_active: boolean;
  published_at: string | null;
}

export const signInAdmin = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw error;
  }
  return data;
};

export const signOutAdmin = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
};

export const getCurrentSession = async () => {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
};

export const getCurrentAdminProfile = async () => {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    return null;
  }

  const { data, error } = await supabase
    .from("admin_profiles")
    .select("user_id, role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data;
};

export const listAdminUploads = async (filters: ListUploadFilters): Promise<AdminUploadRow[]> => {
  const { data, error } = await supabase.rpc("list_uploads_admin", {
    p_query: filters.query ?? null,
    p_status: filters.status ?? null,
    p_limit: filters.limit ?? 50,
    p_offset: filters.offset ?? 0,
  });

  if (error) {
    throw error;
  }
  return (data ?? []) as AdminUploadRow[];
};

export const getAdminUploadById = async (uploadId: string) => {
  const { data, error } = await supabase.from("uploads").select("*").eq("id", uploadId).maybeSingle();
  if (error) {
    throw error;
  }
  return data;
};

export const createUploadDownloadUrl = async (objectPath: string, expiresInSeconds = 120) => {
  const { data, error } = await supabase.storage.from("id-photos").createSignedUrl(objectPath, expiresInSeconds);
  if (error) {
    throw error;
  }
  return data.signedUrl;
};

export const downloadUploadObject = async (objectPath: string, fileName: string) => {
  const signedUrl = await createUploadDownloadUrl(objectPath, 180);
  const response = await fetch(signedUrl);
  if (!response.ok) {
    throw new Error("다운로드 요청에 실패했습니다.");
  }
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
};

export const updateAdminUploadStatus = async (
  uploadId: string,
  status: "pending" | "uploading" | "completed" | "failed",
  failureReason?: string,
) => {
  const { data, error } = await supabase.rpc("update_upload_status_admin", {
    p_upload_id: uploadId,
    p_status: status,
    p_failure_reason: failureReason ?? null,
  });
  if (error) {
    throw error;
  }
  return data;
};

export const listAnnouncementsAdmin = async () => {
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, body, is_active, published_at, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    throw error;
  }
  return data ?? [];
};

export const createAnnouncementAdmin = async (input: AdminAnnouncementInput) => {
  const { data, error } = await supabase
    .from("announcements")
    .insert(input)
    .select("id, title, body, is_active, published_at, created_at, updated_at")
    .single();
  if (error) {
    throw error;
  }
  return data;
};

export const updateAnnouncementAdmin = async (id: string, input: Partial<AdminAnnouncementInput>) => {
  const { data, error } = await supabase
    .from("announcements")
    .update(input)
    .eq("id", id)
    .select("id, title, body, is_active, published_at, created_at, updated_at")
    .single();
  if (error) {
    throw error;
  }
  return data;
};

export const getVersionPolicyAdmin = async () => {
  const { data, error } = await supabase.from("app_config").select("key, value").eq("key", "version_policy").maybeSingle();
  if (error) {
    throw error;
  }
  return data?.value ?? null;
};

export const updateVersionPolicyAdmin = async (value: Record<string, unknown>) => {
  const { data, error } = await supabase
    .from("app_config")
    .upsert(
      {
        key: "version_policy",
        value,
        updated_by: (await supabase.auth.getUser()).data.user?.id ?? null,
      },
      { onConflict: "key" },
    )
    .select("key, value")
    .single();
  if (error) {
    throw error;
  }
  return data;
};
