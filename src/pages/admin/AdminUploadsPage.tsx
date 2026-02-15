import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Search } from "lucide-react";

import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { downloadUploadObject, listAdminUploads, type AdminUploadRow } from "@/features/admin/adminService";

const statusOptions = ["all", "pending", "uploading", "completed", "failed"] as const;

const formatDateTime = (value: string | null) => (value ? new Date(value).toLocaleString() : "-");

const formatFileSize = (size: number | null) => {
  if (!size) return "-";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const buildDownloadName = (row: AdminUploadRow) => {
  const createdAt = new Date(row.created_at);
  const compact = createdAt
    .toISOString()
    .replaceAll("-", "")
    .replaceAll(":", "")
    .replace("T", "-")
    .slice(0, 15);
  return `${row.receipt_number}_${compact}.jpg`;
};

const AdminUploadsPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>("all");
  const [rows, setRows] = useState<AdminUploadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 20;

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await listAdminUploads({
        query: appliedQuery || undefined,
        status: status === "all" ? undefined : status,
        limit: pageSize,
        offset: page * pageSize,
      });
      setRows(data);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [appliedQuery, page, status]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

  const canGoNext = useMemo(() => rows.length === pageSize, [rows.length]);

  const handleSearch = () => {
    setAppliedQuery(query.trim());
    setPage(0);
  };

  const handleDownload = async (row: AdminUploadRow) => {
    if (!row.file_url) return;
    try {
      await downloadUploadObject(row.file_url, buildDownloadName(row));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "다운로드 링크 생성에 실패했습니다.");
    }
  };

  return (
    <AdminLayout title="업로드 목록">
      <div className="space-y-space-4 rounded-md border bg-background p-space-4">
        <div className="flex flex-wrap items-center gap-space-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearch();
                }
              }}
              className="pl-9"
              placeholder="접수번호/파일명 검색"
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setPage(0);
              setStatus(event.target.value as (typeof statusOptions)[number]);
            }}
            className="h-12 rounded-sm border border-input bg-background px-3 text-label"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <Button size="sm" onClick={handleSearch}>
            조회
          </Button>
        </div>

        {errorMessage ? <p className="text-label text-destructive">{errorMessage}</p> : null}

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">접수번호</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>파일명</TableHead>
              <TableHead>크기</TableHead>
              <TableHead>생성시각</TableHead>
              <TableHead className="w-[140px] text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6}>불러오는 중...</TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>데이터가 없습니다.</TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs">{row.receipt_number}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>{row.file_name ?? "-"}</TableCell>
                  <TableCell>{formatFileSize(row.file_size)}</TableCell>
                  <TableCell>{formatDateTime(row.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-space-2">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/admin/uploads/${row.id}`)}>
                        상세
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => void handleDownload(row)} disabled={!row.file_url}>
                        <Download className="mr-1 h-3.5 w-3.5" />
                        다운로드
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((current) => Math.max(current - 1, 0))}
          >
            이전
          </Button>
          <p className="text-label text-muted-foreground">페이지 {page + 1}</p>
          <Button variant="outline" size="sm" disabled={!canGoNext} onClick={() => setPage((current) => current + 1)}>
            다음
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminUploadsPage;
