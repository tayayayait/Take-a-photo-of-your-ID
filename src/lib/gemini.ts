import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const IS_TEST_ENV = import.meta.env.MODE === "test";

if (!API_KEY) {
  console.error("VITE_GEMINI_API_KEY is not set in environment variables.");
}

const genAI = new GoogleGenerativeAI(API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-3-pro-preview" });

export interface ImageQualityResult {
  source: "gemini" | "fallback";
  isGood: boolean;
  issues: string[];
  score: number; // 0-100
  details: {
    brightness: "low" | "good" | "high";
    glare: boolean;
    blur: boolean;
    angle: "good" | "bad";
    background: "good" | "bad";
  };
}

const ISSUE_TRANSLATIONS: Array<{ pattern: RegExp; message: string }> = [
  { pattern: /blur|blurry|out of focus|not sharp/i, message: "글자가 흐립니다." },
  { pattern: /glare|reflection|reflective|shine/i, message: "빛반사가 감지되었습니다." },
  { pattern: /too bright|overexposed|brightness.*high|high brightness/i, message: "밝기가 너무 높습니다(과노출)." },
  { pattern: /too dark|underexposed|brightness.*low|low brightness/i, message: "밝기가 너무 낮습니다(저노출)." },
  { pattern: /angle|tilt|tilted|skew|not straight/i, message: "신분증 각도를 수평으로 맞춰주세요." },
  { pattern: /background|clutter|noisy background/i, message: "배경이 복잡합니다. 단색 배경에서 다시 촬영해주세요." },
  { pattern: /frame|edge|cropped|cut off|not fully visible/i, message: "신분증 전체가 프레임 안에 들어오도록 촬영해주세요." },
  { pattern: /cannot read|unreadable|text.*not readable/i, message: "문자 인식이 어렵습니다. 더 선명하게 촬영해주세요." },
];

const hasHangul = (value: string) => /[가-힣]/.test(value);

const toKoreanIssue = (issue: string): string => {
  const normalized = issue.trim();
  if (!normalized) {
    return "이미지 품질 문제가 감지되었습니다. 다시 촬영해주세요.";
  }

  if (hasHangul(normalized)) {
    return normalized;
  }

  const matched = ISSUE_TRANSLATIONS.find(({ pattern }) => pattern.test(normalized));
  if (matched) {
    return matched.message;
  }

  return "이미지 품질 문제가 감지되었습니다. 다시 촬영해주세요.";
};

const localizeIssues = (issues: string[]): string[] => {
  if (issues.length === 0) {
    return ["이미지 품질 문제가 감지되었습니다. 다시 촬영해주세요."];
  }
  const localized = issues.map(toKoreanIssue);
  return [...new Set(localized)];
};

const fallbackAnalysis = (issues: string[]): ImageQualityResult => ({
  source: "fallback",
  isGood: false,
  issues: localizeIssues(issues),
  score: 0,
  details: {
    brightness: "good",
    glare: false,
    blur: false,
    angle: "good",
    background: "good",
  },
});

export async function analyzeImageQuality(base64Image: string): Promise<ImageQualityResult> {
  if (!API_KEY || IS_TEST_ENV) {
    if (!API_KEY && !IS_TEST_ENV) {
      console.warn("Gemini API Key missing, AI analysis skipped.");
    }
    return fallbackAnalysis(["AI 품질 분석이 실행되지 않았습니다."]);
  }

  try {
    const imagePart = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `
      Analyze this ID card image for quality issues.
      Strictly output ONLY valid JSON. No markdown code blocks.
      Write every item in "issues" in Korean.
      Check for:
      1. Brightness (too dark/too bright?)
      2. Glare (any reflections blocking text/face?)
      3. Blur (is text sharp?)
      4. Angle (is it flat and straight?)
      5. Background (is it clean/uniform?)

      Output format:
      {
        "isGood": boolean,
        "issues": string[],
        "score": number,
        "details": {
          "brightness": "low" | "good" | "high",
          "glare": boolean,
          "blur": boolean,
          "angle": "good" | "bad",
          "background": "good" | "bad"
        }
      }
    `;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imagePart,
          mimeType: "image/jpeg",
        },
      },
    ]);

    const responseText = result.response.text();
    const cleanedText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

    const parsed = JSON.parse(cleanedText) as Partial<ImageQualityResult>;

    return {
      source: "gemini",
      isGood: Boolean(parsed.isGood),
      issues: localizeIssues(Array.isArray(parsed.issues) ? parsed.issues : []),
      score: typeof parsed.score === "number" ? parsed.score : 0,
      details: {
        brightness:
          parsed.details?.brightness === "low" || parsed.details?.brightness === "high"
            ? parsed.details.brightness
            : "good",
        glare: Boolean(parsed.details?.glare),
        blur: Boolean(parsed.details?.blur),
        angle: parsed.details?.angle === "bad" ? "bad" : "good",
        background: parsed.details?.background === "bad" ? "bad" : "good",
      },
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return fallbackAnalysis(["AI 품질 분석에 실패했습니다. 잠시 후 다시 시도해주세요."]);
  }
}
