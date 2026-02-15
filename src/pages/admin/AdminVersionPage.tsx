import { FormEvent, useEffect, useState } from "react";

import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getVersionPolicyAdmin, updateVersionPolicyAdmin } from "@/features/admin/adminService";

interface VersionForm {
  minimumVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
}

const defaultForm: VersionForm = {
  minimumVersion: "1.0.0",
  latestVersion: "1.0.0",
  forceUpdate: false,
};

const AdminVersionPage = () => {
  const [form, setForm] = useState<VersionForm>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setErrorMessage("");
      try {
        const value = await getVersionPolicyAdmin();
        if (mounted && value) {
          setForm({
            minimumVersion: typeof value.minimumVersion === "string" ? value.minimumVersion : defaultForm.minimumVersion,
            latestVersion: typeof value.latestVersion === "string" ? value.latestVersion : defaultForm.latestVersion,
            forceUpdate: Boolean(value.forceUpdate),
          });
        }
      } catch (error) {
        if (mounted) setErrorMessage(error instanceof Error ? error.message : "버전 정책을 불러오지 못했습니다.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSavedMessage("");
    try {
      await updateVersionPolicyAdmin(form);
      setSavedMessage("버전 정책이 저장되었습니다.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "버전 정책 저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="버전 정책">
      <Card>
        <CardHeader>
          <CardTitle>최소 버전 / 강제 업데이트</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-label text-muted-foreground">불러오는 중...</p>
          ) : (
            <form className="space-y-space-4" onSubmit={handleSubmit}>
              <div className="space-y-space-2">
                <label className="text-label" htmlFor="minimum-version">
                  최소 버전
                </label>
                <Input
                  id="minimum-version"
                  value={form.minimumVersion}
                  onChange={(event) => setForm((current) => ({ ...current, minimumVersion: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-space-2">
                <label className="text-label" htmlFor="latest-version">
                  최신 버전
                </label>
                <Input
                  id="latest-version"
                  value={form.latestVersion}
                  onChange={(event) => setForm((current) => ({ ...current, latestVersion: event.target.value }))}
                  required
                />
              </div>
              <div className="flex items-center gap-space-2">
                <input
                  id="force-update"
                  type="checkbox"
                  checked={form.forceUpdate}
                  onChange={(event) => setForm((current) => ({ ...current, forceUpdate: event.target.checked }))}
                />
                <label htmlFor="force-update" className="text-label">
                  강제 업데이트
                </label>
              </div>
              {errorMessage ? <p className="text-label text-destructive">{errorMessage}</p> : null}
              {savedMessage ? <p className="text-label text-success">{savedMessage}</p> : null}
              <Button type="submit" disabled={saving}>
                {saving ? "저장 중..." : "저장"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminVersionPage;
