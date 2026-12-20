/* ==========================================================================
 * MadarisJob.com — Hybrid Poster-to-Form AI Scanner (js/poster-ai-scan.js)
 *
 * Flow:
 *   1. User uploads an existing Facebook/WhatsApp poster image.
 *   2. Image is attached to the existing form banner/photo uploader AND
 *      compressed safely in browser (max 1400px JPEG).
 *   3. Tries secure server-side AI Vision endpoint (Gemini 3.8 Flash via
 *      Supabase Edge Function / Cloudflare Worker — NO API key in frontend!).
 *   4. If backend endpoint is not deployed/reachable, automatically falls back
 *      to lazy-loaded client-side Tesseract.js OCR + smart multilingual regex.
 *   5. Pre-fills ALL recognized form fields inside the EXISTING form,
 *      highlights extracted & uncertain fields, and ALWAYS lets the user
 *      review/edit everything + enter their 4-digit PIN before publishing!
 *   6. NEVER auto-publishes and NEVER invents missing data.
 * ========================================================================== */
(function () {
  'use strict';

  const ENDPOINTS = [
    '/api/scan-poster',
    'https://dwlejyttqghvoqowkxsj.supabase.co/functions/v1/scan-poster'
  ];
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const MSG = {
    ur: {
      scanningAi: '✨ AI پوسٹر پڑھ رہا ہے اور فارم بھر رہا ہے...',
      scanningOcr: '🔍 مفت OCR پوسٹر پڑھ رہا ہے (پہلی بار چند سیکنڈ لگ سکتے ہیں)...',
      doneAi: '✅ پوسٹر سے تفصیلات خودکار بھر دی گئیں! شائع کرنے سے پہلے ہر خانہ (خاص طور پر فون نمبر اور تنخواہ) چیک اور درست کریں، پھر 4 ہندسوں کا PIN درج کر کے پوسٹ کریں۔',
      doneOcr: '⚠️ مفت OCR سے ابتدائی تفصیلات بھر دی گئیں (اردو نستعلیق میں غلطی ممکن ہے)۔ براہِ کرم تصویر دیکھ کر تمام خانے لازماً چیک اور درست کریں، پھر 4 ہندسوں کا PIN درج کر کے شائع کریں۔',
      uncertainPrefix: 'چیک کرنے والے خانے: ',
      errRead: 'تصویر پڑھی نہیں جا سکی۔ براہِ کرم صاف تصویر اپ لوڈ کریں یا فارم خود پُر کریں۔',
      errType: 'صرف JPG، PNG یا WebP تصویر منتخب کریں۔'
    },
    ar: {
      scanningAi: '✨ الذكاء الاصطناعي يقرأ الملصق ويملأ النموذج...',
      scanningOcr: '🔍 جارٍ قراءة الملصق عبر OCR المجاني (قد يستغرق بضع ثوانٍ)...',
      doneAi: '✅ تمت تعبئة البيانات تلقائياً! يرجى مراجعة كل حقل (خصوصاً الهاتف والراتب) وتعديله عند الحاجة، ثم أدخل رمز PIN وانشر.',
      doneOcr: '⚠️ تمت تعبئة بيانات أولية عبر OCR المجاني (قد تحدث أخطاء في الخطوط المزخرفة). يرجى التحقق وتعديل جميع الحقول قبل النشر.',
      uncertainPrefix: 'حقول تحتاج مراجعة: ',
      errRead: 'تعذرت قراءة الصورة. يرجى رفع صورة أوضح أو التعبئة يدوياً.',
      errType: 'يرجى اختيار صورة JPG أو PNG أو WebP فقط.'
    },
    en: {
      scanningAi: '✨ AI is reading the poster and pre-filling the form...',
      scanningOcr: '🔍 Running free browser OCR (first load may take a few seconds)...',
      doneAi: '✅ Details extracted automatically! Please verify and edit every field (especially phone & salary), enter your 4-digit PIN, then publish.',
      doneOcr: '⚠️ Initial details extracted via free OCR (stylized Urdu Nastaliq may have errors). Please carefully check & correct all fields before publishing.',
      uncertainPrefix: 'Please verify: ',
      errRead: 'Could not read this image. Try a clearer photo or fill the form manually.',
      errType: 'Please select a JPG, PNG, or WebP image.'
    },
    hi: {
      scanningAi: '✨ AI पोस्टर पढ़कर फ़ॉर्म भर रहा है...',
      scanningOcr: '🔍 मुफ़्त OCR पोस्टर पढ़ रहा है (पहली बार कुछ सेकंड लग सकते हैं)...',
      doneAi: '✅ पोस्टर से जानकारी अपने आप भर दी गई! प्रकाशित करने से पहले हर फ़ील्ड (विशेषकर फ़ोन व वेतन) जांचें व सुधारें, फिर 4 अंकों का PIN डालें।',
      doneOcr: '⚠️ मुफ़्त OCR से प्रारंभिक जानकारी भरी गई है (स्टाइलिज़्ड उर्दू में त्रुटि संभव है)। कृपया सभी फ़ील्ड जांचकर व सुधारकर ही प्रकाशित करें।',
      uncertainPrefix: 'कृपया जांचें: ',
      errRead: 'छवि पढ़ी नहीं जा सकी। साफ़ छवि अपलोड करें या फ़ॉर्म स्वयं भरें।',
      errType: 'केवल JPG, PNG या WebP छवि चुनें।'
    }
  };

  const getLang = () => {
    const l = String(document.documentElement.lang || 'ur').toLowerCase();
    return MSG[l] ? l : 'ur';
  };
  const m = (k) => (MSG[getLang()] || MSG.ur)[k] || '';

  function compressImageToJpeg(file, maxDim = 1400, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('img_failed'));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = cv.toDataURL('image/jpeg', quality);
          resolve({ dataUrl, mimeType: 'image/jpeg', base64: dataUrl.split(',')[1] || '' });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (window.Tesseract) { resolve(window.Tesseract); return; }
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Tesseract));
        existing.addEventListener('error', () => reject(new Error('script_failed')));
        return;
      }
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error('script_failed'));
      document.head.appendChild(s);
    });
  }

  function parseOcrTextSmart(rawText, mode) {
    const text = String(rawText || '').trim();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length >= 2);
    // Extract phone / whatsapp numbers safely (8-15 digits, optional leading +)
    const phones = [];
    const phoneMatches = text.match(/(?:\+?\d[\d\s\-()]{7,16}\d)/g) || [];
    for (const pm of phoneMatches) {
      const digits = pm.replace(/[^\d+]/g, '');
      const plain = digits.replace(/\D/g, '');
      if (plain.length >= 8 && plain.length <= 15 && !phones.includes(digits)) {
        phones.push(digits);
      }
    }
    // Extract salary clue
    let salary = '';
    const salMatch = text.match(/(?:salary|مشاہرہ|تنخواہ|الراتب|वेतन)[:\s\-]*([^\n]{2,40})/i)
      || text.match(/(?:rs\.?|inr|pkr|npr|sar|₹|₨)\s*[\d,]{3,9}(?:\s*(?:to|تا|-)\s*[\d,]{3,9})?/i);
    if (salMatch) salary = (salMatch[1] || salMatch[0] || '').trim();

    // Infer position keyword
    let position = '';
    if (/imam|خطیب|امام|إمام/i.test(text)) position = 'Imam';
    else if (/muazzin|مؤذن|موذن/i.test(text)) position = 'Muazzin';
    else if (/qari|قاری|قارئ|تجوید/i.test(text)) position = 'Qari';
    else if (/hafiz|حافظ/i.test(text)) position = 'Hafiz';
    else if (/safeer|سفیر/i.test(text)) position = 'Safeer';
    else if (/ustad|teacher|مدرس|استاد|معلم/i.test(text)) position = 'Ustad';

    return {
      adType: mode === 'teacher' ? 'seeking' : 'hiring',
      isMosqueService: /مسجد|masjid|mosque|امام|مؤذن|imam|muazzin/i.test(text),
      detectedLanguage: /[\u0900-\u097F]/.test(text) ? 'hi' : /[\u0600-\u06FF]/.test(text) ? 'ur' : 'en',
      title: lines[0] ? lines[0].slice(0, 120) : '',
      organization: lines[1] ? lines[1].slice(0, 120) : '',
      location: '',
      country: /\+977|nepal|نیپال/i.test(text) ? 'NP' : /\+92|pakistan|پاکستان/i.test(text) ? 'PK' : /\+966|saudi|سعودی/i.test(text) ? 'SA' : /\+91|india|بھارت/i.test(text) ? 'IN' : '',
      position,
      qualification: '',
      salary,
      facilities: [],
      phone: phones[0] || '',
      whatsapp: phones[1] || '',
      requirements: lines.slice(0, 10).join('\n').slice(0, 1000),
      uncertainFields: ['title', 'organization', 'location', 'qualification', 'salary', 'phone']
    };
  }

  function highlightField(el, isUncertain) {
    if (!el) return;
    el.classList.remove('ring-2', 'ring-amber-400', 'ring-emerald-400', 'bg-amber-50/50', 'bg-emerald-50/40');
    if (isUncertain) {
      el.classList.add('ring-2', 'ring-amber-400', 'bg-amber-50/50');
    } else {
      el.classList.add('ring-2', 'ring-emerald-400', 'bg-emerald-50/40');
    }
  }

  function setInputVal(id, val, uncertainSet, fieldKey) {
    const el = document.getElementById(id);
    if (!el || val === undefined || val === null || String(val).trim() === '') return false;
    el.value = String(val).trim();
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    highlightField(el, uncertainSet.has(fieldKey));
    return true;
  }

  function applyExtractedToForm(data, mode) {
    const uncertain = new Set(Array.isArray(data.uncertainFields) ? data.uncertainFields : []);
    if (mode === 'job') {
      if (data.isMosqueService) {
        const mosqueRadio = document.querySelector('#post-job-form input[name="openingType"][value="mosque"]');
        if (mosqueRadio) { mosqueRadio.checked = true; mosqueRadio.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      if (data.country) setInputVal('job-country', data.country.toUpperCase(), uncertain, 'country');
      setInputVal('job-madrasa', data.organization, uncertain, 'organization');
      setInputVal('job-location', data.location, uncertain, 'location');
      setInputVal('job-title', data.title, uncertain, 'title');
      setInputVal('job-position', data.position, uncertain, 'position');
      setInputVal('job-required-qual', data.qualification, uncertain, 'qualification');
      setInputVal('job-salary', data.salary, uncertain, 'salary');
      setInputVal('job-phone', data.phone, uncertain, 'phone');
      setInputVal('job-whatsapp', data.whatsapp, uncertain, 'whatsapp');
      setInputVal('job-requirements', data.requirements, uncertain, 'requirements');
      if (Array.isArray(data.facilities) && data.facilities.length) {
        document.querySelectorAll('#post-job-form input[name="facilities"]').forEach((cb) => {
          const hit = data.facilities.some((f) => String(f).includes(cb.value) || cb.value.includes(String(f)));
          if (hit) cb.checked = true;
        });
      }
    } else {
      setInputVal('teacher-name', data.organization || data.title, uncertain, 'organization');
      setInputVal('teacher-phone', data.phone, uncertain, 'phone');
      setInputVal('teacher-whatsapp', data.whatsapp, uncertain, 'whatsapp');
      setInputVal('teacher-position', data.position, uncertain, 'position');
      setInputVal('teacher-degree', data.qualification, uncertain, 'qualification');
      setInputVal('teacher-city', data.location, uncertain, 'location');
      setInputVal('teacher-salary', data.salary, uncertain, 'salary');
      if (data.experienceYears) setInputVal('teacher-experience', String(data.experienceYears), uncertain, 'experienceYears');
      setInputVal('teacher-bio', data.requirements, uncertain, 'requirements');
    }

    // Store AI translations into portal cache if available
    if (data.translations && typeof window.MadarisRegisterTranslations === 'function') {
      try { window.MadarisRegisterTranslations(data.translations, data); } catch (e) {}
    }
  }

  function mirrorFileToExistingUploader(file, uploaderInputId) {
    try {
      const target = document.getElementById(uploaderInputId);
      if (!target || typeof DataTransfer === 'undefined') return;
      const dt = new DataTransfer();
      dt.items.add(file);
      target.files = dt.files;
      target.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {}
  }

  async function scanPosterFile(file, mode, statusEl) {
    if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type || '')) {
      if (statusEl) { statusEl.textContent = m('errType'); statusEl.className = 'text-xs font-bold text-red-700 mt-2'; }
      return { ok: false, error: 'invalid_type' };
    }

    // 1. Reuse existing banner/photo uploader automatically!
    mirrorFileToExistingUploader(file, mode === 'job' ? 'job-logo-file' : 'teacher-photo-file');

    if (statusEl) {
      statusEl.textContent = m('scanningAi');
      statusEl.className = 'text-xs font-bold text-emerald-900 mt-2';
    }

    let compressed;
    try {
      compressed = await compressImageToJpeg(file);
    } catch (e) {
      if (statusEl) { statusEl.textContent = m('errRead'); statusEl.className = 'text-xs font-bold text-red-700 mt-2'; }
      return { ok: false, error: 'compress_failed' };
    }

    // 2. Try secure server-side AI Vision endpoints (Cloudflare /api/scan-poster first, then Supabase Edge Function)
    const endpoints = window.MADARIS_AI_SCAN_ENDPOINT ? [window.MADARIS_AI_SCAN_ENDPOINT] : ENDPOINTS;
    for (const endpoint of endpoints) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 16000);
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: compressed.base64, mimeType: compressed.mimeType }),
          signal: ctrl.signal
        });
        clearTimeout(timer);
        if (res.ok) {
          const json = await res.json();
          if (json && json.ok && json.data) {
            applyExtractedToForm(json.data, mode);
            const uList = Array.isArray(json.data.uncertainFields) && json.data.uncertainFields.length
              ? `\n${m('uncertainPrefix')}${json.data.uncertainFields.join(', ')}`
              : '';
            if (statusEl) {
              statusEl.textContent = m('doneAi') + uList;
              statusEl.className = 'text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 mt-2 whitespace-pre-line';
            }
            return { ok: true, engine: json.engine || 'gemini', data: json.data };
          }
        }
      } catch (e) {
        // Endpoint not deployed or unreachable — try next endpoint or free OCR fallback
      }
    }

    // 3. Free lazy-loaded Tesseract.js fallback (always shows review warning!)
    if (statusEl) {
      statusEl.textContent = m('scanningOcr');
      statusEl.className = 'text-xs font-bold text-amber-900 mt-2';
    }
    try {
      const Tess = await loadScriptOnce(TESSERACT_CDN);
      const ocr = await Tess.recognize(compressed.dataUrl, 'eng+ara+urd+hin');
      const parsed = parseOcrTextSmart(ocr && ocr.data && ocr.data.text || '', mode);
      applyExtractedToForm(parsed, mode);
      if (statusEl) {
        statusEl.textContent = m('doneOcr');
        statusEl.className = 'text-xs font-bold text-amber-950 bg-amber-50 border border-amber-300 rounded-xl p-2.5 mt-2 whitespace-pre-line';
      }
      return { ok: true, engine: 'tesseract_fallback', data: parsed };
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = m('errRead');
        statusEl.className = 'text-xs font-bold text-red-700 mt-2';
      }
      return { ok: false, error: 'all_engines_failed' };
    }
  }

  function wire() {
    const bind = (inputId, statusId, mode) => {
      const inp = document.getElementById(inputId);
      const st = document.getElementById(statusId);
      if (!inp || inp.__aiScanWired) return;
      inp.__aiScanWired = true;
      inp.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) scanPosterFile(f, mode, st);
      });
    };
    bind('job-poster-scan-input', 'job-poster-scan-status', 'job');
    bind('teacher-poster-scan-input', 'teacher-poster-scan-status', 'teacher');
  }

  window.MadarisPosterScanner = {
    scanFile: scanPosterFile,
    parseOcrTextSmart,
    wire
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
})();
