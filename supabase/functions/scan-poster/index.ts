// ============================================================================
// MadarisJob.com — Secure Poster-to-Ad AI Vision Scanner (Supabase Edge Function)
//
// Deploy:
//   1. supabase secrets set GEMINI_API_KEY="YOUR_KEY"
//   2. supabase functions deploy scan-poster --no-verify-jwt
//
// Security guarantees:
//   * GEMINI_API_KEY stays 100% server-side (never exposed in frontend code).
//   * Sets store: false so poster images with phone numbers are not retained.
//   * Validates MIME type & size (max 5 MB).
//   * Never invents missing facts; flags uncertain fields for human review.
// ============================================================================
import { GoogleGenAI } from "npm:@google/genai@^2.3.0";

const ALLOWED_ORIGINS = new Set([
  "https://madarisjob.com",
  "https://www.madarisjob.com",
  "http://localhost:8090",
  "http://127.0.0.1:8090",
]);

function corsHeaders(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://madarisjob.com";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey",
    "Content-Type": "application/json",
  };
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    adType: { type: "string", enum: ["hiring", "seeking"] },
    isMosqueService: { type: "boolean" },
    detectedLanguage: { type: "string", enum: ["ur", "ar", "en", "hi"] },
    title: { type: "string" },
    organization: { type: "string" },
    location: { type: "string" },
    province: { type: "string" },
    country: { type: "string" },
    department: { type: "string" },
    position: { type: "string" },
    qualCategory: { type: "string" },
    qualification: { type: "string" },
    salary: { type: "string" },
    facilities: { type: "array", items: { type: "string" } },
    responsibilities: { type: "array", items: { type: "string" } },
    phone: { type: "string" },
    whatsapp: { type: "string" },
    requirements: { type: "string" },
    experienceYears: { type: "integer" },
    uncertainFields: { type: "array", items: { type: "string" } },
    translations: {
      type: "object",
      properties: {
        ur: { type: "object", properties: { title: { type: "string" }, organization: { type: "string" }, location: { type: "string" }, requirements: { type: "string" } } },
        ar: { type: "object", properties: { title: { type: "string" }, organization: { type: "string" }, location: { type: "string" }, requirements: { type: "string" } } },
        en: { type: "object", properties: { title: { type: "string" }, organization: { type: "string" }, location: { type: "string" }, requirements: { type: "string" } } },
        hi: { type: "object", properties: { title: { type: "string" }, organization: { type: "string" }, location: { type: "string" }, requirements: { type: "string" } } },
      },
    },
  },
  required: ["adType", "detectedLanguage", "title", "phone", "uncertainFields"],
};

const PROMPT = `You are a careful OCR & structured extraction assistant for MadarisJob.com (Islamic madrasa, maktab, and mosque jobs portal).
Read this uploaded recruitment or job-seeker poster image (which may be in Urdu Nastaliq, Arabic, Hindi, or English).
Rules:
1. Extract ONLY facts explicitly printed on the poster. NEVER guess, invent, or fabricate any missing phone number, salary, qualification, institution name, or facility.
2. Leave unreadable or missing text fields as "" (empty string), and facilities as [].
3. Carefully double-check every single digit of phone and WhatsApp numbers (including country codes like +91, +92, +977, +966). If ANY digit or word is blurry/ambiguous, add that field name to "uncertainFields".
4. Preserve names, phone numbers, and numbers accurately. Set "country" as 2-letter ISO code if clearly stated (IN, PK, NP, SA, AE, BD, GB, etc.) or "". Extract "province" (state/province) if printed.
5. Set "position" to one of: Ustad, Imam, Muazzin, Hafiz, Qari, Safeer, Other (or "" if unclear). Map "department" to one of: شعبہ حفظ, ناظرہ مع تجوید, کتبِ درس نظامی, عصری تعلیم / انگلش و حساب, کمپیوٹر و ایڈمن, سفیرِ مدرسہ (سفارت و رابطہ), شعبۂ امامت و خطابت, شعبۂ مؤذنی و خدماتِ مسجد (or ""). Map "qualCategory" to one of: حافظ و قاری, امام و خطیب / عالمِ دین, عالم و فاضل (درس نظامی), مفتی / تخصص, عصری تعلیم (B.A / B.Ed / M.A), کمپیوٹر و اکاؤنٹس, سفیرِ مدرسہ / رابطہ کار (or "").
6. Provide accurate, faithful translations of title, organization, location, and requirements into ur, ar, en, and hi inside "translations". Do NOT invent extra details during translation.
7. Return strictly valid JSON matching the schema.`;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), { status: 405, headers });
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ ok: false, error: "ai_not_configured" }), { status: 503, headers });
  }

  try {
    const body = await req.json();
    const rawBase64 = String(body?.imageBase64 || "").replace(/^data:image\/[a-zA-Z+.-]+;base64,/, "");
    const mimeType = String(body?.mimeType || "image/jpeg").toLowerCase();

    if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType)) {
      return new Response(JSON.stringify({ ok: false, error: "unsupported_mime" }), { status: 400, headers });
    }
    if (!rawBase64 || rawBase64.length > 7_000_000) {
      return new Response(JSON.stringify({ ok: false, error: "image_too_large_or_missing" }), { status: 400, headers });
    }

    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: "gemini-3.8-flash",
      store: false,
      input: [
        { type: "text", text: PROMPT },
        { type: "image", data: rawBase64, mime_type: mimeType },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RESPONSE_SCHEMA,
      },
    });

    let rawText = interaction.output_text || "";
    if (!rawText && Array.isArray((interaction as { steps?: Array<{ content?: Array<{ type?: string; text?: string }> }> }).steps)) {
      const steps = (interaction as { steps: Array<{ content?: Array<{ type?: string; text?: string }> }> }).steps;
      for (let i = steps.length - 1; i >= 0; i--) {
        const hit = steps[i]?.content?.find((p) => p?.type === "text" && p?.text);
        if (hit?.text) { rawText = hit.text; break; }
      }
    }
    const cleanJson = rawText.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleanJson || "{}");
    return new Response(JSON.stringify({ ok: true, engine: "gemini-3.8-flash", data: parsed }), { status: 200, headers });
  } catch (err) {
    console.error("scan-poster error:", err);
    return new Response(JSON.stringify({ ok: false, error: "scan_failed" }), { status: 500, headers });
  }
});
