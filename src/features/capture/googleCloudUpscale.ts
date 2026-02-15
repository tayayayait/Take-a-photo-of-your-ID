import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface UpscaleResult {
  upscaledImage?: string;
  error?: string;
  errorCode?: string;
  status?: number;
}

export type UpscaleFactor = "2x" | "4x";

export interface UpscaleOptions {
  upscaleFactor?: UpscaleFactor;
}

interface EdgeErrorPayload {
  code?: string;
  message?: string;
  details?: string;
  error?: string;
}

const DEFAULT_UPSCALE_FACTOR: UpscaleFactor = "2x";

const ERROR_MESSAGE_BY_CODE: Record<string, string> = {
  INVALID_INPUT: "업스케일할 이미지가 비어 있습니다.",
  MISSING_GOOGLE_CREDENTIALS: "서버 업스케일 설정이 누락되었습니다. 관리자에게 문의해주세요.",
  INVALID_GOOGLE_CREDENTIALS_JSON: "서버 Google 인증 정보 형식이 올바르지 않습니다.",
  VERTEX_API_ERROR: "AI 고해상도 변환 서비스 호출에 실패했습니다. 잠시 후 다시 시도해주세요.",
  INTERNAL_ERROR: "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
};

const buildUserMessage = (errorCode?: string, fallback?: string) => {
  if (errorCode && ERROR_MESSAGE_BY_CODE[errorCode]) {
    return ERROR_MESSAGE_BY_CODE[errorCode];
  }
  return fallback || "AI 고해상도 변환에 실패했습니다.";
};

const parseFunctionsHttpError = async (error: FunctionsHttpError): Promise<UpscaleResult> => {
  let status = error.context.status;
  let errorCode: string | undefined;
  let serverMessage = error.message;

  try {
    const contentType = error.context.headers.get("content-type") || "";
    const rawBody = await error.context.text();
    if (rawBody) {
      if (contentType.includes("application/json")) {
        try {
          const parsed = JSON.parse(rawBody) as EdgeErrorPayload;
          if (typeof parsed.code === "string") {
            errorCode = parsed.code;
          }
          if (typeof parsed.message === "string" && parsed.message.trim()) {
            serverMessage = parsed.message;
          } else if (typeof parsed.error === "string" && parsed.error.trim()) {
            serverMessage = parsed.error;
          }
        } catch {
          serverMessage = rawBody;
        }
      } else {
        serverMessage = rawBody;
      }
    }
  } catch (parseError) {
    console.warn("Failed to parse edge function error response:", parseError);
  }

  return {
    error: buildUserMessage(errorCode, serverMessage),
    errorCode,
    status,
  };
};

export const upscaleImage = async (
  base64Image: string,
  options: UpscaleOptions = {},
): Promise<UpscaleResult> => {
  const upscaleFactor = options.upscaleFactor ?? DEFAULT_UPSCALE_FACTOR;

  try {
    const { data, error } = await supabase.functions.invoke('upscale-image', {
      body: { base64Image, upscaleFactor },
    });

    if (error) {
      if (error instanceof FunctionsHttpError) {
        const parsed = await parseFunctionsHttpError(error);
        console.error("Edge Function Error:", parsed);
        return parsed;
      }
      console.error("Edge Function Error:", error);
      return {
        error: `Upscale Failed: ${error.message}`,
      };
    }

    if (data?.upscaledImage) {
      return { upscaledImage: data.upscaledImage };
    }
    
    return {
      error: buildUserMessage("INTERNAL_ERROR", "Invalid response from server"),
      errorCode: "INTERNAL_ERROR",
      status: 500,
    };

  } catch (err) {
    console.error("Upscale Network Error:", err);
    const networkMessage = err instanceof Error ? err.message : "Unknown network error";
    return { error: `Network Error: ${networkMessage}` };
  }
};
