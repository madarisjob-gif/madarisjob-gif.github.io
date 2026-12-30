/* ==========================================================================
 * MadarisJob.com — Luxury Agency-Grade Islamic Banner Renderer
 * Shared engine for poster-maker.html and index.html's Instant Auto-Banner.
 *
 * Features:
 *   - 6 Designer Islamic Templates (layered lighting, mihrab dome silhouettes,
 *     8-point Girih star tessellation, procedural silk grain, metallic 5-stop
 *     gold foil gradients, beveled arabesque corner medallions)
 *   - 4 Social Formats: Portrait (1080x1350), Square (1080x1080),
 *     Story/Status (1080x1920), Landscape (1200x628)
 *   - Pure vector Canvas icons (zero inconsistent OS emojis!)
 *   - Strict Urdu/Arabic/EN/HI typography honoring Jameel Noori Nastaleeq
 *     Kasheeda / Regular and Amiri / Scheherazade New
 *   - Auto-measured balanced card layout with Nastaliq ascender/descender safety
 *   - ALWAYS displays madarisjob.com link cleanly + optional crisp QR code
 *   - Complete export & sharing helpers (HD PNG, Web Share API, WA/FB/TG/Copy)
 * ========================================================================== */
(function (global) {
  'use strict';

  const FORMATS = {
    portrait: { w: 1080, h: 1350, label: '1080×1350' },
    square: { w: 1080, h: 1080, label: '1080×1080' },
    story: { w: 1080, h: 1920, label: '1080×1920' },
    landscape: { w: 1200, h: 628, label: '1200×628' }
  };

  const TEMPLATES = {
    'royal-emerald': {
      mode: 'dark',
      bgStops: ['#011812', '#04392b', '#075a43', '#022018'],
      glow: 'rgba(243,210,107,0.19)',
      patternCol: 'rgba(243,210,107,0.065)',
      domeCol: 'rgba(243,210,107,0.07)',
      cardBg: 'rgba(255,253,247,0.985)',
      cardBorder: 'rgba(201,162,39,0.55)',
      rowBg: '#f2f9f6',
      rowBorder: 'rgba(6,95,70,0.14)',
      titleCol: '#022c22',
      keyCol: '#065f46',
      valCol: '#1e293b',
      bodyCol: '#334155',
      subCol: '#d7f3e8',
      footerTextCol: '#f5dfa0',
      footerSubCol: '#cbe8dc',
      headerDark: true
    },
    'pearl-ivory': {
      mode: 'light',
      bgStops: ['#fcf9f1', '#f6efe0', '#fdfbf6'],
      headerStops: ['#02241b', '#064e3b', '#033226'],
      glow: 'rgba(201,162,39,0.16)',
      patternCol: 'rgba(6,95,70,0.048)',
      domeCol: 'rgba(243,210,107,0.10)',
      cardBg: '#ffffff',
      cardBorder: 'rgba(201,162,39,0.6)',
      rowBg: '#f7f3e7',
      rowBorder: 'rgba(201,162,39,0.28)',
      titleCol: '#022c22',
      keyCol: '#7a5c12',
      valCol: '#1e293b',
      bodyCol: '#334155',
      subCol: '#e2f6ee',
      footerTextCol: '#022c22',
      footerSubCol: '#475569',
      headerDark: true
    },
    'midnight-sapphire': {
      mode: 'dark',
      bgStops: ['#061024', '#0e2447', '#14335f', '#071329'],
      glow: 'rgba(243,210,107,0.16)',
      patternCol: 'rgba(243,210,107,0.055)',
      domeCol: 'rgba(147,197,253,0.065)',
      cardBg: 'rgba(255,253,249,0.985)',
      cardBorder: 'rgba(217,180,74,0.55)',
      rowBg: '#f0f5fc',
      rowBorder: 'rgba(30,58,95,0.14)',
      titleCol: '#0b1e3d',
      keyCol: '#1e3a5f',
      valCol: '#1e293b',
      bodyCol: '#334155',
      subCol: '#dbeafe',
      footerTextCol: '#f5dfa0',
      footerSubCol: '#cbd5e1',
      headerDark: true
    },
    'desert-bronze': {
      mode: 'dark',
      bgStops: ['#1c130b', '#332213', '#432d18', '#1f150c'],
      glow: 'rgba(243,205,122,0.20)',
      patternCol: 'rgba(235,193,108,0.06)',
      domeCol: 'rgba(243,205,122,0.07)',
      cardBg: 'rgba(255,252,245,0.985)',
      cardBorder: 'rgba(196,144,62,0.62)',
      rowBg: '#faf4e8',
      rowBorder: 'rgba(146,101,34,0.18)',
      titleCol: '#2a1a0d',
      keyCol: '#8a581c',
      valCol: '#292524',
      bodyCol: '#44403c',
      subCol: '#f5e6c8',
      footerTextCol: '#f5d287',
      footerSubCol: '#e5d1b3',
      headerDark: true
    },
    'modern-teal': {
      mode: 'light',
      bgStops: ['#edf5f3', '#f7faf9', '#e5f0ed'],
      headerStops: ['#0d756d', '#065f46', '#022c22'],
      wave: true,
      glow: 'rgba(94,234,212,0.16)',
      patternCol: 'rgba(255,255,255,0.07)',
      domeCol: 'rgba(255,255,255,0.08)',
      cardBg: '#ffffff',
      cardBorder: 'rgba(13,148,136,0.28)',
      rowBg: '#eef8f6',
      rowBorder: 'rgba(13,148,136,0.16)',
      titleCol: '#063d35',
      keyCol: '#0f766e',
      valCol: '#1e293b',
      bodyCol: '#334155',
      subCol: '#d5faf4',
      footerTextCol: '#064e3b',
      footerSubCol: '#334155',
      headerDark: true
    },
    'dark-mihrab': {
      mode: 'dark',
      bgStops: ['#010e0a', '#03291f', '#053a2c', '#01120d'],
      mihrabArch: true,
      glow: 'rgba(243,210,107,0.22)',
      patternCol: 'rgba(243,210,107,0.055)',
      domeCol: 'rgba(243,210,107,0.075)',
      cardBg: 'rgba(255,253,247,0.975)',
      cardBorder: 'rgba(243,210,107,0.72)',
      rowBg: '#f1f8f5',
      rowBorder: 'rgba(6,95,70,0.16)',
      titleCol: '#022c22',
      keyCol: '#065f46',
      valCol: '#1e293b',
      bodyCol: '#334155',
      subCol: '#dcfce7',
      footerTextCol: '#f5dfa0',
      footerSubCol: '#d1fae5',
      headerDark: true
    }
  };

  const ACCENTS = {
    gold: {
      foil: ['#85610e', '#c9a227', '#fceda6', '#d4af37', '#7b580b'],
      solid: '#c9a227',
      hi: '#f5d97a',
      deep: '#78550a',
      bar: '#065f46',
      pillBg: '#f5d97a',
      pillText: '#02241b',
      seekBg: '#bae6fd',
      seekText: '#0c2d48'
    },
    teal: {
      foil: ['#0b6b63', '#14b8a6', '#99f6e4', '#0d9488', '#065f46'],
      solid: '#0d9488',
      hi: '#6ee7d8',
      deep: '#065f46',
      bar: '#0f766e',
      pillBg: '#99f6e4',
      pillText: '#022c22',
      seekBg: '#fde68a',
      seekText: '#451a03'
    },
    bronze: {
      foil: ['#6b3e13', '#b87633', '#f5cfa0', '#a66528', '#5e350f'],
      solid: '#b87633',
      hi: '#f2c894',
      deep: '#6b3e13',
      bar: '#8a5219',
      pillBg: '#f2c894',
      pillText: '#261405',
      seekBg: '#dbeafe',
      seekText: '#172554'
    },
    sapphire: {
      foil: ['#6b7280', '#cbd5e1', '#ffffff', '#94a3b8', '#475569'],
      solid: '#3b82f6',
      hi: '#dbeafe',
      deep: '#1e3a8a',
      bar: '#1d4ed8',
      pillBg: '#fde68a',
      pillText: '#0f172a',
      seekBg: '#bfdbfe',
      seekText: '#0f172a'
    }
  };

  // Backwards-compatible aliases
  const TEMPLATE_ALIASES = {
    'emerald-gold': 'royal-emerald',
    'ivory-gold': 'pearl-ivory',
    'luxury-dark': 'dark-mihrab'
  };

  const COPY = {
    ur: {
      brand: 'مدارس جاب',
      bSub: 'مساجد و مدارس کی خدمات کا معتبر عالمی پلیٹ فارم',
      pHire: 'ملازمت کا اعلان • عملہ درکار ہے',
      pMosque: 'مسجد و امامت کا اعلان • خدمت درکار ہے',
      pSeek: 'تلاشِ ملازمت • امیدوار دستیاب ہے',
      pIntro: 'تعارفِ ادارہ',
      urg: 'فوری ضرورت',
      kOrg: 'ادارہ',
      kName: 'امیدوار',
      kLoc: 'مقام',
      kQual: 'قابلیت',
      kExp: 'تجربہ',
      kSal: 'مشاہرہ / ہدیہ',
      kBen: 'سہولیات / مہارت',
      contact: 'براہِ راست رابطہ کریں',
      scanQr: 'تفصیل کے لیے اسکین کریں',
      visitAt: 'مکمل اشتہار اور مزید مواقع دیکھیں:',
      verified: 'معتبر پلیٹ فارم'
    },
    ar: {
      brand: 'مدارس جاب',
      bSub: 'المنصة العالمية الموثوقة لوظائف المدارس والمساجد',
      pHire: 'إعلان وظيفة • مطلوب كوادر',
      pMosque: 'إعلان مسجد وإمامة • مطلوب إمام/مؤذن',
      pSeek: 'باحث عن عمل • مرشح متاح',
      pIntro: 'نبذة عن المؤسسة',
      urg: 'عاجل',
      kOrg: 'المؤسسة',
      kName: 'المرشح',
      kLoc: 'الموقع',
      kQual: 'المؤهل',
      kExp: 'الخبرة',
      kSal: 'الراتب',
      kBen: 'المزايا',
      contact: 'للتواصل المباشر',
      scanQr: 'امسح للتفاصيل',
      visitAt: 'تصفح الإعلان الكامل عبر:',
      verified: 'منصة موثوقة'
    },
    en: {
      brand: 'MadarisJob',
      bSub: 'Trusted Global Madrasa & Mosque Jobs Portal',
      pHire: 'JOB VACANCY • STAFF REQUIRED',
      pMosque: 'MOSQUE & IMAMAT VACANCY',
      pSeek: 'JOB SEEKER • AVAILABLE',
      pIntro: 'INSTITUTION PROFILE',
      urg: 'URGENT',
      kOrg: 'Institution',
      kName: 'Candidate',
      kLoc: 'Location',
      kQual: 'Qualification',
      kExp: 'Experience',
      kSal: 'Salary / Stipend',
      kBen: 'Benefits / Skills',
      contact: 'Direct Contact',
      scanQr: 'Scan for details',
      visitAt: 'View full ad & apply at:',
      verified: 'Trusted Portal'
    },
    hi: {
      brand: 'MadarisJob',
      bSub: 'मदरसा व मस्जिद नौकरियों का विश्वसनीय पोर्टल',
      pHire: 'नौकरी विज्ञापन • स्टाफ़ आवश्यक',
      pMosque: 'मस्जिद व इमामत विज्ञापन',
      pSeek: 'उम्मीदवार उपलब्ध • नौकरी की तलाश',
      pIntro: 'संस्थान परिचय',
      urg: 'तत्काल',
      kOrg: 'संस्थान',
      kName: 'उम्मीदवार',
      kLoc: 'स्थान',
      kQual: 'योग्यता',
      kExp: 'अनुभव',
      kSal: 'वेतन / हदिया',
      kBen: 'सुविधाएँ / कौशल',
      contact: 'सीधा संपर्क करें',
      scanQr: 'विवरण के लिए स्कैन करें',
      visitAt: 'पूरा विज्ञापन देखें:',
      verified: 'विश्वसनीय पोर्टल'
    }
  };

  let grainCanvas = null;
  function getGrainCanvas() {
    if (grainCanvas) return grainCanvas;
    try {
      const g = document.createElement('canvas');
      g.width = 160;
      g.height = 160;
      const gx = g.getContext('2d');
      const img = gx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 14;
      }
      gx.putImageData(img, 0, 0);
      grainCanvas = g;
    } catch (e) {}
    return grainCanvas;
  }

  function fontsFor(lang) {
    if (lang === 'ar') {
      return {
        t: "'Amiri', serif",
        b: "'Scheherazade New', serif",
        lt: "'Inter', system-ui, -apple-system, sans-serif",
        titleWeight: '700',
        bodyScale: 1.06,
        lineMult: 1.55
      };
    }
    if (lang === 'en') {
      return {
        t: "'Inter', system-ui, -apple-system, sans-serif",
        b: "'Inter', system-ui, -apple-system, sans-serif",
        lt: "'Inter', system-ui, -apple-system, sans-serif",
        titleWeight: '800',
        bodyScale: 0.96,
        lineMult: 1.38
      };
    }
    if (lang === 'hi') {
      return {
        t: "'Noto Sans Devanagari', 'Inter', sans-serif",
        b: "'Noto Sans Devanagari', 'Inter', sans-serif",
        lt: "'Inter', system-ui, -apple-system, sans-serif",
        titleWeight: '700',
        bodyScale: 0.98,
        lineMult: 1.48
      };
    }
    return {
      t: "'Jameel Noori Nastaleeq Kasheeda', 'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Amiri', serif",
      b: "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Amiri', serif",
      lt: "'Inter', system-ui, -apple-system, sans-serif",
      titleWeight: '700',
      bodyScale: 1.08,
      lineMult: 1.72
    };
  }

  async function ensureFontsLoaded(lang) {
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    const loads = [];
    try {
      if (lang === 'ur') {
        loads.push(document.fonts.load("700 44px 'Jameel Noori Nastaleeq Kasheeda'"));
        loads.push(document.fonts.load("400 24px 'Jameel Noori Nastaleeq'"));
      } else if (lang === 'ar') {
        loads.push(document.fonts.load("700 44px 'Amiri'"));
        loads.push(document.fonts.load("400 26px 'Scheherazade New'"));
      } else if (lang === 'hi') {
        loads.push(document.fonts.load("700 40px 'Noto Sans Devanagari'"));
      } else {
        loads.push(document.fonts.load("800 40px 'Inter'"));
      }
      loads.push(document.fonts.load("700 24px 'Inter'"));
      await Promise.race([
        Promise.allSettled(loads),
        new Promise((r) => setTimeout(r, 2200))
      ]);
    } catch (e) {}
  }

  function rr(c, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function foilGrad(c, x0, y0, x1, y1, ac) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, ac.foil[0]);
    g.addColorStop(0.24, ac.foil[1]);
    g.addColorStop(0.5, ac.foil[2]);
    g.addColorStop(0.76, ac.foil[3]);
    g.addColorStop(1, ac.foil[4]);
    return g;
  }

  function tx(c, s, x, y, font, col, align = 'center', dir = 'rtl') {
    c.save();
    c.font = font;
    c.fillStyle = col;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.direction = dir;
    c.fillText(String(s == null ? '' : s), x, y);
    c.restore();
  }

  function wrapLines(c, s, maxW, maxLines) {
    const out = [];
    const paras = String(s || '').split(/\r?\n/);
    for (const para of paras) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      let cur = '';
      for (const w of words) {
        const next = cur ? cur + ' ' + w : w;
        if (c.measureText(next).width > maxW && cur) {
          out.push(cur);
          cur = w;
        } else {
          cur = next;
        }
      }
      if (cur) out.push(cur);
    }
    if (out.length > maxLines) {
      out.length = maxLines;
      out[maxLines - 1] = out[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    }
    return out;
  }

  function fitSingleLine(c, text, maxW, maxSize, minSize, weight, family) {
    let sz = maxSize;
    while (sz > minSize) {
      c.font = `${weight} ${sz}px ${family}`;
      if (c.measureText(text).width <= maxW) break;
      sz -= 1;
    }
    return sz;
  }

  function drawGirihPattern(c, W, H, col) {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = 1.4;
    const step = 132;
    for (let x = -step; x < W + step; x += step) {
      for (let y = -step; y < H + step; y += step) {
        const cx = x + (Math.round(y / step) % 2 === 0 ? 0 : step / 2);
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          const r = i % 2 === 0 ? 48 : 26;
          const px = cx + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
        c.stroke();

        c.beginPath();
        c.arc(cx, y, 11, 0, Math.PI * 2);
        c.stroke();
      }
    }
    c.restore();
  }

  function drawMosqueSilhouette(c, W, H, col, topY, scale = 1) {
    c.save();
    c.fillStyle = col;
    const cx = W / 2;
    const base = topY + 190 * scale;
    // Central grand dome
    c.beginPath();
    c.moveTo(cx - 125 * scale, base);
    c.quadraticCurveTo(cx - 135 * scale, base - 105 * scale, cx, base - 165 * scale);
    c.quadraticCurveTo(cx + 135 * scale, base - 105 * scale, cx + 125 * scale, base);
    c.closePath();
    c.fill();
    // Finial crescent
    c.fillRect(cx - 2 * scale, base - 196 * scale, 4 * scale, 34 * scale);
    c.beginPath();
    c.arc(cx, base - 202 * scale, 10 * scale, 0.25 * Math.PI, 1.95 * Math.PI);
    c.fill();
    // Side domes
    [-195, 195].forEach((dx) => {
      c.beginPath();
      c.moveTo(cx + (dx - 64) * scale, base);
      c.quadraticCurveTo(cx + (dx - 70) * scale, base - 58 * scale, cx + dx * scale, base - 92 * scale);
      c.quadraticCurveTo(cx + (dx + 70) * scale, base - 58 * scale, cx + (dx + 64) * scale, base);
      c.closePath();
      c.fill();
    });
    // Twin slender minarets
    [-315, 315].forEach((dx) => {
      const mx = cx + dx * scale;
      c.fillRect(mx - 14 * scale, base - 210 * scale, 28 * scale, 210 * scale);
      c.fillRect(mx - 20 * scale, base - 178 * scale, 40 * scale, 10 * scale);
      c.beginPath();
      c.moveTo(mx - 14 * scale, base - 210 * scale);
      c.quadraticCurveTo(mx, base - 262 * scale, mx + 14 * scale, base - 210 * scale);
      c.closePath();
      c.fill();
    });
    // Soft fade line at base
    c.restore();
  }

  function drawCornerMedallion(c, x, y, sx, sy, grad) {
    c.save();
    c.translate(x, y);
    c.scale(sx, sy);
    c.strokeStyle = grad;
    c.fillStyle = grad;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 56);
    c.lineTo(0, 14);
    c.quadraticCurveTo(0, 0, 14, 0);
    c.lineTo(56, 0);
    c.stroke();

    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(10, 42);
    c.lineTo(10, 10);
    c.lineTo(42, 10);
    c.stroke();

    // Diamond knot
    c.beginPath();
    c.moveTo(18, 8);
    c.lineTo(28, 18);
    c.lineTo(18, 28);
    c.lineTo(8, 18);
    c.closePath();
    c.fill();

    // Accent dots
    c.beginPath();
    c.arc(64, 0, 3.4, 0, Math.PI * 2);
    c.arc(0, 64, 3.4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawOrnamentalRule(c, cx, cy, halfW, grad) {
    c.save();
    c.strokeStyle = grad;
    c.fillStyle = grad;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(cx - halfW, cy);
    c.lineTo(cx - 26, cy);
    c.stroke();
    c.beginPath();
    c.moveTo(cx + 26, cy);
    c.lineTo(cx + halfW, cy);
    c.stroke();
    // Center 4-point diamond star
    c.beginPath();
    c.moveTo(cx, cy - 11);
    c.lineTo(cx + 7, cy - 3);
    c.lineTo(cx + 16, cy);
    c.lineTo(cx + 7, cy + 3);
    c.lineTo(cx, cy + 11);
    c.lineTo(cx - 7, cy + 3);
    c.lineTo(cx - 16, cy);
    c.lineTo(cx - 7, cy - 3);
    c.closePath();
    c.fill();
    // Flanking small diamonds
    [-22, 22].forEach((dx) => {
      c.beginPath();
      c.arc(cx + dx, cy, 3.2, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  }

  function drawVectorIcon(c, type, cx, cy, sz, col) {
    c.save();
    c.translate(cx, cy);
    const s = sz / 24;
    c.scale(s, s);
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = 2.1;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    if (type === 'org') {
      // Mosque dome / institution icon
      c.beginPath();
      c.moveTo(-9, 9);
      c.lineTo(-9, -1);
      c.quadraticCurveTo(-9, -6, 0, -10);
      c.quadraticCurveTo(9, -6, 9, -1);
      c.lineTo(9, 9);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(-3, 9);
      c.lineTo(-3, 3);
      c.quadraticCurveTo(0, 0, 3, 3);
      c.lineTo(3, 9);
      c.stroke();
    } else if (type === 'loc') {
      c.beginPath();
      c.moveTo(0, 10);
      c.bezierCurveTo(-8, 3, -9, -8, 0, -9);
      c.bezierCurveTo(9, -8, 8, 3, 0, 10);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(0, -2, 3, 0, Math.PI * 2);
      c.stroke();
    } else if (type === 'qual') {
      // Open book / certificate
      c.beginPath();
      c.moveTo(-10, -6);
      c.quadraticCurveTo(-4, -8, 0, -5);
      c.quadraticCurveTo(4, -8, 10, -6);
      c.lineTo(10, 7);
      c.quadraticCurveTo(4, 5, 0, 8);
      c.quadraticCurveTo(-4, 5, -10, 7);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(0, 8);
      c.stroke();
    } else if (type === 'sal') {
      // Star coin / stipend badge
      c.beginPath();
      c.arc(0, 0, 9.2, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(-3.5, -3);
      c.lineTo(3.5, -3);
      c.moveTo(-3.5, 0);
      c.lineTo(3.5, 0);
      c.moveTo(-2, 0);
      c.quadraticCurveTo(2.5, 1, 2.5, 4.5);
      c.stroke();
    } else if (type === 'ben') {
      // Shield check
      c.beginPath();
      c.moveTo(0, -10);
      c.lineTo(8.5, -6);
      c.lineTo(8.5, 1);
      c.quadraticCurveTo(8.5, 7, 0, 10);
      c.quadraticCurveTo(-8.5, 7, -8.5, 1);
      c.lineTo(-8.5, -6);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(-3.5, 0);
      c.lineTo(-1, 3);
      c.lineTo(4, -3);
      c.stroke();
    } else if (type === 'exp') {
      // Award ribbon / clock
      c.beginPath();
      c.arc(0, 0, 9, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(0, 0.5);
      c.lineTo(4, 3);
      c.stroke();
    } else if (type === 'phone') {
      c.beginPath();
      c.moveTo(-7, -9);
      c.lineTo(-3, -9);
      c.lineTo(-1, -4);
      c.lineTo(-3.5, -2);
      c.quadraticCurveTo(0, 3, 4.5, 5);
      c.lineTo(6.5, 2.5);
      c.lineTo(10, 4.5);
      c.lineTo(9, 8.5);
      c.quadraticCurveTo(2, 10, -4.5, 3.5);
      c.quadraticCurveTo(-10, -2.5, -7, -9);
      c.closePath();
      c.fill();
    } else if (type === 'wa') {
      c.beginPath();
      c.arc(0, -0.5, 9.2, 0.65 * Math.PI, 0.35 * Math.PI);
      c.lineTo(-3, 9.5);
      c.lineTo(-9, 9.8);
      c.lineTo(-7.2, 4.6);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(-3.2, -4);
      c.quadraticCurveTo(-1, 1.5, 4, 3.6);
      c.stroke();
    } else if (type === 'globe') {
      c.beginPath();
      c.arc(0, 0, 9, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, 4.2, 9, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(9, 0);
      c.stroke();
    }
    c.restore();
  }

  function drawLogoBadge(c, img, cx, cy, r, ac) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.35)';
    c.shadowBlur = 18;
    c.shadowOffsetY = 6;
    const ring = foilGrad(c, cx - r, cy - r, cx + r, cy + r, ac);
    c.beginPath();
    c.arc(cx, cy, r + 5, 0, Math.PI * 2);
    c.fillStyle = ring;
    c.fill();
    c.restore();

    c.save();
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = '#02241b';
    c.fill();
    if (img && img.naturalWidth > 0) {
      c.beginPath();
      c.arc(cx, cy, r - 2, 0, Math.PI * 2);
      c.clip();
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const side = Math.min(iw, ih);
      const sx = (iw - side) / 2;
      const sy = (ih - side) / 2;
      c.drawImage(img, sx, sy, side, side, cx - r + 2, cy - r + 2, (r - 2) * 2, (r - 2) * 2);
    } else {
      tx(c, 'MJ', cx, cy + 1, `800 ${Math.round(r * 0.72)}px 'Inter', sans-serif`, ac.hi, 'center', 'ltr');
    }
    c.restore();
  }

  function drawQrCard(c, url, x, y, sz, label, f, dir, ac) {
    const pad = Math.round(sz * 0.08);
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.22)';
    c.shadowBlur = 14;
    c.shadowOffsetY = 4;
    c.fillStyle = '#ffffff';
    rr(c, x - pad, y - pad, sz + pad * 2, sz + pad * 2 + (label ? 18 : 0), 14);
    c.fill();
    c.restore();

    c.save();
    c.strokeStyle = foilGrad(c, x - pad, y - pad, x + sz + pad, y + sz + pad, ac);
    c.lineWidth = 2.5;
    rr(c, x - pad, y - pad, sz + pad * 2, sz + pad * 2 + (label ? 18 : 0), 14);
    c.stroke();
    c.restore();

    let drawn = false;
    if (typeof global.qrcode === 'function') {
      try {
        const qr = global.qrcode(0, 'M');
        qr.addData(url || 'https://madarisjob.com/');
        qr.make();
        const n = qr.getModuleCount();
        const m = sz / n;
        c.fillStyle = '#02241b';
        for (let r = 0; r < n; r++) {
          for (let col = 0; col < n; col++) {
            if (qr.isDark(r, col)) {
              c.fillRect(x + col * m, y + r * m, Math.ceil(m + 0.15), Math.ceil(m + 0.15));
            }
          }
        }
        drawn = true;
      } catch (e) {}
    }
    if (!drawn) {
      c.strokeStyle = '#02241b';
      c.lineWidth = 2.5;
      c.strokeRect(x + 6, y + 6, sz - 12, sz - 12);
      tx(c, 'QR', x + sz / 2, y + sz / 2, `700 18px 'Inter', sans-serif`, '#02241b', 'center', 'ltr');
    }
    if (label) {
      tx(c, label, x + sz / 2, y + sz + 11, `700 11px ${f.b}`, '#065f46', 'center', dir);
    }
  }

  function safeHttpUrl(raw) {
    const s = String(raw || '').trim();
    return /^https?:\/\//i.test(s) ? s : 'https://madarisjob.com/';
  }

  function drawBackground(c, W, H, t, ac, isL) {
    const g = c.createLinearGradient(0, 0, W, H);
    t.bgStops.forEach((col, i) => g.addColorStop(i / Math.max(1, t.bgStops.length - 1), col));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // Optional light-mode dark header band or curved wave
    if (t.wave) {
      const hg = c.createLinearGradient(0, 0, W, isL ? 210 : 380);
      t.headerStops.forEach((col, i) => hg.addColorStop(i / Math.max(1, t.headerStops.length - 1), col));
      c.fillStyle = hg;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(W, 0);
      c.lineTo(W, isL ? 170 : 310);
      c.quadraticCurveTo(W * 0.5, isL ? 235 : 410, 0, isL ? 155 : 275);
      c.closePath();
      c.fill();
      c.fillStyle = foilGrad(c, 0, 0, W, 0, ac);
      c.fillRect(0, 0, W, 9);
    } else if (t.headerStops) {
      const hg = c.createLinearGradient(0, 0, W, isL ? 150 : 250);
      t.headerStops.forEach((col, i) => hg.addColorStop(i / Math.max(1, t.headerStops.length - 1), col));
      c.fillStyle = hg;
      c.fillRect(0, 0, W, isL ? 142 : 246);
      c.fillStyle = foilGrad(c, 0, 0, W, 0, ac);
      c.fillRect(0, isL ? 142 : 246, W, 6);
    }

    // Subtle geometric Girih pattern
    drawGirihPattern(c, W, H, t.patternCol);

    // Soft architectural mosque silhouette watermark in header aura
    drawMosqueSilhouette(c, W, H, t.domeCol, isL ? -26 : 12, isL ? 0.85 : 1.15);

    // Radial ambient spotlight glow behind brand title
    const rad = c.createRadialGradient(W / 2, isL ? 80 : 140, 20, W / 2, isL ? 80 : 140, isL ? 460 : 560);
    rad.addColorStop(0, t.glow);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rad;
    c.fillRect(0, 0, W, H);

    // Luxury double hairline frame + beveled corner medallions
    const fg = foilGrad(c, 0, 0, W, H, ac);
    if (t.mihrabArch) {
      c.save();
      c.strokeStyle = fg;
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(36, H - 36);
      c.lineTo(36, isL ? 142 : 262);
      c.quadraticCurveTo(W / 2, isL ? 2 : 6, W - 36, isL ? 142 : 262);
      c.lineTo(W - 36, H - 36);
      c.closePath();
      c.stroke();

      c.lineWidth = 1.6;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.moveTo(48, H - 48);
      c.lineTo(48, isL ? 150 : 272);
      c.quadraticCurveTo(W / 2, isL ? 18 : 22, W - 48, isL ? 150 : 272);
      c.lineTo(W - 48, H - 48);
      c.closePath();
      c.stroke();
      c.restore();
    } else {
      c.save();
      c.strokeStyle = fg;
      c.lineWidth = t.mode === 'light' ? 3.5 : 4.2;
      rr(c, 24, 24, W - 48, H - 48, 22);
      c.stroke();

      c.lineWidth = 1.4;
      c.globalAlpha = 0.55;
      rr(c, 36, 36, W - 72, H - 72, 16);
      c.stroke();
      c.restore();

      drawCornerMedallion(c, 32, 32, 1, 1, fg);
      drawCornerMedallion(c, W - 32, 32, -1, 1, fg);
      drawCornerMedallion(c, 32, H - 32, 1, -1, fg);
      drawCornerMedallion(c, W - 32, H - 32, -1, -1, fg);
    }

    // Subtle procedural silk grain for print-grade richness
    const grain = getGrainCanvas();
    if (grain) {
      try {
        const pat = c.createPattern(grain, 'repeat');
        if (pat) {
          c.save();
          c.fillStyle = pat;
          c.fillRect(0, 0, W, H);
          c.restore();
        }
      } catch (e) {}
    }

    // Very soft edge vignette on dark templates
    if (t.mode === 'dark') {
      const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.max(W, H) * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.34)');
      c.fillStyle = vg;
      c.fillRect(0, 0, W, H);
    }
  }

  /**
   * Main Render Function
   * @param {HTMLCanvasElement} canvas
   * @param {Object} data - { cat, isMosque, title, org, loc, qual, exp, salary, ben, body, phone, wa, url, showOrg, showSal, showPhone, showWa, urgent, showQr }
   * @param {Object} opts - { lang, template, format, accent, brandLogoImg, customLogoImg, photoImg }
   */
  function renderPoster(canvas, data, opts) {
    if (!canvas) return;
    const o = opts || {};
    const lang = COPY[o.lang] ? o.lang : 'ur';
    const cp = COPY[lang];
    const tplKey = TEMPLATE_ALIASES[o.template] || (TEMPLATES[o.template] ? o.template : 'royal-emerald');
    const t = TEMPLATES[tplKey];
    const ac = ACCENTS[o.accent] || ACCENTS.gold;
    const fmtKey = FORMATS[o.format] ? o.format : 'portrait';
    const dim = FORMATS[fmtKey];
    const isL = fmtKey === 'landscape';
    const isSq = fmtKey === 'square';
    const isStory = fmtKey === 'story';

    const W = dim.w;
    const H = dim.h;
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    const f = fontsFor(lang);
    const rtl = lang === 'ur' || lang === 'ar';
    const dir = rtl ? 'rtl' : 'ltr';

    const d = data || {};
    const cat = d.cat || 'madrasa_staff';
    const isSeek = cat === 'job_seeker';
    const isIntro = cat === 'institution_intro';
    const isMosque = Boolean(d.isMosque || cat === 'imam');
    const badgeTxt = isSeek ? cp.pSeek : isIntro ? cp.pIntro : isMosque ? cp.pMosque : cp.pHire;
    const urlStr = safeHttpUrl(d.url);

    // 1. Background, lighting, architectural dome, Girih pattern, double foil border
    drawBackground(c, W, H, t, ac, isL);

    // 2. Header Brand Lockup
    const hCenterY = isL ? 68 : isStory ? 175 : isSq ? 86 : 112;
    const logoR = isL ? 32 : isStory ? 48 : isSq ? 36 : 44;
    const logoSide = isL ? 104 : isStory ? 120 : 108;
    drawLogoBadge(c, o.brandLogoImg || null, rtl ? W - logoSide : logoSide, hCenterY, logoR, ac);
    if (o.customLogoImg) {
      drawLogoBadge(c, o.customLogoImg, rtl ? logoSide : W - logoSide, hCenterY, logoR, ac);
    }

    const brandGold = foilGrad(c, W / 2 - 220, hCenterY - 26, W / 2 + 220, hCenterY + 26, ac);
    tx(c, cp.brand, W / 2, hCenterY - (isL ? 16 : 22), `${f.titleWeight} ${isL ? 38 : isStory ? 56 : isSq ? 44 : 52}px ${f.t}`, brandGold, 'center', dir);
    const subSize = isL ? 16 : isStory ? 24 : isSq ? 19 : 22;
    const subFitted = fitSingleLine(c, cp.bSub, W - logoSide * 2 - 90, subSize, 13, '600', f.b);
    tx(c, cp.bSub, W / 2, hCenterY + (isL ? 24 : isStory ? 34 : 28), `600 ${subFitted}px ${f.b}`, t.subCol, 'center', dir);

    // 3. Status Ribbon Pill (+ optional Urgent Seal)
    const badgeY = isL ? 154 : isStory ? 310 : isSq ? 174 : 228;
    const badgeH = isL ? 38 : isStory ? 56 : isSq ? 44 : 50;
    const badgeFontSz = isL ? 17 : isStory ? 24 : isSq ? 19 : 22;
    c.font = `700 ${badgeFontSz}px ${f.b}`;
    const bW = Math.max(210, Math.min(W - 220, c.measureText(badgeTxt).width + 64));
    const uW = d.urgent ? Math.max(122, c.measureText(cp.urg).width + 44) : 0;
    const totalPillW = bW + (d.urgent ? uW + 14 : 0);
    const pillStartX = (W - totalPillW) / 2;

    if (d.urgent) {
      c.save();
      c.shadowColor = 'rgba(185,28,28,0.4)';
      c.shadowBlur = 14;
      const rg = c.createLinearGradient(pillStartX, badgeY, pillStartX + uW, badgeY + badgeH);
      rg.addColorStop(0, '#991b1b');
      rg.addColorStop(1, '#dc2626');
      c.fillStyle = rg;
      rr(c, pillStartX, badgeY, uW, badgeH, badgeH / 2);
      c.fill();
      c.strokeStyle = ac.hi;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      tx(c, cp.urg, pillStartX + uW / 2, badgeY + badgeH / 2 + 1, `700 ${badgeFontSz - 1}px ${f.b}`, '#ffffff', 'center', dir);
    }

    const mainPillX = pillStartX + (d.urgent ? uW + 14 : 0);
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.22)';
    c.shadowBlur = 16;
    c.shadowOffsetY = 5;
    c.fillStyle = isSeek ? ac.seekBg : foilGrad(c, mainPillX, badgeY, mainPillX + bW, badgeY + badgeH, ac);
    rr(c, mainPillX, badgeY, bW, badgeH, badgeH / 2);
    c.fill();
    c.restore();
    tx(c, badgeTxt, mainPillX + bW / 2, badgeY + badgeH / 2 + 1, `700 ${badgeFontSz}px ${f.b}`, isSeek ? ac.seekText : ac.pillText, 'center', dir);

    // 4. Main Floating Content Card Geometry
    const cX = isL ? 52 : 64;
    const cY = isL ? 204 : isStory ? 396 : isSq ? 236 : 300;
    const footerReserve = isL ? 116 : isStory ? 340 : isSq ? 210 : 284;
    const cW = W - cX * 2;
    const cH = H - cY - footerReserve;

    c.save();
    c.shadowColor = t.mode === 'dark' ? 'rgba(0,0,0,0.42)' : 'rgba(2,44,34,0.14)';
    c.shadowBlur = 32;
    c.shadowOffsetY = 12;
    c.fillStyle = t.cardBg;
    rr(c, cX, cY, cW, cH, 28);
    c.fill();
    c.restore();

    // Card foil border + crown accent bar
    c.save();
    c.strokeStyle = t.cardBorder;
    c.lineWidth = 2.2;
    rr(c, cX, cY, cW, cH, 28);
    c.stroke();
    c.fillStyle = foilGrad(c, cX, cY, cX + cW, cY, ac);
    rr(c, cX + cW * 0.22, cY - 3, cW * 0.56, 8, 4);
    c.fill();
    c.restore();

    // 5. Inner Content Layout
    const padX = isL ? 36 : 48;
    const innerW = cW - padX * 2;
    let y = cY + (isL ? 36 : isStory ? 54 : isSq ? 36 : 46);

    // Optional uploaded hero photo (Portrait / Square / Story)
    if (o.photoImg && !isL && o.photoImg.naturalWidth > 0) {
      const pH = isStory ? 280 : isSq ? 138 : 178;
      c.save();
      rr(c, cX + padX, y, innerW, pH, 18);
      c.clip();
      const iw = o.photoImg.naturalWidth;
      const ih = o.photoImg.naturalHeight;
      const scale = Math.max(innerW / iw, pH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      c.drawImage(o.photoImg, cX + padX + (innerW - dw) / 2, y + (pH - dh) / 2, dw, dh);
      c.restore();
      c.save();
      c.strokeStyle = foilGrad(c, cX + padX, y, cX + padX + innerW, y + pH, ac);
      c.lineWidth = 2.5;
      rr(c, cX + padX, y, innerW, pH, 18);
      c.stroke();
      c.restore();
      y += pH + (isStory ? 34 : 22);
    }

    // Main Headline (auto-sized with Nastaliq breathing room)
    const headline = String(d.title || badgeTxt).trim();
    const maxTitleSz = isL ? 32 : isStory ? 54 : isSq ? 38 : 48;
    let tSz = maxTitleSz;
    let tLines = [];
    const maxTitleLines = isL ? 1 : 2;
    while (tSz >= 24) {
      c.font = `${f.titleWeight} ${tSz}px ${f.t}`;
      tLines = wrapLines(c, headline, innerW - 24, maxTitleLines);
      if (tLines.length <= maxTitleLines && tLines.every((ln) => c.measureText(ln).width <= innerW - 10)) break;
      tSz -= 2;
    }
    const tStep = Math.round(tSz * (lang === 'ur' ? 1.56 : lang === 'ar' ? 1.38 : 1.28));
    tLines.forEach((ln, idx) => {
      tx(c, ln, W / 2, y + tStep * 0.48 + idx * tStep, `${f.titleWeight} ${tSz}px ${f.t}`, t.titleCol, 'center', dir);
    });
    y += tLines.length * tStep + (isL ? 4 : 10);

    // Ornamental divider rule under headline
    drawOrnamentalRule(c, W / 2, y, Math.min(200, innerW * 0.34), foilGrad(c, W / 2 - 200, y, W / 2 + 200, y, ac));
    y += isL ? 20 : isStory ? 38 : isSq ? 24 : 30;

    // Structured Info Rows with pure vector icons
    const rows = [
      d.showOrg !== false && d.org ? { icon: 'org', k: isSeek ? cp.kName : cp.kOrg, v: d.org } : null,
      d.loc ? { icon: 'loc', k: cp.kLoc, v: d.loc } : null,
      d.qual ? { icon: 'qual', k: cp.kQual, v: d.qual } : null,
      d.exp ? { icon: 'exp', k: cp.kExp, v: d.exp } : null,
      d.showSal !== false && d.salary ? { icon: 'sal', k: cp.kSal, v: d.salary } : null,
      d.ben ? { icon: 'ben', k: cp.kBen, v: d.ben } : null
    ].filter(Boolean);

    if (isL) {
      const cols = 2;
      const gap = 14;
      const colW = (innerW - gap) / cols;
      const rowH = 44;
      const shown = rows.slice(0, 4);
      shown.forEach((r, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const rx = cX + padX + (rtl ? (cols - 1 - col) * (colW + gap) : col * (colW + gap));
        const ry = y + row * (rowH + 10);
        c.fillStyle = t.rowBg;
        rr(c, rx, ry, colW, rowH, 12);
        c.fill();
        c.strokeStyle = t.rowBorder;
        c.lineWidth = 1.2;
        c.stroke();

        const icX = rtl ? rx + colW - 22 : rx + 22;
        drawVectorIcon(c, r.icon, icX, ry + rowH / 2, 18, t.keyCol);
        const txtX = rtl ? rx + colW - 42 : rx + 42;
        const fullTxt = `${r.k}: ${r.v}`;
        const vSz = fitSingleLine(c, fullTxt, colW - 56, 17, 12, '600', f.b);
        tx(c, fullTxt, txtX, ry + rowH / 2 + 1, `600 ${vSz}px ${f.b}`, t.valCol, rtl ? 'right' : 'left', dir);
      });
      y += Math.ceil(shown.length / 2) * (rowH + 10) + 4;
    } else {
      const availForRows = cY + cH - y - (d.body ? (isStory ? 220 : isSq ? 82 : 128) : 22);
      const maxRows = Math.min(rows.length, isStory ? 6 : 5);
      const idealRowH = isStory ? 76 : isSq ? 54 : 64;
      const rowGap = isStory ? 16 : isSq ? 10 : 12;
      const rowH = Math.max(46, Math.min(idealRowH, Math.floor((availForRows - Math.max(0, maxRows - 1) * rowGap) / Math.max(1, maxRows))));

      for (let i = 0; i < maxRows; i++) {
        const r = rows[i];
        c.save();
        c.fillStyle = t.rowBg;
        rr(c, cX + padX, y, innerW, rowH, 16);
        c.fill();
        c.strokeStyle = t.rowBorder;
        c.lineWidth = 1.4;
        c.stroke();

        // Colored accent edge bar
        c.fillStyle = ac.bar;
        rr(c, rtl ? cX + cW - padX - 8 : cX + padX, y + 10, 8, rowH - 20, 4);
        c.fill();

        // Circular icon chip
        const chipX = rtl ? cX + cW - padX - 38 : cX + padX + 38;
        c.fillStyle = t.mode === 'light' ? 'rgba(6,95,70,0.09)' : 'rgba(6,95,70,0.11)';
        c.beginPath();
        c.arc(chipX, y + rowH / 2, Math.min(20, rowH * 0.34), 0, Math.PI * 2);
        c.fill();
        drawVectorIcon(c, r.icon, chipX, y + rowH / 2, Math.min(21, rowH * 0.36), t.keyCol);
        c.restore();

        const keyX = rtl ? chipX - 32 : chipX + 32;
        const kSz = Math.round(rowH * 0.34);
        c.font = `700 ${kSz}px ${f.b}`;
        const keyTxt = `${r.k}:`;
        tx(c, keyTxt, keyX, y + rowH / 2 + 1, `700 ${kSz}px ${f.b}`, t.keyCol, rtl ? 'right' : 'left', dir);
        const kW = c.measureText(keyTxt).width + 16;
        const maxVW = innerW - 96 - kW;
        const vSz = fitSingleLine(c, r.v, maxVW, Math.round(rowH * 0.34), 14, '600', f.b);
        tx(c, r.v, rtl ? keyX - kW : keyX + kW, y + rowH / 2 + 1, `600 ${vSz}px ${f.b}`, t.valCol, rtl ? 'right' : 'left', dir);
        y += rowH + rowGap;
      }
    }

    // Optional Body / Description / AI Copy inside subtle quote panel
    if (d.body) {
      const remH = cY + cH - 22 - y;
      if (remH >= (isL ? 28 : 48)) {
        const bSz = isL ? 16 : isStory ? 25 : isSq ? 18 : 22;
        const step = Math.round(bSz * f.lineMult);
        const maxBodyLines = Math.max(1, Math.min(isL ? 1 : isStory ? 6 : 4, Math.floor((remH - 18) / step)));
        c.font = `400 ${bSz}px ${f.b}`;
        const bLines = wrapLines(c, d.body, innerW - 36, maxBodyLines);
        if (bLines.length) {
          if (!isL) {
            const boxH = Math.min(remH, bLines.length * step + 22);
            c.fillStyle = 'rgba(201,162,39,0.08)';
            rr(c, cX + padX, y, innerW, boxH, 14);
            c.fill();
            c.fillStyle = foilGrad(c, cX + padX, y, cX + padX, y + boxH, ac);
            rr(c, rtl ? cX + cW - padX - 5 : cX + padX, y + 10, 5, boxH - 20, 3);
            c.fill();
            bLines.forEach((ln, idx) => {
              tx(c, ln, W / 2, y + 11 + step * 0.52 + idx * step, `400 ${bSz}px ${f.b}`, t.bodyCol, 'center', dir);
            });
          } else {
            tx(c, bLines[0], W / 2, y + remH / 2, `400 ${bSz}px ${f.b}`, t.bodyCol, 'center', dir);
          }
        }
      }
    }

    // 6. Luxury Metallic Contact Bar + Scannable QR Code
    const barY = cY + cH + (isL ? 16 : isStory ? 34 : isSq ? 20 : 28);
    const barH = isL ? 78 : isStory ? 148 : isSq ? 104 : 128;
    const qrSz = isL ? 64 : isStory ? 128 : isSq ? 90 : 112;
    const qrGap = d.showQr !== false ? qrSz + 30 : 0;
    const barW = cW - qrGap;
    const barX = cX;

    c.save();
    c.shadowColor = 'rgba(0,0,0,0.32)';
    c.shadowBlur = 22;
    c.shadowOffsetY = 8;
    c.fillStyle = foilGrad(c, barX, barY, barX + barW, barY + barH, ac);
    rr(c, barX, barY, barW, barH, 22);
    c.fill();
    c.restore();

    // Inner subtle highlight line
    c.save();
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 1.6;
    rr(c, barX + 5, barY + 5, barW - 10, barH - 10, 18);
    c.stroke();
    c.restore();

    const phoneVisible = Boolean(d.showPhone && d.phone);
    const waVisible = Boolean(d.showWa && d.wa);
    const barCenterX = barX + barW / 2;

    if (phoneVisible || waVisible) {
      tx(c, cp.contact, barCenterX, barY + barH * 0.30, `700 ${isL ? 16 : isStory ? 26 : isSq ? 20 : 24}px ${f.b}`, '#02241b', 'center', dir);
      const parts = [];
      if (phoneVisible) parts.push({ icon: 'phone', text: d.phone });
      if (waVisible) parts.push({ icon: 'wa', text: d.wa });
      const combined = parts.map((p) => p.text).join('   •   ');
      const numSz = fitSingleLine(c, combined, barW - 88, isL ? 22 : isStory ? 34 : isSq ? 26 : 31, 14, '800', f.lt);
      c.font = `800 ${numSz}px ${f.lt}`;
      const textW = c.measureText(combined).width;
      const iconSz = Math.min(24, numSz + 2);
      const startX = barCenterX - textW / 2 - (parts.length === 1 ? iconSz * 0.7 : 0);
      if (parts.length === 1) {
        drawVectorIcon(c, parts[0].icon, startX, barY + barH * 0.67, iconSz, '#02241b');
        tx(c, parts[0].text, barCenterX + iconSz * 0.45, barY + barH * 0.67 + 1, `800 ${numSz}px ${f.lt}`, '#02241b', 'center', 'ltr');
      } else {
        tx(c, combined, barCenterX, barY + barH * 0.67 + 1, `800 ${numSz}px ${f.lt}`, '#02241b', 'center', 'ltr');
      }
    } else {
      // No public phone: highlight official website directly inside the gold CTA bar!
      tx(c, cp.visitAt, barCenterX, barY + barH * 0.32, `700 ${isL ? 15 : isStory ? 24 : isSq ? 19 : 22}px ${f.b}`, '#02241b', 'center', dir);
      drawVectorIcon(c, 'globe', barCenterX - (isL ? 124 : 162), barY + barH * 0.67, isL ? 20 : 26, '#02241b');
      tx(c, 'madarisjob.com', barCenterX + 12, barY + barH * 0.67 + 1, `800 ${isL ? 26 : isStory ? 42 : isSq ? 32 : 38}px ${f.lt}`, '#02241b', 'center', 'ltr');
    }

    if (d.showQr !== false) {
      drawQrCard(c, urlStr, cX + cW - qrSz - 10, barY + Math.max(0, (barH - (qrSz + (isL ? 0 : 18))) / 2), qrSz, isL ? '' : cp.scanQr, f, dir, ac);
    }

    // 7. Footer Website Address Pill (ALWAYS VISIBLE in Portrait, Square, Story, AND tiny tag in Landscape!)
    if (!isL) {
      const fY = barY + barH + (isStory ? 66 : isSq ? 40 : 54);
      const pillW = isStory ? 390 : 340;
      const pillH = isStory ? 54 : 46;
      c.save();
      c.fillStyle = t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(2,44,34,0.06)';
      c.strokeStyle = t.footerTextCol;
      c.lineWidth = 1.6;
      rr(c, W / 2 - pillW / 2, fY - pillH / 2, pillW, pillH, pillH / 2);
      c.fill();
      c.stroke();
      c.restore();

      drawVectorIcon(c, 'globe', W / 2 - pillW / 2 + 34, fY, 22, t.footerTextCol);
      tx(c, 'www.madarisjob.com', W / 2 + 16, fY + 1, `800 ${isStory ? 26 : 24}px ${f.lt}`, t.footerTextCol, 'center', 'ltr');
      if (isStory || !isSq) {
        tx(c, cp.bSub, W / 2, fY + pillH / 2 + (isStory ? 34 : 28), `400 ${isStory ? 22 : 19}px ${f.b}`, t.footerSubCol, 'center', dir);
      }
    } else {
      // Crisp tiny brand-address watermark along bottom margin of Landscape too!
      tx(c, 'madarisjob.com', W - 58, H - 12, `700 13px ${f.lt}`, t.footerTextCol, 'right', 'ltr');
    }
  }

  function recordToPosterData(table, record, lang) {
    if (!record) return {};
    const isJob = table === 'listings';
    const baseUrl = 'https://madarisjob.com/';
    const deepUrl = record.id
      ? `${baseUrl}?${isJob ? 'job' : 'profile'}=${encodeURIComponent(record.id)}`
      : baseUrl;

    if (isJob) {
      const blob = `${record.position || ''} ${record.department || ''} ${record.title || ''}`.toLowerCase();
      const isMosque = Boolean(record.isMosqueService || /imam|muazzin|امام|مؤذن|خطيب|خطیب|مسجد/.test(blob));
      let cat = 'madrasa_staff';
      if (isMosque) cat = 'imam';
      else if (/hafiz|qari|quran|arabic|حافظ|قاری|قرآن|عربی|تجوید/.test(blob)) cat = 'quran_arabic';
      else if (/female|معلمہ|خاتون|بنات/.test(blob)) cat = 'female_teacher';
      return {
        type: 'hiring',
        category: cat,
        cat,
        isMosque,
        url: deepUrl,
        title: record.title || '',
        organization: record.madrasa || '',
        org: record.madrasa || '',
        location: [record.location, record.province].filter(Boolean).join('، '),
        loc: [record.location, record.province].filter(Boolean).join('، '),
        qualifications: record.requiredQualification || '',
        qual: record.requiredQualification || '',
        exp: '',
        salary: record.salary || '',
        benefits: Array.isArray(record.facilities) ? record.facilities.join('، ') : '',
        ben: Array.isArray(record.facilities) ? record.facilities.join('، ') : '',
        details: record.requirements || '',
        body: record.requirements || '',
        phone: record.phone || '',
        whatsapp: record.whatsapp || record.phone || '',
        wa: record.whatsapp || record.phone || '',
        imageUrl: record.institutionLogoUrl || record.institution_logo_url || record.logoUrl || '',
        showOrg: true,
        showSal: true,
        showPhone: true,
        showWa: Boolean(record.whatsapp || record.phone),
        showQr: true,
        urgent: false
      };
    }

    const expNum = Number(record.experienceYears) || 0;
    const expStr = expNum > 0
      ? (lang === 'en' ? `${expNum} yrs` : lang === 'hi' ? `${expNum} वर्ष` : lang === 'ar' ? `${expNum} سنوات` : `${expNum} سال`)
      : '';
    return {
      type: 'seeking',
      category: 'job_seeker',
      cat: 'job_seeker',
      isMosque: Boolean(record.isImamProfile),
      url: deepUrl,
      title: record.desiredPosition || record.department || '',
      organization: record.name || '',
      org: record.name || '',
      location: [record.city, record.province].filter(Boolean).join('، '),
      loc: [record.city, record.province].filter(Boolean).join('، '),
      qualifications: record.degree || record.qualCategory || '',
      qual: record.degree || record.qualCategory || '',
      exp: expStr,
      salary: record.desiredSalary || '',
      benefits: Array.isArray(record.subjects) ? record.subjects.join('، ') : '',
      ben: Array.isArray(record.subjects) ? record.subjects.join('، ') : '',
      details: record.bio || '',
      body: record.bio || '',
      phone: record.phone || '',
      whatsapp: record.whatsapp || record.phone || '',
      wa: record.whatsapp || record.phone || '',
      imageUrl: record.profilePhotoUrl || record.photo || record.photoUrl || '',
      showOrg: true,
      showSal: true,
      showPhone: true,
      showWa: Boolean(record.whatsapp || record.phone),
      showQr: true,
      urgent: false
    };
  }

  function buildShareText(data) {
    const d = data || {};
    const lines = [
      d.title ? `📢 ${d.title}` : '📢 MadarisJob.com',
      d.showOrg !== false && (d.org || d.organization) ? `🏫 ${d.org || d.organization}` : '',
      d.loc || d.location ? `📍 ${d.loc || d.location}` : '',
      d.qual || d.qualifications ? `🎓 ${d.qual || d.qualifications}` : '',
      d.showSal !== false && d.salary ? `💰 ${d.salary}` : '',
      d.showPhone && d.phone ? `📞 ${d.phone}` : '',
      d.showWa && (d.wa || d.whatsapp) ? `💬 WhatsApp: ${d.wa || d.whatsapp}` : '',
      `🔗 ${safeHttpUrl(d.url)}`
    ].filter(Boolean);
    return lines.join('\n');
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  function triggerDownload(blob, filename) {
    if (!blob) return false;
    const u = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: u, download: filename || 'madarisjob-banner.png' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
    return true;
  }

  global.MadarisPosterStudio = {
    FORMATS,
    TEMPLATES,
    ACCENTS,
    COPY,
    ensureFontsLoaded,
    renderPoster,
    recordToPosterData,
    buildShareText,
    canvasToBlob,
    triggerDownload,
    safeHttpUrl
  };
})(window);
