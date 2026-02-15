import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadUploadObject, getAdminUploadById, updateAdminUploadStatus } from "@/features/admin/adminService";
import { Tables } from "@/integrations/supabase/types";

const statuses = ["pending", "uploading", "completed", "failed"] as const;
type UploadStatus = (typeof statuses)[number];
type UploadRow = Tables<"uploads">;

const AdminUploadDetailPage = () => {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const uploadId = params.id;

  const [row, setRow] = useState<UploadRow | null>(null);
  const [status, setStatus] = useState<UploadStatus>("pending");
  const [failureReason, setFailureReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadDetail = useCallback(async () => {
    if (!uploadId) return;
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await getAdminUploadById(uploadId);
      setRow(data);
      if (data?.status && statuses.includes(data.status as UploadStatus)) {
        setStatus(data.status as UploadStatus);
      }
      setFailureReason(data?.failure_reason ?? "");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "상세 정보를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [uploadId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleStatusUpdate = async () => {
    if (!uploadId) return;
    setErrorMessage("");
    try {
      await updateAdminUploadStatus(uploadId, status, failureReason || undefined);
      await loadDetail();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "상태 업데이트에 실패했습니다.");
    }
  };

  const handleDownload = async () => {
    if (!row?.file_url) return;
    try {
      const compact = new Date(row.created_at)
        .toISOString()
        .replaceAll("-", "")
        .replaceAll(":", "")
        .replace("T", "-")
        .slice(0, 15);
      await downloadUploadObject(row.file_url, `${row.receipt_number}_${compact}.jpg`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "다운로드 링크 생성에 실패했습니다.");
    }
  };

  return (
    <AdminLayout title="업로드 상세">
      <div className="space-y-space-4">
        <Button variant="outline" size="sm" onClick={() => navigate("/admin/uploads")}>
          목록으로
        </Button>

        {errorMessage ? <p className="text-label text-destructive">{errorMessage}</p> : null}

        {loading ? (
          <Card>
            <CardContent className="p-space-4">불러오는 중...</CardContent>
          </Card>
        ) : !row ? (
          <Card>
            <CardContent className="p-space-4">대상을 찾을 수 없습니다.</CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>기본 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-space-2 text-label">
                <p>접수번호: <span className="font-mono">{row.receipt_number}</span></p>
                <p>상태: {row.status}</p>
                <p>파일명: {row.file_name ?? "-"}</p>
                <p>파일 크기: {row.file_size ?? "-"} bytes</p>
                <p>생성시각: {new Date(row.created_at).toLocaleString()}</p>
                <p>업로드 완료시각: {row.uploaded_at ? new Date(row.uploaded_at).toLocaleString() : "-"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>상태 관리</CardTitle>
              </CardHeader>
              <CardContent className="space-y-space-3">
                <div className="grid gap-space-3 md:grid-cols-[180px_1fr]">
                  <label className="text-label">상태</label>
                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
                    className="h-12 rounded-sm border border-input bg-background px-3 text-label"
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-space-3 md:grid-cols-[180px_1fr]">
                  <label className="text-label">실패 사유</label>
                  <input
                    value={failureReason}
                    onChange={(event) => setFailureReason(event.target.value)}
                    className="h-12 rounded-sm border border-input bg-background px-3 text-label"
                    placeholder="failed 상태일 때 저장됩니다."
                  />
                </div>
                <div className="flex gap-space-2">
                  <Button onClick={handleStatusUpdate}>상태 저장</Button>
                  <Button variant="outline" onClick={() => void handleDownload()} disabled={!row.file_url}>
                    원본 다운로드
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminUploadDetailPage;
