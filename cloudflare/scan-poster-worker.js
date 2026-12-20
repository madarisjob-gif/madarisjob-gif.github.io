// ============================================================================
// MadarisJob.com — Alternative Cloudflare Worker for AI Poster Scanning
//
// Deploy on Cloudflare Dashboard -> Workers -> Create Worker:
//   * Add Secret: GEMINI_API_KEY
//   * Route: https://madarisjob.com/api/scan-poster (or worker URL)
//   * Then set window.MADARIS_AI_SCAN_ENDPOINT = '/api/scan-poster' in index.html
//
// Security: GEMINI_API_KEY is stored ONLY as a Worker Secret, never in frontend!
// Uses Interactions API (gemini-3.8-flash) with store: false.
// ============================================================================
const ALLOWED = new Set([
  'https://madarisjob.com',
  'https://www.madarisjob.com',
  'http://localhost:8090',
  'http://127.0.0.1:8090'
]);

function headersFor(origin) {
  return {
    'Access-Control-Allow-Origin': origin && ALLOWED.has(origin) ? origin : 'https://madarisjob.com',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
}

export default {
  async fetch(request, env) {
    const h = headersFor(request.headers.get('Origin'));
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (request.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), { status: 405, headers: h });
    if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({ ok: false, error: 'ai_not_configured' }), { status: 503, headers: h });

    try {
      const body = await request.json();
      const rawBase64 = String(body?.imageBase64 || '').replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '');
      const mimeType = String(body?.mimeType || 'image/jpeg').toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) || !rawBase64 || rawBase64.length > 7_000_000) {
        return new Response(JSON.stringify({ ok: false, error: 'invalid_image' }), { status: 400, headers: h });
      }

      const prompt = 'Extract ONLY explicitly printed facts from this Islamic madrasa/mosque recruitment or candidate poster (Urdu Nastaliq, Arabic, Hindi, or English). Never invent missing data. Return strict JSON with keys: adType ("hiring"|"seeking"), isMosqueService (boolean), detectedLanguage ("ur"|"ar"|"en"|"hi"), title, organization, location, country (2-letter ISO or ""), position (Ustad|Imam|Muazzin|Hafiz|Qari|Safeer|Other|""), qualification, salary, facilities (string[]), phone, whatsapp, requirements, experienceYears (number), uncertainFields (string[]), translations ({ur,ar,en,hi} each with {title,organization,location,requirements}). Flag any blurry digit or uncertain text in uncertainFields.';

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
          response_format: { type: 'text', mime_type: 'application/json' }
        })
      });

      if (!apiRes.ok) {
        return new Response(JSON.stringify({ ok: false, error: 'upstream_error', status: apiRes.status }), { status: 502, headers: h });
      }
      const apiJson = await apiRes.json();
      const textOut = apiJson?.output_text
        || apiJson?.steps?.flatMap((s) => s.outputs || []).find((o) => o.type === 'text')?.text
        || '{}';
      const data = JSON.parse(textOut);
      return new Response(JSON.stringify({ ok: true, engine: 'gemini-3.8-flash', data }), { status: 200, headers: h });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: 'scan_failed' }), { status: 500, headers: h });
    }
  }
};
