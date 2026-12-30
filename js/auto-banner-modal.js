/* ==========================================================================
 * MadarisJob.com — Instant Auto-Banner Popup & Upload-Banner Chooser
 *
 * Automatically pops up a luxury designer banner modal immediately after a
 * Madrasa/Mosque ad OR Job Seeker profile is published (and whenever "Create
 * Poster" is clicked on any ad detail modal). Also provides a mobile-safe
 * chooser dialog for uploading an existing pre-made banner to auto-fill &
 * publish directly.
 * ========================================================================== */
(function (global) {
  'use strict';

  const TXT = {
    ur: {
      headingJob: '🎉 ماشاء اللہ! آپ کا اشتہار شائع ہو گیا — پریمیم بینر تیار ہے',
      headingProfile: '🎉 ماشاء اللہ! آپ کا پروفائل شائع ہو گیا — پریمیم بینر تیار ہے',
      headingView: '✨ پریمیم بینر اور شیئرنگ اسٹوڈیو',
      sub: 'ڈیزائن یا سائز بدلیں، پھر ڈائریکٹ ڈاؤن لوڈ یا WhatsApp اور Facebook پر شیئر کریں۔ ویب سائٹ کا لنک خودکار شامل ہے۔',
      tplLbl: 'ڈیزائن:',
      fmtLbl: 'سائز:',
      tPhone: 'فون',
      tWa: 'واٹس ایپ',
      tSal: 'مشاہرہ',
      tQr: 'QR کوڈ',
      tUrg: 'فوری ضرورت',
      dl: '⬇️ HD PNG ڈاؤن لوڈ',
      shareImg: '📤 تصویر شیئر کریں',
      wa: 'WhatsApp',
      fb: 'Facebook',
      tg: 'Telegram',
      copy: '🔗 لنک کاپی',
      fullStudio: '🎨 مکمل اسٹوڈیو',
      close: 'بند کریں',
      saved: '✅ HD PNG محفوظ ہو گیا!',
      shared: '✅ پوسٹر شیئر ہو گیا!',
      copied: '✅ لنک کاپی ہو گیا!',
      fallback: 'ڈائریکٹ شیئر دستیاب نہیں — HD PNG ڈاؤن لوڈ ہو گیا۔',
      chooserTitle: '📸 پہلے سے بنا ہوا پوسٹر اپ لوڈ کریں',
      chooserSub: 'اپنا تیار شدہ بینر اپ لوڈ کریں — تمام تفصیلات اور پتہ خودکار بھر جائے گا اور پوسٹر بھی منسلک ہو جائے گا۔ شائع کرنے سے پہلے چیک کر کے 4 ہندسوں کا PIN درج کریں۔',
      chooserJob: '🏫 مدرسہ / مسجد کا اشتہار (عملہ / امام درکار)',
      chooserJobSub: 'خالی ملازمت کا پہلے سے بنا بینر منتخب کریں',
      chooserTeacher: '👨‍🏫 امیدوار / تلاشِ ملازمت کا پوسٹر',
      chooserTeacherSub: 'استاد، امام، قاری یا حافظ کا تیار شدہ بینر منتخب کریں',
      tplNames: {
        'royal-emerald': 'شاہی سبز',
        'pearl-ivory': 'موتی سفید',
        'midnight-sapphire': 'رائل نیوی',
        'desert-bronze': 'صحرائی عود',
        'modern-teal': 'جدید ٹیل',
        'dark-mihrab': 'ڈارک محراب'
      }
    },
    ar: {
      headingJob: '🎉 تم نشر إعلانك بنجاح — الملصق الفاخر جاهز',
      headingProfile: '🎉 تم نشر ملفك بنجاح — الملصق الفاخر جاهز',
      headingView: '✨ استوديو الملصق الفاخر والمشاركة',
      sub: 'اختر القالب والمقاس، ثم نزّل الصورة أو شاركها مباشرة على واتساب وفيسبوك. رابط الموقع مضاف تلقائياً.',
      tplLbl: 'القالب:',
      fmtLbl: 'المقاس:',
      tPhone: 'الهاتف',
      tWa: 'واتساب',
      tSal: 'الراتب',
      tQr: 'QR',
      tUrg: 'عاجل',
      dl: '⬇️ تنزيل HD PNG',
      shareImg: '📤 مشاركة الصورة',
      wa: 'WhatsApp',
      fb: 'Facebook',
      tg: 'Telegram',
      copy: '🔗 نسخ الرابط',
      fullStudio: '🎨 الاستوديو الكامل',
      close: 'إغلاق',
      saved: '✅ تم حفظ HD PNG!',
      shared: '✅ تمت المشاركة!',
      copied: '✅ تم نسخ الرابط!',
      fallback: 'المشاركة المباشرة غير متاحة — تم تنزيل الصورة.',
      chooserTitle: '📸 رفع ملصق جاهز مسبقاً',
      chooserSub: 'ارفع ملصقك الجاهز ليتم إرفاقه وتعبئة التفاصيل والعنوان تلقائياً. راجع الحقول وأدخل رمز PIN المكون من 4 أرقام للنشر.',
      chooserJob: '🏫 إعلان مدرسة / مسجد (مطلوب كوادر)',
      chooserJobSub: 'اختر ملصق وظيفة جاهزاً',
      chooserTeacher: '👨‍🏫 ملصق باحث عن عمل / مرشح',
      chooserTeacherSub: 'اختر ملصق أستاذ أو إمام أو قارئ جاهزاً',
      tplNames: {
        'royal-emerald': 'زمردي',
        'pearl-ivory': 'عاجي',
        'midnight-sapphire': 'ملكي أزرق',
        'desert-bronze': 'برونزي',
        'modern-teal': 'فيروزي',
        'dark-mihrab': 'محراب داكن'
      }
    },
    en: {
      headingJob: '🎉 Ad Published! Your Luxury Banner Is Ready',
      headingProfile: '🎉 Profile Published! Your Luxury Banner Is Ready',
      headingView: '✨ Luxury Banner & Sharing Studio',
      sub: 'Pick a template & size, then download HD PNG or share straight to WhatsApp & Facebook. madarisjob.com link is included automatically.',
      tplLbl: 'Theme:',
      fmtLbl: 'Size:',
      tPhone: 'Phone',
      tWa: 'WhatsApp',
      tSal: 'Salary',
      tQr: 'QR Code',
      tUrg: 'Urgent',
      dl: '⬇️ Download HD PNG',
      shareImg: '📤 Share Image',
      wa: 'WhatsApp',
      fb: 'Facebook',
      tg: 'Telegram',
      copy: '🔗 Copy Link',
      fullStudio: '🎨 Full Studio',
      close: 'Close',
      saved: '✅ HD PNG downloaded!',
      shared: '✅ Banner shared!',
      copied: '✅ Link copied!',
      fallback: 'Direct share unavailable — HD PNG downloaded.',
      chooserTitle: '📸 Upload Existing Banner & Auto-Fill',
      chooserSub: 'Select a pre-made banner — your image is attached and details/address auto-fill into the form. Just verify, enter your 4-digit PIN & publish.',
      chooserJob: '🏫 Madrasa / Mosque Vacancy Banner',
      chooserJobSub: 'Upload a ready-made hiring poster',
      chooserTeacher: '👨‍🏫 Job Seeker / Candidate Banner',
      chooserTeacherSub: 'Upload a ready-made teacher, Imam, Qari or Hafiz poster',
      tplNames: {
        'royal-emerald': 'Emerald',
        'pearl-ivory': 'Ivory',
        'midnight-sapphire': 'Sapphire',
        'desert-bronze': 'Bronze',
        'modern-teal': 'Teal',
        'dark-mihrab': 'Mihrab'
      }
    },
    hi: {
      headingJob: '🎉 विज्ञापन प्रकाशित हो गया! आपका प्रीमियम बैनर तैयार है',
      headingProfile: '🎉 प्रोफ़ाइल प्रकाशित हो गया! आपका प्रीमियम बैनर तैयार है',
      headingView: '✨ प्रीमियम बैनर और शेयरिंग स्टूडियो',
      sub: 'डिज़ाइन व आकार चुनें, फिर HD PNG डाउनलोड करें या सीधे WhatsApp व Facebook पर शेयर करें। madarisjob.com लिंक अपने आप जुड़ा है।',
      tplLbl: 'डिज़ाइन:',
      fmtLbl: 'आकार:',
      tPhone: 'फ़ोन',
      tWa: 'व्हाट्सएप',
      tSal: 'वेतन',
      tQr: 'QR कोड',
      tUrg: 'तत्काल',
      dl: '⬇️ HD PNG डाउनलोड',
      shareImg: '📤 इमेज शेयर करें',
      wa: 'WhatsApp',
      fb: 'Facebook',
      tg: 'Telegram',
      copy: '🔗 लिंक कॉपी',
      fullStudio: '🎨 पूरा स्टूडियो',
      close: 'बंद करें',
      saved: '✅ HD PNG सेव हो गया!',
      shared: '✅ बैनर शेयर हो गया!',
      copied: '✅ लिंक कॉपी हो गया!',
      fallback: 'सीधा शेयर उपलब्ध नहीं — HD PNG डाउनलोड किया गया।',
      chooserTitle: '📸 पहले से बना बैनर अपलोड करें',
      chooserSub: 'अपना तैयार बैनर चुनें — छवि संलग्न हो जाएगी और विवरण/पता अपने आप भर जाएगा। जांचकर 4 अंकों का PIN डालें और प्रकाशित करें।',
      chooserJob: '🏫 मदरसा / मस्जिद विज्ञापन बैनर',
      chooserJobSub: 'नौकरी का तैयार पोस्टर चुनें',
      chooserTeacher: '👨‍🏫 उम्मीदवार / नौकरी की तलाश बैनर',
      chooserTeacherSub: 'उस्ताद, इमाम, क़ारी या हाफ़िज़ का तैयार पोस्टर चुनें',
      tplNames: {
        'royal-emerald': 'हरा शाही',
        'pearl-ivory': 'आइवरी',
        'midnight-sapphire': 'रॉयल नेवी',
        'desert-bronze': 'ब्रॉन्ज़',
        'modern-teal': 'टील',
        'dark-mihrab': 'मेहराब'
      }
    }
  };

  let state = {
    table: 'listings',
    record: null,
    data: null,
    tpl: 'royal-emerald',
    fmt: 'portrait',
    accent: 'gold',
    isNew: false,
    brandLogoImg: null,
    customLogoImg: null
  };

  function getLang() {
    const l = String(document.documentElement.lang || 'ur').toLowerCase();
    return TXT[l] ? l : 'ur';
  }

  function ensureBrandLogo() {
    if (state.brandLogoImg) return;
    try {
      const im = new Image();
      im.onload = () => {
        state.brandLogoImg = im;
        renderCurrent();
      };
      im.src = 'assets/madarisjob-logo.jpg';
    } catch (e) {}
  }

  function ensureDialogs() {
    if (!document.getElementById('auto-banner-dialog')) {
      const dlg = document.createElement('dialog');
      dlg.id = 'auto-banner-dialog';
      dlg.className = 'portal-dialog';
      dlg.setAttribute('closedby', 'any');
      dlg.style.maxWidth = '920px';
      dlg.style.width = 'min(96vw, 920px)';
      dlg.innerHTML = `
        <div class="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white px-4 sm:px-5 py-3.5 border-b border-amber-400/50 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <h2 id="ab-heading" class="font-nastaliq-title text-lg sm:text-xl font-bold text-amber-300 leading-snug"></h2>
            <p id="ab-sub" class="text-xs text-emerald-100/95 mt-0.5"></p>
          </div>
          <button type="button" id="ab-close-x" class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white shrink-0 min-h-[40px] min-w-[40px]" aria-label="Close">✕</button>
        </div>
        <div class="dialog-scroll-body p-3.5 sm:p-5 bg-[#f7f3e8]">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div class="md:col-span-7 text-center">
              <canvas id="ab-canvas" width="1080" height="1350" class="w-full max-w-[420px] max-h-[60dvh] h-auto mx-auto rounded-2xl shadow-xl border border-amber-400/40 bg-emerald-950" style="object-fit:contain;"></canvas>
              <div id="ab-status" role="status" aria-live="polite" class="mt-2 text-xs font-extrabold text-emerald-900 min-h-[1.2rem]"></div>
            </div>
            <div class="md:col-span-5 space-y-3">
              <div class="bg-white rounded-2xl border border-amber-300/60 p-3 space-y-2.5 shadow-xs">
                <div class="text-xs font-extrabold text-emerald-950" id="ab-tpl-lbl"></div>
                <div class="grid grid-cols-3 gap-1.5" id="ab-tpl-row"></div>
                <div class="text-xs font-extrabold text-emerald-950 pt-1" id="ab-fmt-lbl"></div>
                <div class="grid grid-cols-2 gap-1.5" id="ab-fmt-row">
                  <button type="button" data-ab-fmt="portrait" class="px-2 py-1.5 rounded-lg border text-[11px] font-bold">📱 1080×1350</button>
                  <button type="button" data-ab-fmt="square" class="px-2 py-1.5 rounded-lg border text-[11px] font-bold">🟦 1080×1080</button>
                  <button type="button" data-ab-fmt="story" class="px-2 py-1.5 rounded-lg border text-[11px] font-bold">📲 Status</button>
                  <button type="button" data-ab-fmt="landscape" class="px-2 py-1.5 rounded-lg border text-[11px] font-bold">🖥️ 1200×628</button>
                </div>
                <div class="flex flex-wrap gap-x-3 gap-y-1.5 pt-1 text-xs font-bold text-emerald-950">
                  <label class="inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" id="ab-chk-phone" checked class="accent-emerald-700"> <span id="ab-lbl-phone"></span></label>
                  <label class="inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" id="ab-chk-wa" class="accent-emerald-700"> <span id="ab-lbl-wa"></span></label>
                  <label class="inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" id="ab-chk-sal" checked class="accent-emerald-700"> <span id="ab-lbl-sal"></span></label>
                  <label class="inline-flex items-center gap-1 cursor-pointer"><input type="checkbox" id="ab-chk-qr" checked class="accent-emerald-700"> <span id="ab-lbl-qr"></span></label>
                  <label class="inline-flex items-center gap-1 cursor-pointer text-red-700"><input type="checkbox" id="ab-chk-urg" class="accent-red-700"> <span id="ab-lbl-urg"></span></label>
                </div>
              </div>

              <div class="space-y-2">
                <button type="button" id="ab-btn-dl" class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-emerald-950 font-extrabold text-sm shadow-sm min-h-[44px]"></button>
                <button type="button" id="ab-btn-native" class="w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm min-h-[44px]"></button>
                <div class="grid grid-cols-2 gap-1.5">
                  <button type="button" id="ab-btn-wa" class="py-2 px-3 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs min-h-[40px]"></button>
                  <button type="button" id="ab-btn-fb" class="py-2 px-3 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs min-h-[40px]"></button>
                  <button type="button" id="ab-btn-tg" class="py-2 px-3 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs min-h-[40px]"></button>
                  <button type="button" id="ab-btn-copy" class="py-2 px-3 rounded-xl bg-white border border-emerald-700 text-emerald-950 font-bold text-xs min-h-[40px]"></button>
                </div>
                <div class="grid grid-cols-2 gap-1.5 pt-1">
                  <button type="button" id="ab-btn-studio" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-emerald-950 font-bold text-xs min-h-[40px]"></button>
                  <button type="button" id="ab-btn-close" class="py-2 px-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-xs min-h-[40px]"></button>
                </div>
                <div id="ab-url-chip" dir="ltr" class="text-[11px] font-mono text-center text-emerald-900/90 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1 truncate"></div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(dlg);
      wireAutoBannerEvents(dlg);
    }

    if (!document.getElementById('poster-scan-chooser-dialog')) {
      const ch = document.createElement('dialog');
      ch.id = 'poster-scan-chooser-dialog';
      ch.className = 'portal-dialog';
      ch.setAttribute('closedby', 'any');
      ch.style.maxWidth = '540px';
      ch.style.width = 'min(94vw, 540px)';
      ch.innerHTML = `
        <div class="bg-gradient-to-r from-emerald-950 to-teal-900 text-white px-5 py-4 border-b border-amber-400/50 flex items-center justify-between gap-3">
          <h2 id="psc-title" class="font-nastaliq-title text-lg sm:text-xl font-bold text-amber-300"></h2>
          <button type="button" id="psc-close" class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white min-h-[38px] min-w-[38px]" aria-label="Close">✕</button>
        </div>
        <div class="p-5 space-y-3.5 bg-[#fffdf7]">
          <p id="psc-sub" class="text-xs sm:text-sm text-slate-700 leading-relaxed"></p>
          <label for="job-poster-scan-input" class="cursor-pointer block rounded-2xl border-2 border-emerald-700/40 bg-emerald-50/70 hover:bg-emerald-100/70 hover:border-emerald-700 p-4 transition">
            <div id="psc-job-title" class="text-sm sm:text-base font-extrabold text-emerald-950"></div>
            <div id="psc-job-sub" class="text-xs text-emerald-800 mt-0.5"></div>
          </label>
          <label for="teacher-poster-scan-input" class="cursor-pointer block rounded-2xl border-2 border-amber-500/60 bg-amber-50/80 hover:bg-amber-100/80 hover:border-amber-600 p-4 transition">
            <div id="psc-teacher-title" class="text-sm sm:text-base font-extrabold text-amber-950"></div>
            <div id="psc-teacher-sub" class="text-xs text-amber-900 mt-0.5"></div>
          </label>
        </div>
      `;
      document.body.appendChild(ch);
      ch.querySelector('#psc-close').addEventListener('click', () => ch.close('close'));
    }
  }

  function buildTplButtons(dlg, c) {
    const row = dlg.querySelector('#ab-tpl-row');
    const swatches = {
      'royal-emerald': 'linear-gradient(135deg,#011812,#075a43)',
      'pearl-ivory': '#fcf9f1',
      'midnight-sapphire': 'linear-gradient(135deg,#061024,#14335f)',
      'desert-bronze': 'linear-gradient(135deg,#1c130b,#432d18)',
      'modern-teal': 'linear-gradient(135deg,#0d756d,#022c22)',
      'dark-mihrab': 'linear-gradient(180deg,#010e0a,#053a2c)'
    };
    row.innerHTML = Object.keys(swatches).map((k) => {
      const active = state.tpl === k;
      return `<button type="button" data-ab-tpl="${k}" class="rounded-xl p-1.5 border-2 text-[10px] font-bold transition ${active ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-400' : 'border-slate-200 bg-white'}">
        <span class="block h-5 rounded-md mb-1 border border-amber-400/50" style="background:${swatches[k]}"></span>
        <span class="text-emerald-950 truncate block">${c.tplNames[k]}</span>
      </button>`;
    }).join('');
    row.querySelectorAll('[data-ab-tpl]').forEach((b) => {
      b.addEventListener('click', () => {
        state.tpl = b.dataset.abTpl;
        buildTplButtons(dlg, TXT[getLang()]);
        renderCurrent();
      });
    });
  }

  function syncFmtButtons(dlg) {
    dlg.querySelectorAll('[data-ab-fmt]').forEach((b) => {
      const active = b.dataset.abFmt === state.fmt;
      b.className = `px-2 py-1.5 rounded-lg border text-[11px] font-bold transition ${active ? 'border-emerald-700 bg-emerald-50 text-emerald-950' : 'border-slate-200 bg-white text-slate-600'}`;
    });
  }

  function renderCurrent() {
    const Studio = global.MadarisPosterStudio;
    const cv = document.getElementById('ab-canvas');
    if (!Studio || !cv || !state.data) return;
    state.data.showPhone = document.getElementById('ab-chk-phone')?.checked ?? true;
    state.data.showWa = document.getElementById('ab-chk-wa')?.checked ?? false;
    state.data.showSal = document.getElementById('ab-chk-sal')?.checked ?? true;
    state.data.showQr = document.getElementById('ab-chk-qr')?.checked ?? true;
    state.data.urgent = document.getElementById('ab-chk-urg')?.checked ?? false;
    Studio.renderPoster(cv, state.data, {
      lang: getLang(),
      template: state.tpl,
      format: state.fmt,
      accent: state.accent,
      brandLogoImg: state.brandLogoImg,
      customLogoImg: state.customLogoImg
    });
  }

  function wireAutoBannerEvents(dlg) {
    const close = () => { if (dlg.open) dlg.close('close'); };
    dlg.querySelector('#ab-close-x').addEventListener('click', close);
    dlg.querySelector('#ab-btn-close').addEventListener('click', close);
    dlg.querySelectorAll('[data-ab-fmt]').forEach((b) => {
      b.addEventListener('click', () => {
        state.fmt = b.dataset.abFmt;
        syncFmtButtons(dlg);
        renderCurrent();
      });
    });
    ['ab-chk-phone', 'ab-chk-wa', 'ab-chk-sal', 'ab-chk-qr', 'ab-chk-urg'].forEach((id) => {
      dlg.querySelector(`#${id}`).addEventListener('change', renderCurrent);
    });

    const st = () => dlg.querySelector('#ab-status');
    dlg.querySelector('#ab-btn-dl').addEventListener('click', async () => {
      const Studio = global.MadarisPosterStudio;
      const cv = dlg.querySelector('#ab-canvas');
      const blob = await Studio.canvasToBlob(cv);
      if (Studio.triggerDownload(blob, `madarisjob-banner-${state.fmt}.png`)) {
        st().textContent = TXT[getLang()].saved;
      }
    });
    dlg.querySelector('#ab-btn-native').addEventListener('click', async () => {
      const Studio = global.MadarisPosterStudio;
      const c = TXT[getLang()];
      const blob = await Studio.canvasToBlob(dlg.querySelector('#ab-canvas'));
      if (!blob) return;
      const f = new File([blob], `madarisjob-banner-${state.fmt}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: state.data?.title || 'MadarisJob.com', text: Studio.buildShareText(state.data) });
          st().textContent = c.shared;
        } catch (e) {
          if (e.name !== 'AbortError') { Studio.triggerDownload(blob, `madarisjob-banner-${state.fmt}.png`); st().textContent = c.fallback; }
        }
      } else {
        Studio.triggerDownload(blob, `madarisjob-banner-${state.fmt}.png`);
        st().textContent = c.fallback;
      }
    });
    dlg.querySelector('#ab-btn-wa').addEventListener('click', () => {
      window.open(`https://wa.me/?text=${encodeURIComponent(global.MadarisPosterStudio.buildShareText(state.data))}`, '_blank', 'noopener,noreferrer');
    });
    dlg.querySelector('#ab-btn-fb').addEventListener('click', () => {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(state.data?.url || 'https://madarisjob.com/')}`, '_blank', 'noopener,noreferrer');
    });
    dlg.querySelector('#ab-btn-tg').addEventListener('click', () => {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(state.data?.url || 'https://madarisjob.com/')}&text=${encodeURIComponent(state.data?.title || 'MadarisJob.com')}`, '_blank', 'noopener,noreferrer');
    });
    dlg.querySelector('#ab-btn-copy').addEventListener('click', async () => {
      try { await navigator.clipboard?.writeText(state.data?.url || 'https://madarisjob.com/'); } catch (e) {}
      st().textContent = TXT[getLang()].copied;
    });
    dlg.querySelector('#ab-btn-studio').addEventListener('click', () => {
      try {
        sessionStorage.setItem('madarisjob_poster_draft_v1', JSON.stringify(state.data || {}));
      } catch (e) {}
      window.location.href = `poster-maker.html?lang=${encodeURIComponent(getLang())}`;
    });
  }

  function openAutoBanner(table, record, isNew = false) {
    const Studio = global.MadarisPosterStudio;
    if (!Studio || !record) return;
    ensureDialogs();
    ensureBrandLogo();

    const lang = getLang();
    const c = TXT[lang];
    state.table = table;
    state.record = record;
    state.isNew = Boolean(isNew);
    state.data = Studio.recordToPosterData(table, record, lang);
    state.tpl = table === 'profiles' ? 'midnight-sapphire' : (state.data.isMosque ? 'dark-mihrab' : 'royal-emerald');
    state.fmt = 'portrait';
    state.customLogoImg = null;

    if (state.data.imageUrl && /^(https?:|data:image\/)/i.test(state.data.imageUrl)) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { state.customLogoImg = im; renderCurrent(); };
      im.src = state.data.imageUrl;
    }

    const dlg = document.getElementById('auto-banner-dialog');
    dlg.querySelector('#ab-heading').textContent = isNew
      ? (table === 'profiles' ? c.headingProfile : c.headingJob)
      : c.headingView;
    dlg.querySelector('#ab-sub').textContent = c.sub;
    dlg.querySelector('#ab-tpl-lbl').textContent = c.tplLbl;
    dlg.querySelector('#ab-fmt-lbl').textContent = c.fmtLbl;
    dlg.querySelector('#ab-lbl-phone').textContent = c.tPhone;
    dlg.querySelector('#ab-lbl-wa').textContent = c.tWa;
    dlg.querySelector('#ab-lbl-sal').textContent = c.tSal;
    dlg.querySelector('#ab-lbl-qr').textContent = c.tQr;
    dlg.querySelector('#ab-lbl-urg').textContent = c.tUrg;
    dlg.querySelector('#ab-btn-dl').textContent = c.dl;
    dlg.querySelector('#ab-btn-native').textContent = c.shareImg;
    dlg.querySelector('#ab-btn-wa').textContent = `💬 ${c.wa}`;
    dlg.querySelector('#ab-btn-fb').textContent = `📘 ${c.fb}`;
    dlg.querySelector('#ab-btn-tg').textContent = `✈️ ${c.tg}`;
    dlg.querySelector('#ab-btn-copy').textContent = c.copy;
    dlg.querySelector('#ab-btn-studio').textContent = c.fullStudio;
    dlg.querySelector('#ab-btn-close').textContent = c.close;
    dlg.querySelector('#ab-url-chip').textContent = state.data.url || 'https://madarisjob.com/';
    dlg.querySelector('#ab-status').textContent = '';

    dlg.querySelector('#ab-chk-phone').checked = Boolean(state.data.phone);
    dlg.querySelector('#ab-chk-wa').checked = false;
    dlg.querySelector('#ab-chk-sal').checked = true;
    dlg.querySelector('#ab-chk-qr').checked = true;
    dlg.querySelector('#ab-chk-urg').checked = false;

    buildTplButtons(dlg, c);
    syncFmtButtons(dlg);

    if (!dlg.open) dlg.showModal();
    Studio.ensureFontsLoaded(lang).then(renderCurrent);
    renderCurrent();
  }

  function openPosterScanChooser() {
    ensureDialogs();
    const c = TXT[getLang()];
    const ch = document.getElementById('poster-scan-chooser-dialog');
    ch.querySelector('#psc-title').textContent = c.chooserTitle;
    ch.querySelector('#psc-sub').textContent = c.chooserSub;
    ch.querySelector('#psc-job-title').textContent = c.chooserJob;
    ch.querySelector('#psc-job-sub').textContent = c.chooserJobSub;
    ch.querySelector('#psc-teacher-title').textContent = c.chooserTeacher;
    ch.querySelector('#psc-teacher-sub').textContent = c.chooserTeacherSub;
    if (!ch.open) ch.showModal();
  }

  global.MadarisAutoBanner = {
    open: openAutoBanner,
    openScanChooser: openPosterScanChooser
  };
})(window);
