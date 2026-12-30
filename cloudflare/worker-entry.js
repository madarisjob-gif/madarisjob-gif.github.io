// ============================================================================
// MadarisJob.com — Unified Cloudflare Worker Entry (Static Assets + /api/scan-poster)
//
// * Routes POST/OPTIONS /api/scan-poster -> Gemini 3.8 Flash Vision
//   using encrypted Worker Secret `env.GEMINI_API_KEY` (zero keys in frontend!).
// * Routes everything else -> env.ASSETS.fetch(request) (full static site,
//   clean URLs, _headers, _redirects preserved unchanged).
// ============================================================================
const ALLOWED_ORIGINS = new Set([
  'https://madarisjob.com',
  'https://www.madarisjob.com',
  'http://localhost:8090',
  'http://127.0.0.1:8090'
]);

function corsHeaders(origin) {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : 'https://madarisjob.com';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
}

function extractInteractionText(apiJson) {
  if (!apiJson || typeof apiJson !== 'object') return '{}';
  if (typeof apiJson.output_text === 'string' && apiJson.output_text.trim()) {
    return apiJson.output_text;
  }
  const steps = Array.isArray(apiJson.steps) ? apiJson.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i];
    if (!s || typeof s !== 'object') continue;
    // Current Interactions API shape: step.type === 'model_output', step.content[]
    if (Array.isArray(s.content)) {
      const hit = s.content.find((part) => part && part.type === 'text' && typeof part.text === 'string' && part.text.trim());
      if (hit) return hit.text;
    }
    // Defensive fallback for alternate output array
    if (Array.isArray(s.outputs)) {
      const hit = s.outputs.find((part) => part && part.type === 'text' && typeof part.text === 'string' && part.text.trim());
      if (hit) return hit.text;
    }
  }
  return '{}';
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned || '{}');
  return parsed && typeof parsed === 'object' ? parsed : {};
}

const VALID_DEPARTMENTS = [
  'شعبہ حفظ',
  'ناظرہ مع تجوید',
  'کتبِ درس نظامی',
  'عصری تعلیم / انگلش و حساب',
  'کمپیوٹر و ایڈمن',
  'سفیرِ مدرسہ (سفارت و رابطہ)',
  'شعبۂ امامت و خطابت',
  'شعبۂ مؤذنی و خدماتِ مسجد'
];

const VALID_QUAL_CATS = [
  'حافظ و قاری',
  'امام و خطیب / عالمِ دین',
  'عالم و فاضل (درس نظامی)',
  'مفتی / تخصص',
  'عصری تعلیم (B.A / B.Ed / M.A)',
  'کمپیوٹر و اکاؤنٹس',
  'سفیرِ مدرسہ / رابطہ کار'
];

async function handleScanPoster(request, env) {
  const h = corsHeaders(request.headers.get('Origin'));
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: h });
  }
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), { status: 405, headers: h });
  }
  if (!env || !env.GEMINI_API_KEY) {
    return new Response(JSON.stringify({ ok: false, error: 'ai_not_configured' }), { status: 503, headers: h });
  }

  try {
    const body = await request.json();
    const rawBase64 = String(body?.imageBase64 || '').replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '');
    const mimeType = String(body?.mimeType || 'image/jpeg').toLowerCase();

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) || !rawBase64 || rawBase64.length > 7_000_000) {
      return new Response(JSON.stringify({ ok: false, error: 'invalid_image' }), { status: 400, headers: h });
    }

    const prompt = [
      'You are an accurate OCR and structured extraction assistant for MadarisJob.com (Islamic madrasa, maktab, and mosque jobs portal).',
      'Read this uploaded banner/poster image (Urdu Nastaliq, Arabic, Hindi, or English).',
      'Extract ONLY facts explicitly printed on the poster. NEVER guess or invent missing data. Leave missing fields as "" or [].',
      'Return strictly valid JSON with keys:',
      'adType ("hiring" | "seeking"), isMosqueService (boolean), detectedLanguage ("ur" | "ar" | "en" | "hi"),',
      'title, organization, location (city/district/town), province (state/province if shown), country (2-letter ISO code like IN, PK, NP, SA, AE, BD, GB or ""),',
      `department (exact match from: ${VALID_DEPARTMENTS.join(' | ')} or ""),`,
      'position (Ustad | Imam | Muazzin | Hafiz | Qari | Safeer | Other | ""),',
      `qualCategory (exact match from: ${VALID_QUAL_CATS.join(' | ')} or ""),`,
      'qualification (exact degree/madrasa printed), salary, facilities (string[]), responsibilities (string[]),',
      'phone, whatsapp, requirements, experienceYears (integer),',
      'uncertainFields (string[] — list any field with blurry digits or unclear text),',
      'translations ({ ur: {title,organization,location,requirements}, ar: {...}, en: {...}, hi: {...} }).'
    ].join(' ');

    const apiRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        model: 'gemini-3.8-flash',
        store: false,
        input: [
          { type: 'text', text: prompt },
          { type: 'image', data: rawBase64, mime_type: mimeType }
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json'
        }
      })
    });

    if (!apiRes.ok) {
      return new Response(JSON.stringify({ ok: false, error: 'upstream_error', status: apiRes.status }), { status: 502, headers: h });
    }

    const apiJson = await apiRes.json();
    const textOut = extractInteractionText(apiJson);
    const data = parseJsonSafe(textOut);
    return new Response(JSON.stringify({ ok: true, engine: 'gemini-3.8-flash', data }), { status: 200, headers: h });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'scan_failed' }), { status: 500, headers: h });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/scan-poster') {
      return handleScanPoster(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
