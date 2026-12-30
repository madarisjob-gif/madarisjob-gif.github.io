/* ==========================================================================
 * MadarisJob.com — Hybrid Poster-to-Form AI Scanner (js/poster-ai-scan.js)
 *
 * Flow:
 *   1. User uploads an existing Facebook/WhatsApp/custom banner image.
 *   2. Image is attached to the form's banner/photo uploader AND shown as a
 *      crisp preview thumbnail right inside the scan review card.
 *   3. Tries secure server-side AI Vision endpoint (Gemini 3.8 Flash via
 *      Cloudflare Worker `/api/scan-poster` or Supabase Edge Function).
 *   4. If backend endpoint is unreachable, automatically falls back to
 *      lazy-loaded client-side Tesseract.js OCR + smart multilingual parser.
 *   5. Pre-fills ALL recognized fields — including Country, Province/State
 *      (exact match OR custom input), Department, Position, Qualification
 *      Category, Salary, Facilities, Responsibilities, Phone, WhatsApp, Bio!
 *   6. Highlights filled fields (green = confident, amber = verify) and
 *      guides the user to enter their 4-digit PIN and tap Publish!
 *   7. NEVER auto-publishes without user review and NEVER invents missing data.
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
      scanningAi: '✨ AI پوسٹر پڑھ رہا ہے اور تمام خانے خودکار بھر رہا ہے...',
      scanningOcr: '🔍 مفت OCR پوسٹر پڑھ رہا ہے (پہلی بار چند سیکنڈ لگ سکتے ہیں)...',
      doneAi: '✅ پوسٹر منسلک ہو گیا اور تفصیلات خودکار بھر دی گئیں! شائع کرنے سے پہلے ہر خانہ (خاص طور پر فون نمبر، علاقہ اور تنخواہ) چیک کر لیں، 4 ہندسوں کا PIN درج کریں اور «شائع کریں» دبا دیں۔',
      doneOcr: '⚠️ پوسٹر منسلک ہو گیا اور مفت OCR سے ابتدائی تفصیلات بھر دی گئیں (اردو نستعلیق میں غلطی ممکن ہے)۔ براہِ کرم تصویر دیکھ کر تمام خانے لازماً چیک اور درست کریں، پھر 4 ہندسوں کا PIN درج کر کے شائع کریں۔',
      uncertainPrefix: 'چیک کرنے والے خانے: ',
      errRead: 'تصویر پڑھی نہیں جا سکی۔ پوسٹر تصویر منسلک کر دی گئی ہے — براہِ کرم نیچے خانے خود پُر کر کے شائع کریں۔',
      errType: 'صرف JPG، PNG یا WebP تصویر منتخب کریں۔',
      bannerReady: 'پوسٹر اشتہار کے ساتھ منسلک ہے۔'
    },
    ar: {
      scanningAi: '✨ الذكاء الاصطناعي يقرأ الملصق ويملأ جميع الحقول تلقائياً...',
      scanningOcr: '🔍 جارٍ قراءة الملصق عبر OCR المجاني (قد يستغرق بضع ثوانٍ)...',
      doneAi: '✅ تم إرفاق الملصق وتعبئة البيانات تلقائياً! راجع الحقول (خصوصاً الهاتف والمدينة والراتب)، أدخل رمز PIN المكون من 4 أرقام ثم اضغط «نشر».',
      doneOcr: '⚠️ تم إرفاق الملصق وتعبئة بيانات أولية عبر OCR المجاني (قد تحدث أخطاء في الخطوط المزخرفة). يرجى مراجعة وتعديل الحقول قبل النشر.',
      uncertainPrefix: 'حقول تحتاج مراجعة: ',
      errRead: 'تعذرت قراءة النص. تم إرفاق صورة الملصق — يرجى تعبئة الحقول يدوياً ثم النشر.',
      errType: 'يرجى اختيار صورة JPG أو PNG أو WebP فقط.',
      bannerReady: 'الملصق مرفق مع الإعلان.'
    },
    en: {
      scanningAi: '✨ AI is reading your banner and auto-filling all fields...',
      scanningOcr: '🔍 Running free browser OCR (first load may take a few seconds)...',
      doneAi: '✅ Banner attached & details auto-filled! Please verify every field (especially phone, state/city & salary), enter your 4-digit PIN, then tap Publish.',
      doneOcr: '⚠️ Banner attached & initial details extracted via free OCR (stylized Urdu Nastaliq may have errors). Please review & correct all fields, enter your 4-digit PIN, then publish.',
      uncertainPrefix: 'Please verify: ',
      errRead: 'Could not read text automatically. Your banner is attached — please fill the form below and publish.',
      errType: 'Please select a JPG, PNG, or WebP image.',
      bannerReady: 'Banner attached to this announcement.'
    },
    hi: {
      scanningAi: '✨ AI आपका पोस्टर पढ़कर सभी फ़ील्ड अपने आप भर रहा है...',
      scanningOcr: '🔍 मुफ़्त OCR पोस्टर पढ़ रहा है (पहली बार कुछ सेकंड लग सकते हैं)...',
      doneAi: '✅ पोस्टर जुड़ गया और जानकारी अपने आप भर दी गई! कृपया हर फ़ील्ड (विशेषकर फ़ोन, राज्य/शहर व वेतन) जांच लें, 4 अंकों का PIN डालें और «प्रकाशित करें» दबाएँ।',
      doneOcr: '⚠️ पोस्टर जुड़ गया और मुफ़्त OCR से प्रारंभिक जानकारी भरी गई (स्टाइलिज़्ड उर्दू में त्रुटि संभव है)। कृपया सभी फ़ील्ड जांचकर व सुधारकर ही प्रकाशित करें।',
      uncertainPrefix: 'कृपया जांचें: ',
      errRead: 'टेक्स्ट पढ़ा नहीं जा सका। पोस्टर संलग्न है — कृपया नीचे विवरण स्वयं भरकर प्रकाशित करें।',
      errType: 'केवल JPG, PNG या WebP छवि चुनें।',
      bannerReady: 'पोस्टर इस विज्ञापन के साथ संलग्न है।'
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

  function inferDepartment(text) {
    if (/مؤذن|موذن|اذان|muazzin|adhan/i.test(text)) return 'شعبۂ مؤذنی و خدماتِ مسجد';
    if (/امام|خطیب|إمام|imam|khateeb|khatib|مسجد|masjid|mosque/i.test(text)) return 'شعبۂ امامت و خطابت';
    if (/سفیر|سفارت|safeer|fundrais/i.test(text)) return 'سفیرِ مدرسہ (سفارت و رابطہ)';
    if (/کمپیوٹر|computer|admin|account|اکاؤنٹ|دفتر/i.test(text)) return 'کمپیوٹر و ایڈمن';
    if (/انگلش|حساب|سائنس|english|math|science|school|اسکول/i.test(text)) return 'عصری تعلیم / انگلش و حساب';
    if (/درس\s*نظامی|عالم|فاضل|مفتی|بخاری|فقہ|حدیث|alim|fazil|mufti/i.test(text)) return 'کتبِ درس نظامی';
    if (/ناظرہ|تجوید|قراءت|قاری|nazra|tajweed|qari/i.test(text)) return 'ناظرہ مع تجوید';
    if (/حفظ|حافظ|hafiz|hifz/i.test(text)) return 'شعبہ حفظ';
    return '';
  }

  function inferQualCategory(text) {
    if (/مفتی|تخصص|mufti/i.test(text)) return 'مفتی / تخصص';
    if (/سفیر|safeer/i.test(text)) return 'سفیرِ مدرسہ / رابطہ کار';
    if (/کمپیوٹر|computer|account|اکاؤنٹ/i.test(text)) return 'کمپیوٹر و اکاؤنٹس';
    if (/b\.?a|b\.?ed|m\.?a|graduate|گریجویٹ|بی اے|ایم اے/i.test(text)) return 'عصری تعلیم (B.A / B.Ed / M.A)';
    if (/امام|خطیب|imam/i.test(text) && /عالم|alim/i.test(text)) return 'امام و خطیب / عالمِ دین';
    if (/عالم|فاضل|درس\s*نظامی|alim|fazil|dars/i.test(text)) return 'عالم و فاضل (درس نظامی)';
    if (/حافظ|قاری|حفظ|تجوید|hafiz|qari/i.test(text)) return 'حافظ و قاری';
    return '';
  }

  function inferFacilities(text) {
    const out = [];
    if (/رہائش|accommodation|room|quarter|کمرہ|قیام/i.test(text)) out.push('رہائش');
    if (/حجرہ|حجرۂ|hujra/i.test(text)) out.push('حجرۂ امامت (کمرہ)');
    if (/کھانا|طعام|food|meal|mess|خوراک/i.test(text)) out.push('کھانا');
    if (/بجلی|انورٹر|electric|inverter/i.test(text)) out.push('بجلی و انورٹر');
    if (/میڈیکل|علاج|medical/i.test(text)) out.push('میڈیکل');
    if (/فیملی|family/i.test(text)) out.push('فیملی کوارٹر');
    if (/چھٹی|leave|vacation|holiday/i.test(text)) out.push('سالانہ چھٹیاں');
    return out;
  }

  function inferProvince(text) {
    const map = [
      ['Uttar Pradesh', /(?:uttar pradesh|\bu\.?p\.?\b|اتر\s*پردیش|उत्तर\s*प्रदेश|deoband|دیوبند|lucknow|لکھنؤ|saharanpur|سہارنپور|bijnor|بجنور|moradabad|مرادآباد|kanpur|کانپور|varanasi|بنارس|azamgarh|اعظم\s*گڑھ|bareilly|بریلی|rampur|رامپور|gorakhpur|گورکھپور)/i],
      ['Bihar', /(?:bihar|بہار|बिहार|patna|پٹنہ|kishanganj|کشن\s*گنج|araria|ارریہ|purnia|پورنیہ|darbhanga|دربھنگہ|madhubani|مدھوبنی|sitamarhi|سیتامڑھی|champaran|چمپارن|muzaffarpur|مظفرپور)/i],
      ['West Bengal', /(?:west bengal|مغربی\s*بنگال|بنگال|बंगाल|kolkata|کولکاتہ|murshidabad|مرشدآباد|malda|مالدہ|siliguri|سلی\s*گڑی|howrah)/i],
      ['Maharashtra', /(?:maharashtra|مہاراشٹر|महाराष्ट्र|mumbai|ممبئی|pune|پونہ|aurangabad|اورنگ\s*آباد|nagpur|ناگپور|malegaon|مالیگاؤں|thane)/i],
      ['Gujarat', /(?:gujarat|گجرات|गुजरात|ahmedabad|احمدآباد|surat|سورت|bharuch|بھروچ|vadodara|rajkot)/i],
      ['Delhi', /(?:delhi|دہلی|दिल्ली|okhla|اوکھلا|jamia|new delhi)/i],
      ['Jharkhand', /(?:jharkhand|جھارکھنڈ|झारखंड|ranchi|رانچی|jamshedpur|dhanbad|bokaro)/i],
      ['Assam', /(?:assam|آسام|असम|guwahati|گوہاٹی|silchar|karimganj|barpeta|nagaon)/i],
      ['Rajasthan', /(?:rajasthan|راجستھان|राजस्थान|jaipur|جے\s*پور|jodhpur|ajmer|اجمیر|kota|mewat|میوات)/i],
      ['Madhya Pradesh', /(?:madhya pradesh|\bm\.?p\.?\b|مدھیہ\s*پردیش|bhopal|بھوپال|indore|اندور|ujjain)/i],
      ['Punjab', /(?:punjab|پنجاب|पंजाब|lahore|لاہور|multan|ملتان|faisalabad|فیصل\s*آباد|rawalpindi|راولپنڈی|gujranwala)/i],
      ['Sindh', /(?:sindh|سندھ|karachi|کراچی|hyderabad|حیدرآباد|sukkur|سکھر)/i],
      ['Khyber Pakhtunkhwa', /(?:\bkpk\b|peshawar|پشاور|swat|سوات|mardan|مردان)/i]
    ];
    for (const [label, rx] of map) {
      if (rx.test(text)) return label;
    }
    return '';
  }

  function parseOcrTextSmart(rawText, mode) {
    const text = String(rawText || '').trim();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length >= 2);
    const phones = [];
    const phoneMatches = text.match(/(?:\+?\d[\d\s\-()]{7,16}\d)/g) || [];
    for (const pm of phoneMatches) {
      const digits = pm.replace(/[^\d+]/g, '');
      const plain = digits.replace(/\D/g, '');
      if (plain.length >= 8 && plain.length <= 15 && !phones.includes(digits)) {
        phones.push(digits);
      }
    }
    let salary = '';
    const salMatch = text.match(/(?:salary|stipend|مشاہرہ|تنخواہ|ہدیہ|الراتب|वेतन|हदिया)[:\s\-]*([^\n]{2,40})/i)
      || text.match(/(?:rs\.?|inr|pkr|npr|sar|aed|₹|₨)\s*[\d,]{3,9}(?:\s*(?:to|تا|-)\s*[\d,]{3,9})?/i);
    if (salMatch) salary = (salMatch[1] || salMatch[0] || '').trim();

    let position = '';
    if (/imam|خطیب|امام|إمام/i.test(text)) position = 'Imam';
    else if (/muazzin|مؤذن|موذن/i.test(text)) position = 'Muazzin';
    else if (/qari|قاری|قارئ|تجوید/i.test(text)) position = 'Qari';
    else if (/hafiz|حافظ/i.test(text)) position = 'Hafiz';
    else if (/safeer|سفیر/i.test(text)) position = 'Safeer';
    else if (/ustad|teacher|مدرس|استاد|معلم/i.test(text)) position = 'Ustad';

    let country = '';
    if (/\+977|nepal|نیپال|नेपाल/i.test(text)) country = 'NP';
    else if (/\+92|pakistan|پاکستان|पाकिस्तान|karachi|lahore|peshawar|sindh/i.test(text)) country = 'PK';
    else if (/\+966|saudi|سعودی|riyadh|jeddah|makkah|madinah/i.test(text)) country = 'SA';
    else if (/\+971|uae|dubai|دبئی|امارات/i.test(text)) country = 'AE';
    else if (/\+880|bangladesh|بنگلہ\s*دیش/i.test(text)) country = 'BD';
    else if (/\+91|india|بھارت|ہندوستان|भारत/i.test(text)) country = 'IN';

    let expYears = 0;
    const expMatch = text.match(/(\d{1,2})\s*(?:\+?\s*)?(?:years?|yrs?|سال|سنوات|वर्ष|साल)/i);
    if (expMatch) expYears = Math.min(50, Math.max(0, Number(expMatch[1]) || 0));

    return {
      adType: mode === 'teacher' ? 'seeking' : 'hiring',
      isMosqueService: /مسجد|masjid|mosque|امام|مؤذن|imam|muazzin/i.test(text),
      detectedLanguage: /[\u0900-\u097F]/.test(text) ? 'hi' : /[\u0600-\u06FF]/.test(text) ? 'ur' : 'en',
      title: lines[0] ? lines[0].slice(0, 120) : '',
      organization: lines[1] ? lines[1].slice(0, 120) : '',
      location: '',
      province: inferProvince(text),
      country,
      department: inferDepartment(text),
      position,
      qualCategory: inferQualCategory(text),
      qualification: inferQualCategory(text),
      salary,
      facilities: inferFacilities(text),
      responsibilities: [],
      phone: phones[0] || '',
      whatsapp: phones[1] || '',
      experienceYears: expYears,
      requirements: lines.slice(0, 10).join('\n').slice(0, 1000),
      uncertainFields: ['title', 'organization', 'location', 'province', 'salary', 'phone']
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
    const str = String(val).trim();
    if (el.tagName === 'SELECT') {
      const exact = Array.from(el.options).find((o) => o.value === str);
      if (exact) {
        el.value = exact.value;
      } else {
        const lower = str.toLowerCase();
        const fuzzy = Array.from(el.options).find((o) =>
          o.value && (
            o.value.toLowerCase().includes(lower) ||
            lower.includes(o.value.toLowerCase()) ||
            (o.textContent || '').toLowerCase().includes(lower)
          )
        );
        if (fuzzy) el.value = fuzzy.value;
        else return false;
      }
    } else {
      el.value = str;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    highlightField(el, uncertainSet.has(fieldKey));
    return true;
  }

  function setProvinceSelect(selectId, customId, provinceVal, uncertainSet) {
    const sel = document.getElementById(selectId);
    const custom = document.getElementById(customId);
    const val = String(provinceVal || '').trim();
    if (!sel || !val) return false;
    const lower = val.toLowerCase();
    const match = Array.from(sel.options).find((o) =>
      o.value && o.value !== '__custom__' && (
        o.value.toLowerCase() === lower ||
        o.value.toLowerCase().includes(lower) ||
        lower.includes(o.value.toLowerCase()) ||
        (o.dataset.regionKey || '').toLowerCase() === lower ||
        (o.textContent || '').toLowerCase().includes(lower)
      )
    );
    if (match) {
      sel.value = match.value;
      if (custom) { custom.hidden = true; custom.value = ''; }
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      highlightField(sel, uncertainSet.has('province'));
      return true;
    }
    if (Array.from(sel.options).some((o) => o.value === '__custom__') && custom) {
      sel.value = '__custom__';
      custom.hidden = false;
      custom.value = val;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      custom.dispatchEvent(new Event('input', { bubbles: true }));
      highlightField(custom, uncertainSet.has('province'));
      return true;
    }
    return false;
  }

  function applyExtractedToForm(data, mode) {
    const uncertain = new Set(Array.isArray(data.uncertainFields) ? data.uncertainFields : []);
    const deptGuess = data.department || inferDepartment(`${data.title || ''} ${data.position || ''} ${data.requirements || ''}`);
    const qualGuess = data.qualCategory || inferQualCategory(`${data.qualification || ''} ${data.title || ''} ${data.requirements || ''}`);

    if (mode === 'job') {
      if (data.isMosqueService) {
        const mosqueRadio = document.querySelector('#post-job-form input[name="openingType"][value="mosque"]');
        if (mosqueRadio) { mosqueRadio.checked = true; mosqueRadio.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      if (data.country) setInputVal('job-country', data.country.toUpperCase(), uncertain, 'country');
      setTimeout(() => {
        if (data.province) setProvinceSelect('job-state', 'job-state-custom', data.province, uncertain);
      }, 60);
      setInputVal('job-madrasa', data.organization, uncertain, 'organization');
      setInputVal('job-location', data.location, uncertain, 'location');
      if (deptGuess) setInputVal('job-department', deptGuess, uncertain, 'department');
      setInputVal('job-position', data.position, uncertain, 'position');
      setInputVal('job-required-qual', qualGuess || data.qualification, uncertain, 'qualification');
      setInputVal('job-title', data.title, uncertain, 'title');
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
      if (Array.isArray(data.responsibilities) && data.responsibilities.length) {
        document.querySelectorAll('#post-job-form input[name="responsibilities"]').forEach((cb) => {
          const hit = data.responsibilities.some((f) => String(f).includes(cb.value) || cb.value.includes(String(f)));
          if (hit) cb.checked = true;
        });
      }
    } else {
      if (data.isMosqueService) {
        const imamRadio = document.querySelector('#register-teacher-form input[name="profileType"][value="imam"]');
        if (imamRadio) { imamRadio.checked = true; imamRadio.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      if (data.country) setInputVal('teacher-country', data.country.toUpperCase(), uncertain, 'country');
      setTimeout(() => {
        if (data.province) setProvinceSelect('teacher-state', 'teacher-state-custom', data.province, uncertain);
      }, 60);
      setInputVal('teacher-name', data.organization || data.title, uncertain, 'organization');
      setInputVal('teacher-phone', data.phone, uncertain, 'phone');
      setInputVal('teacher-whatsapp', data.whatsapp, uncertain, 'whatsapp');
      setInputVal('teacher-position', data.position, uncertain, 'position');
      if (qualGuess) setInputVal('teacher-qual-category', qualGuess, uncertain, 'qualCategory');
      setInputVal('teacher-degree', data.qualification || qualGuess, uncertain, 'qualification');
      if (deptGuess) setInputVal('teacher-department', deptGuess, uncertain, 'department');
      setInputVal('teacher-city', data.location, uncertain, 'location');
      setInputVal('teacher-salary', data.salary, uncertain, 'salary');
      if (data.experienceYears) setInputVal('teacher-experience', String(data.experienceYears), uncertain, 'experienceYears');
      setInputVal('teacher-bio', data.requirements, uncertain, 'requirements');
    }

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

  function renderStatusBox(statusEl, text, variant, thumbDataUrl) {
    if (!statusEl) return;
    const tone = variant === 'success'
      ? 'text-emerald-950 bg-emerald-50 border-emerald-300'
      : variant === 'warn'
        ? 'text-amber-950 bg-amber-50 border-amber-300'
        : variant === 'error'
          ? 'text-red-900 bg-red-50 border-red-300'
          : 'text-emerald-900 bg-white/80 border-emerald-200';
    statusEl.className = `mt-2.5 rounded-xl border p-2.5 text-xs font-bold flex items-start gap-2.5 ${tone}`;
    statusEl.innerHTML = '';
    if (thumbDataUrl) {
      const img = document.createElement('img');
      img.src = thumbDataUrl;
      img.alt = m('bannerReady');
      img.className = 'w-14 h-16 object-cover rounded-lg border border-amber-400/70 shrink-0 shadow-xs';
      statusEl.appendChild(img);
    }
    const p = document.createElement('div');
    p.className = 'whitespace-pre-line leading-relaxed min-w-0 flex-1';
    p.textContent = text;
    statusEl.appendChild(p);
  }

  async function scanPosterFile(file, mode, statusEl) {
    if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type || '')) {
      renderStatusBox(statusEl, m('errType'), 'error', '');
      return { ok: false, error: 'invalid_type' };
    }

    // Attach uploaded banner directly into the form's image uploader!
    mirrorFileToExistingUploader(file, mode === 'job' ? 'job-logo-file' : 'teacher-photo-file');
    renderStatusBox(statusEl, m('scanningAi'), 'info', '');

    let compressed;
    try {
      compressed = await compressImageToJpeg(file);
    } catch (e) {
      renderStatusBox(statusEl, m('errRead'), 'error', '');
      return { ok: false, error: 'compress_failed' };
    }

    renderStatusBox(statusEl, m('scanningAi'), 'info', compressed.dataUrl);

    // 1. Try secure server-side AI Vision endpoints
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
          if (json && json.ok && json.data && Object.keys(json.data).length > 0) {
            applyExtractedToForm(json.data, mode);
            const uList = Array.isArray(json.data.uncertainFields) && json.data.uncertainFields.length
              ? `\n${m('uncertainPrefix')}${json.data.uncertainFields.join(', ')}`
              : '';
            renderStatusBox(statusEl, m('doneAi') + uList, 'success', compressed.dataUrl);
            return { ok: true, engine: json.engine || 'gemini', data: json.data };
          }
        }
      } catch (e) {}
    }

    // 2. Free lazy-loaded Tesseract.js fallback (always shows review warning!)
    renderStatusBox(statusEl, m('scanningOcr'), 'warn', compressed.dataUrl);
    try {
      const Tess = await loadScriptOnce(TESSERACT_CDN);
      const ocr = await Tess.recognize(compressed.dataUrl, 'eng+ara+urd+hin');
      const parsed = parseOcrTextSmart((ocr && ocr.data && ocr.data.text) || '', mode);
      applyExtractedToForm(parsed, mode);
      renderStatusBox(statusEl, m('doneOcr'), 'warn', compressed.dataUrl);
      return { ok: true, engine: 'tesseract_fallback', data: parsed };
    } catch (err) {
      renderStatusBox(statusEl, m('errRead'), 'error', compressed.dataUrl);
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
        if (f) {
          // If triggered from homepage chooser dialog, make sure the target form modal opens immediately!
          const chooser = document.getElementById('poster-scan-chooser-dialog');
          if (chooser && chooser.open) chooser.close('picked');
          if (mode === 'job' && typeof window.MadarisOpenPostJobForScan === 'function') {
            window.MadarisOpenPostJobForScan();
          } else if (mode === 'teacher' && typeof window.MadarisOpenTeacherForScan === 'function') {
            window.MadarisOpenTeacherForScan();
          }
          scanPosterFile(f, mode, st);
        }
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
