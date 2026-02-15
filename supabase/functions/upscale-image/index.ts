import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleAuth } from "npm:google-auth-library@9.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type ErrorCode =
  | "INVALID_INPUT"
  | "MISSING_GOOGLE_CREDENTIALS"
  | "INVALID_GOOGLE_CREDENTIALS_JSON"
  | "VERTEX_API_ERROR"
  | "INTERNAL_ERROR";

type UpscaleFactor = "2x" | "4x";

const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

const resolveUpscaleFactor = (value: unknown): UpscaleFactor =>
  value === "4x" ? "4x" : "2x";

class EdgeFunctionError extends Error {
  status: number;
  code: ErrorCode;
  details?: string;

  constructor(status: number, code: ErrorCode, message: string, details?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const errorResponse = (status: number, code: ErrorCode, message: string, details?: string) =>
  new Response(
    JSON.stringify({
      code,
      message,
      ...(details ? { details } : {}),
    }),
    {
      status,
      headers: jsonHeaders,
    },
  );

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { base64Image, upscaleFactor } = await req.json();

    if (!base64Image) {
      console.error("No base64Image provided");
      return errorResponse(400, "INVALID_INPUT", "No image provided");
    }

    // Load Service Account Credentials from Supabase Secrets
    console.log("Loading Service Account...");
    const serviceAccountJson = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
    if (!serviceAccountJson) {
      console.error("Missing GOOGLE_SERVICE_ACCOUNT_JSON secret");
      throw new EdgeFunctionError(
        500,
        "MISSING_GOOGLE_CREDENTIALS",
        "Server configuration error: Missing Google Credentials",
      );
    }

    let credentials;
    try { 
        credentials = JSON.parse(serviceAccountJson);
    } catch (e) {
        console.error("Failed to parse Service Account JSON", e);
        throw new EdgeFunctionError(
          500,
          "INVALID_GOOGLE_CREDENTIALS_JSON",
          "Invalid Service Account JSON format",
        );
    }

    // Authenticate with Google Cloud
    console.log("Authenticating with Google...");
    const auth = new GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    const client = await auth.getClient();
    const accessToken = await client.getAccessToken();
    const resolvedAccessToken =
      typeof accessToken === "string" ? accessToken : accessToken?.token ?? null;

    if (!resolvedAccessToken) {
      throw new EdgeFunctionError(
        500,
        "INTERNAL_ERROR",
        "Failed to fetch Google access token",
      );
    }

    // Prepare Vertex AI Request
    const projectId = credentials.project_id;
    const region = "us-central1"; // Default region for Imagen models
    const modelId = "imagen-4.0-upscale-preview";
    const url = `https://${region}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${region}/publishers/google/models/${modelId}:predict`;

    // Remove data URL header if present
    const base64Clean = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const requestBody = {
      instances: [
        {
          image: {
            bytesBase64Encoded: base64Clean,
          },
        },
      ],
      parameters: {
        mode: "upscale",
        upscaleFactor: resolveUpscaleFactor(upscaleFactor),
      },
    };

    console.log(`Calling Vertex AI: ${url}`);
    
    // Call Vertex AI API
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resolvedAccessToken}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Vertex AI Error:", errorText);
      return errorResponse(
        response.status,
        "VERTEX_API_ERROR",
        `Vertex AI API Error: ${response.status} ${response.statusText}`,
        errorText,
      );
    }

    const data = await response.json();
    
    if (data.predictions && data.predictions.length > 0 && data.predictions[0].bytesBase64Encoded) {
        const prediction = data.predictions[0];
        const mimeType =
          typeof prediction.mimeType === "string" && prediction.mimeType.includes("/")
            ? prediction.mimeType
            : "image/jpeg";
        const upscaledBase64 = `data:${mimeType};base64,${prediction.bytesBase64Encoded}`;
        return new Response(JSON.stringify({ upscaledImage: upscaledBase64 }), {
          headers: jsonHeaders,
        });
    } else {
        console.error("Invalid Vertex AI Response:", JSON.stringify(data));
        throw new EdgeFunctionError(
          500,
          "INTERNAL_ERROR",
          "Invalid response format from Vertex AI",
        );
    }

  } catch (error: any) {
    console.error("Edge Function Critical Error:", error);
    if (error instanceof EdgeFunctionError) {
      return errorResponse(error.status, error.code, error.message, error.details);
    }
    return errorResponse(
      500,
      "INTERNAL_ERROR",
      error?.message || "Internal Server Error",
    );
  }
});
