import { supabase } from "@/integrations/supabase/client";

export interface CreateUploadInput {
  fileName: string;
  fileSize: number;
  clientUploadId?: string;
  captureMeta?: Record<string, unknown>;
}

export interface CreateUploadResult {
  uploadId: string;
  receiptNumber: string;
  objectPath: string;
  completionToken: string;
}

export interface UploadProgressEvent {
  loaded: number;
  total: number;
  ratio: number;
  etaSeconds: number | null;
}

export interface UploadBinaryOptions {
  bucket: string;
  objectPath: string;
  file: Blob;
  signal: AbortSignal;
  onProgress?: (progress: UploadProgressEvent) => void;
}

const uploadBinaryWithProgress = async ({
  bucket,
  objectPath,
  file,
  signal,
  onProgress,
}: UploadBinaryOptions): Promise<void> => {
  const startedAt = Date.now();

  await new Promise<void>((resolve, reject) => {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${bucket}/${objectPath}`;
    const apikey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
    const xhr = new XMLHttpRequest();

    const onAbort = () => {
      xhr.abort();
      reject(new DOMException("Upload aborted", "AbortError"));
    };

    signal.addEventListener("abort", onAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        return;
      }

      const ratio = event.total ? event.loaded / event.total : 0;
      const elapsed = (Date.now() - startedAt) / 1000;
      const etaSeconds = estimateEtaSeconds(event.loaded, event.total, elapsed);

      onProgress?.({
        loaded: event.loaded,
        total: event.total,
        ratio,
        etaSeconds,
      });
    };

    xhr.onload = () => {
      signal.removeEventListener("abort", onAbort);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      reject(new Error(`Storage upload failed with status ${xhr.status}`));
    };

    xhr.onerror = () => {
      signal.removeEventListener("abort", onAbort);
      reject(new Error("Storage upload failed due to network error."));
    };

    xhr.onabort = () => {
      signal.removeEventListener("abort", onAbort);
      reject(new DOMException("Upload aborted", "AbortError"));
    };

    xhr.open("POST", url);
    xhr.setRequestHeader("apikey", apikey);
    xhr.setRequestHeader("Authorization", `Bearer ${apikey}`);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.send(file);
  });
};

export const estimateEtaSeconds = (loaded: number, total: number, elapsedSeconds: number): number | null => {
  if (elapsedSeconds <= 0 || loaded <= 0 || total <= 0 || loaded > total) {
    return null;
  }
  const speed = loaded / elapsedSeconds;
  if (!Number.isFinite(speed) || speed <= 0) {
    return null;
  }
  return Math.max((total - loaded) / speed, 0);
};

const mapRpcError = (fallback: string, error: unknown) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

export const createUploadSubmission = async (input: CreateUploadInput): Promise<CreateUploadResult> => {
  const { data, error } = await supabase.rpc("create_upload_submission", {
    p_file_name: input.fileName,
    p_file_size: input.fileSize,
    p_client_upload_id: input.clientUploadId ?? null,
    p_capture_meta: input.captureMeta ?? {},
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    throw new Error(mapRpcError("업로드 요청 생성에 실패했습니다.", error));
  }

  const row = data[0] as {
    upload_id: string;
    receipt_number: string;
    object_path: string;
    completion_token: string;
  };

  return {
    uploadId: row.upload_id,
    receiptNumber: row.receipt_number,
    objectPath: row.object_path,
    completionToken: row.completion_token,
  };
};

export const finalizeUploadSubmission = async (args: {
  uploadId: string;
  completionToken: string;
  success: boolean;
  objectPath?: string;
  failureReason?: string;
}) => {
  const { data, error } = await supabase.rpc("finalize_upload_submission", {
    p_upload_id: args.uploadId,
    p_completion_token: args.completionToken,
    p_success: args.success,
    p_object_path: args.objectPath ?? null,
    p_failure_reason: args.failureReason ?? null,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    throw new Error(mapRpcError("업로드 상태 확정에 실패했습니다.", error));
  }

  return data[0] as { receipt_number: string; status: string };
};

export const uploadPhotoWithLifecycle = async (args: {
  file: Blob;
  fileName: string;
  clientUploadId: string;
  captureMeta?: Record<string, unknown>;
  signal: AbortSignal;
  onProgress?: (event: UploadProgressEvent) => void;
}) => {
  const submission = await createUploadSubmission({
    fileName: args.fileName,
    fileSize: args.file.size,
    clientUploadId: args.clientUploadId,
    captureMeta: args.captureMeta,
  });

  try {
    await uploadBinaryWithProgress({
      bucket: "id-photos",
      objectPath: submission.objectPath,
      file: args.file,
      signal: args.signal,
      onProgress: args.onProgress,
    });

    await finalizeUploadSubmission({
      uploadId: submission.uploadId,
      completionToken: submission.completionToken,
      success: true,
      objectPath: submission.objectPath,
    });

    return {
      receiptNumber: submission.receiptNumber,
      uploadId: submission.uploadId,
      objectPath: submission.objectPath,
    };
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      await finalizeUploadSubmission({
        uploadId: submission.uploadId,
        completionToken: submission.completionToken,
        success: false,
        failureReason: mapRpcError("UPLOAD_FAILED", error),
      }).catch(() => {
        // Ignore secondary failure for completion RPC.
      });
    }

    throw error;
  }
};
