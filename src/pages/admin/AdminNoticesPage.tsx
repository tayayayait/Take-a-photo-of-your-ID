import { FormEvent, useEffect, useState } from "react";

import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createAnnouncementAdmin,
  listAnnouncementsAdmin,
  updateAnnouncementAdmin,
  type AdminAnnouncementInput,
} from "@/features/admin/adminService";

type NoticeRow = Awaited<ReturnType<typeof listAnnouncementsAdmin>>[number];

const emptyForm: AdminAnnouncementInput = {
  title: "",
  body: "",
  is_active: true,
  published_at: null,
};

const AdminNoticesPage = () => {
  const [rows, setRows] = useState<NoticeRow[]>([]);
  const [form, setForm] = useState<AdminAnnouncementInput>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadRows = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await listAnnouncementsAdmin();
      setRows(data);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "공지 목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRows();
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    try {
      await createAnnouncementAdmin(form);
      setForm(emptyForm);
      await loadRows();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "공지 생성에 실패했습니다.");
    }
  };

  const handleToggle = async (row: NoticeRow) => {
    try {
      await updateAnnouncementAdmin(row.id, { is_active: !row.is_active });
      await loadRows();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "공지 상태 변경에 실패했습니다.");
    }
  };

  return (
    <AdminLayout title="공지 관리">
      <div className="space-y-space-4">
        {errorMessage ? <p className="text-label text-destructive">{errorMessage}</p> : null}

        <Card>
          <CardHeader>
            <CardTitle>공지 등록</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-space-3" onSubmit={handleCreate}>
              <Input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="제목"
                required
              />
              <Textarea
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                className="min-h-[120px]"
                placeholder="내용"
                required
              />
              <div className="flex items-center gap-space-2">
                <input
                  id="notice-active"
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                />
                <label htmlFor="notice-active" className="text-label">
                  활성화
                </label>
              </div>
              <Button type="submit">공지 저장</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>공지 목록</CardTitle>
          </CardHeader>
          <CardContent className="space-y-space-3">
            {loading ? (
              <p className="text-label text-muted-foreground">불러오는 중...</p>
            ) : rows.length === 0 ? (
              <p className="text-label text-muted-foreground">등록된 공지가 없습니다.</p>
            ) : (
              rows.map((row) => (
                <div key={row.id} className="rounded-sm border p-space-3">
                  <div className="mb-space-2 flex items-center justify-between gap-space-2">
                    <strong className="text-label">{row.title}</strong>
                    <Button size="sm" variant="outline" onClick={() => void handleToggle(row)}>
                      {row.is_active ? "비활성화" : "활성화"}
                    </Button>
                  </div>
                  <p className="text-label text-muted-foreground">{row.body}</p>
                  <p className="mt-space-2 text-caption text-muted-foreground">
                    작성: {new Date(row.created_at).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminNoticesPage;
