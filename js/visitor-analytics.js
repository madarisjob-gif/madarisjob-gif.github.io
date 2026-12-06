/**
 * ==============================================================================
 * MADARISJOB.COM - ACCURATE LIVE VISITOR COUNTER & ANALYTICS ENGINE
 * ==============================================================================
 * Privacy-first, zero-PII visitor & live session tracking persisted in
 * Supabase `site_collections` ('visitorAnalytics') with bot/preview filtering,
 * unique-visitor deduplication, and atomic cloud-first merging.
 * ==============================================================================
 */
(function (window) {
  'use strict';

  const STORAGE_KEY = 'visitorAnalytics';
  const LOCAL_CACHE_KEY = 'madarisjob_visitor_analytics_v2';
  const VISITOR_UID_KEY = 'madarisjob_visitor_uid_v2';
  const VISIT_DAY_KEY = 'madarisjob_visit_day_v2';
  const VISITOR_SEEN_KEY = 'madarisjob_visitor_seen_v2';
  const RESET_SEEN_KEY = 'madarisjob_visitor_reset_seen_v2';
  const SID_STORAGE_KEY = 'mib_visit_sid';
  const VIEW_COUNTED_KEY = 'mib_page_view_counted';
  const ACTIVE_TTL_MS = 3 * 60 * 1000; // 3 minutes window for Live Active Now
  const HEARTBEAT_MS = 45 * 1000;      // 45s visibility-gated heartbeat
  const MAX_RECENT_VISITS = 60;
  const MAX_DAILY_DAYS = 60;

  let heartbeatTimer = null;
  let bootDone = false;
  let syncQueuePromise = Promise.resolve();

  function hasAnalyticsConsent() {
    try {
      if (window.MadarisCookieConsent && typeof window.MadarisCookieConsent.get === 'function') {
        const pref = window.MadarisCookieConsent.get();
        if (pref && pref.analytics === false) return false;
      } else {
        const raw = localStorage.getItem('madrasa_portal_cookie_consent_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.analytics === false) return false;
        }
      }
    } catch (e) {}
    return true;
  }

  function getUiLang() {
    const l = String(document.documentElement.lang || 'ur').toLowerCase();
    return ['ur', 'ar', 'en', 'hi'].includes(l) ? l : 'ur';
  }

  const VA_LABELS = {
    ur: {
      pageViews: '{n} پیج ویوز',
      pageOpens: '{n} پیج اوپنز',
      lastUpdated: 'آخری اپڈیٹ: {t}',
      now: 'ابھی چند سیکنڈ قبل',
      minAgo: '{n} منٹ قبل',
      hrAgo: '{n} گھنٹے قبل',
      justNow: 'ابھی'
    },
    ar: {
      pageViews: '{n} مشاهدات',
      pageOpens: '{n} مرات فتح',
      lastUpdated: 'آخر تحديث: {t}',
      now: 'قبل ثوانٍ',
      minAgo: 'منذ {n} دقيقة',
      hrAgo: 'منذ {n} ساعة',
      justNow: 'الآن'
    },
    en: {
      pageViews: '{n} Page Views',
      pageOpens: '{n} Page Opens',
      lastUpdated: 'Last updated: {t}',
      now: 'Just now',
      minAgo: '{n} min ago',
      hrAgo: '{n} hr ago',
      justNow: 'Just now'
    },
    hi: {
      pageViews: '{n} पेज व्यूज़',
      pageOpens: '{n} बार खुला',
      lastUpdated: 'अंतिम अपडेट: {t}',
      now: 'अभी कुछ सेकंड पहले',
      minAgo: '{n} मिनट पहले',
      hrAgo: '{n} घंटे पहले',
      justNow: 'अभी'
    }
  };

  function vaMsg(key, vars = {}) {
    const lang = getUiLang();
    const tpl = (VA_LABELS[lang] && VA_LABELS[lang][key]) || VA_LABELS.ur[key] || '';
    return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isNonProductionOrBot() {
    try {
      const host = String(window.location.hostname || '').toLowerCase();
      const proto = String(window.location.protocol || '').toLowerCase();
      if (
        proto === 'file:' ||
        !host ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '[::1]' ||
        host.endsWith('.local') ||
        host.endsWith('.internal')
      ) {
        return true;
      }
      if (document.visibilityState === 'prerender') return true;
      if (navigator.webdriver === true) return true;
      const ref = String(document.referrer || '').toLowerCase();
      if (ref.includes('.antigravity.local') || ref.includes('127.0.0.1') || ref.includes('localhost')) {
        return true;
      }
      const ua = String(navigator.userAgent || '').toLowerCase();
      if (!ua) return true;
      return /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|bingpreview|googlebot|bingbot|yandex|baidu|duckduckbot|ia_archiver|headless|phantom|playwright|puppeteer|lighthouse|pagespeed|curl\/|wget\/|python|node|axios|go-http|uptime|monitor|antigravity/.test(ua);
    } catch (e) {
      return false;
    }
  }

  function getMadrasaDateKey(dateObj = new Date()) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kathmandu',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(dateObj);
    } catch (e) {
      return dateObj.toISOString().slice(0, 10);
    }
  }

  function generateShortId(prefix) {
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return prefix + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      }
    } catch (e) {}
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getVisitorUid() {
    try {
      let uid = localStorage.getItem(VISITOR_UID_KEY);
      if (!uid) {
        uid = generateShortId('u_');
        localStorage.setItem(VISITOR_UID_KEY, uid);
      }
      return uid;
    } catch (e) {
      return getSessionId();
    }
  }

  function getSessionId() {
    try {
      let sid = sessionStorage.getItem(SID_STORAGE_KEY);
      if (!sid) {
        sid = generateShortId('v_');
        sessionStorage.setItem(SID_STORAGE_KEY, sid);
      }
      return sid;
    } catch (e) {
      return generateShortId('v_');
    }
  }

  function mapTimezoneToRegion(tz) {
    const map = {
      'Asia/Kathmandu': 'نیپال (Nepal)',
      'Asia/Katmandu': 'نیپال (Nepal)',
      'Asia/Kolkata': 'بھارت (India)',
      'Asia/Calcutta': 'بھارت (India)',
      'Asia/Riyadh': 'سعودی عرب (KSA)',
      'Asia/Dubai': 'متحدہ عرب امارات (UAE)',
      'Asia/Qatar': 'قطر (Qatar)',
      'Asia/Kuwait': 'کویت (Kuwait)',
      'Asia/Muscat': 'عمان (Oman)',
      'Asia/Bahrain': 'بحرین (Bahrain)',
      'Asia/Karachi': 'پاکستان (Pakistan)',
      'Asia/Dhaka': 'بنگلہ دیش (Bangladesh)',
      'Europe/London': 'برطانیہ (UK)',
      'Asia/Singapore': 'سنگاپور (SG)',
      'Asia/Kuala_Lumpur': 'ملائیشیا (MY)',
      'Africa/Johannesburg': 'جنوبی افریقہ (SA)'
    };
    if (map[tz]) return map[tz];
    if (tz.startsWith('America/')) return 'امریکہ / کینیڈا';
    if (tz.startsWith('Europe/')) return 'یورپ (Europe)';
    if (tz.startsWith('Australia/')) return 'آسٹریلیا (AU)';
    if (tz.startsWith('Asia/')) return 'ایشیا (دیگر)';
    if (tz === 'UTC' || !tz) return 'عالمی / VPN';
    return tz;
  }

  function detectVisitorContext(overrideLang) {
    const ua = navigator.userAgent || '';
    const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
    const isMobile = !isTablet && /Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const device = isTablet ? 'Tablet' : (isMobile ? 'Mobile' : 'Desktop');

    let os = 'Other';
    if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Macintosh|Mac OS/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {}
    const region = mapTimezoneToRegion(tz);

    const urlParams = new URLSearchParams(window.location.search || '');
    const utm = String(urlParams.get('utm_source') || '').toLowerCase();
    const ref = String(document.referrer || '').toLowerCase();
    let source = 'براہِ راست / لنک (Direct)';
    if (utm.includes('whatsapp') || ref.includes('whatsapp') || ref.includes('wa.me')) {
      source = 'واٹس ایپ (WhatsApp)';
    } else if (utm.includes('youtube') || ref.includes('youtube.') || ref.includes('youtu.be')) {
      source = 'یوٹیوب (YouTube)';
    } else if (utm.includes('google') || ref.includes('google.')) {
      source = 'گوگل سرچ (Google)';
    } else if (utm.includes('facebook') || ref.includes('facebook.') || ref.includes('fb.com')) {
      source = 'فیس بک (Facebook)';
    } else if (
      ref &&
      !ref.includes('madarisjob.com') &&
      !ref.includes('madarisjob-gif.github.io') &&
      !ref.includes('surge.sh')
    ) {
      try {
        const host = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (host) source = host;
      } catch (e) {}
    }

    const path = String(window.location.pathname || '/').toLowerCase();
    let page = 'ہوم پیج (Home)';
    if (path.includes('job-portal')) {
      page = 'جاب پورٹل (Job Portal)';
    } else if (path.includes('legal')) {
      page = 'قانونی و پالیسی (Legal)';
    }

    let lang = overrideLang || '';
    if (!lang) {
      try {
        lang =
          urlParams.get('lang') ||
          localStorage.getItem('portal_lang') ||
          document.documentElement.lang ||
          'ur';
      } catch (e) {
        lang = document.documentElement.lang || 'ur';
      }
    }
    if (!['ur', 'ar', 'en', 'hi', 'ne'].includes(lang)) lang = 'ur';

    return { device, os, tz, region, source, page, lang };
  }

  function getEmptyAnalyticsState(resetAt = Date.now()) {
    return {
      schemaVersion: 2,
      resetAt: Number(resetAt) || Date.now(),
      uniqueVisitors: 0,
      totalVisits: 0,
      totalPageViews: 0,
      daily: {},
      devices: { Mobile: 0, Desktop: 0, Tablet: 0 },
      os: {},
      languages: { ur: 0, ar: 0, hi: 0, en: 0 },
      sources: {},
      regions: {},
      pages: {},
      activeSessions: {},
      recentVisits: [],
      updatedAt: new Date().toISOString()
    };
  }

  function normalizeAnalyticsState(raw) {
    const base = getEmptyAnalyticsState(0);
    if (!raw || typeof raw !== 'object') return base;
    const totalVisits = Number(raw.totalVisits) || 0;
    const uniqueVisitors = raw.uniqueVisitors !== undefined
      ? Math.max(0, Number(raw.uniqueVisitors) || 0)
      : totalVisits;
    return {
      schemaVersion: Number(raw.schemaVersion) || 1,
      resetAt: Number(raw.resetAt) || 0,
      uniqueVisitors,
      totalVisits,
      totalPageViews: Math.max(totalVisits, Number(raw.totalPageViews) || 0),
      daily: raw.daily && typeof raw.daily === 'object' ? { ...raw.daily } : {},
      devices: { ...base.devices, ...(raw.devices || {}) },
      os: raw.os && typeof raw.os === 'object' ? { ...raw.os } : {},
      languages: { ...base.languages, ...(raw.languages || {}) },
      sources: raw.sources && typeof raw.sources === 'object' ? { ...raw.sources } : {},
      regions: raw.regions && typeof raw.regions === 'object' ? { ...raw.regions } : {},
      pages: raw.pages && typeof raw.pages === 'object' ? { ...raw.pages } : {},
      activeSessions: raw.activeSessions && typeof raw.activeSessions === 'object' ? { ...raw.activeSessions } : {},
      recentVisits: Array.isArray(raw.recentVisits) ? [...raw.recentVisits] : [],
      updatedAt: raw.updatedAt || base.updatedAt
    };
  }

  function pruneOldDailyBuckets(daily) {
    const keys = Object.keys(daily).sort();
    if (keys.length <= MAX_DAILY_DAYS) return daily;
    const trimmed = {};
    keys.slice(keys.length - MAX_DAILY_DAYS).forEach((k) => {
      trimmed[k] = daily[k];
    });
    return trimmed;
  }

  function pruneActiveSessions(activeSessions, nowMs) {
    const next = {};
    Object.keys(activeSessions || {}).forEach((sid) => {
      const s = activeSessions[sid];
      if (s && typeof s.lastSeen === 'number' && (nowMs - s.lastSeen) <= ACTIVE_TTL_MS) {
        next[sid] = s;
      }
    });
    return next;
  }

  function incBucket(map, key) {
    const k = String(key || 'Other');
    map[k] = (Number(map[k]) || 0) + 1;
  }

  function mergeSessionTelemetry(currentRaw, ctx, sid, visitorUid, opts = {}) {
    const state = normalizeAnalyticsState(currentRaw);
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const todayKey = getMadrasaDateKey(new Date(nowMs));
    const entryId = `${visitorUid}_${todayKey}`;

    if (!state.daily[todayKey]) {
      state.daily[todayKey] = { visits: 0, views: 0 };
    }

    if (opts.countUniquePerson) {
      state.uniqueVisitors += 1;
      incBucket(state.devices, ctx.device);
      incBucket(state.os, ctx.os);
      incBucket(state.languages, ctx.lang);
      incBucket(state.sources, ctx.source);
      incBucket(state.regions, ctx.region);
    }

    if (opts.countDailyVisit) {
      state.totalVisits += 1;
      state.daily[todayKey].visits = (Number(state.daily[todayKey].visits) || 0) + 1;
    }

    if (opts.countPageView) {
      state.totalPageViews += 1;
      state.daily[todayKey].views = (Number(state.daily[todayKey].views) || 0) + 1;
      incBucket(state.pages, ctx.page);
    }

    state.daily = pruneOldDailyBuckets(state.daily);
    state.activeSessions = pruneActiveSessions(state.activeSessions, nowMs);
    state.activeSessions[sid] = {
      uid: visitorUid,
      lastSeen: nowMs,
      lang: ctx.lang,
      device: ctx.device,
      os: ctx.os,
      region: ctx.region,
      page: ctx.page
    };

    const existingIdx = state.recentVisits.findIndex(
      (r) => r && (r.id === entryId || r.id === sid)
    );
    const prevEntry = existingIdx !== -1 ? state.recentVisits[existingIdx] : null;
    const nextOpenCount = prevEntry
      ? (Number(prevEntry.openCount) || 1) + (opts.countPageView ? 1 : 0)
      : 1;

    const visitEntry = {
      id: entryId,
      uid: visitorUid,
      time: prevEntry ? prevEntry.time : nowIso,
      lastSeen: nowMs,
      openCount: nextOpenCount,
      region: ctx.region,
      tz: ctx.tz,
      device: ctx.device,
      os: ctx.os,
      lang: ctx.lang,
      source: prevEntry && prevEntry.source && !String(prevEntry.source).includes('Direct') ? prevEntry.source : ctx.source,
      page: ctx.page
    };

    if (existingIdx !== -1) {
      state.recentVisits[existingIdx] = visitEntry;
    } else if (opts.countUniquePerson || opts.countDailyVisit || opts.countPageView) {
      state.recentVisits.unshift(visitEntry);
      if (state.recentVisits.length > MAX_RECENT_VISITS) {
        state.recentVisits = state.recentVisits.slice(0, MAX_RECENT_VISITS);
      }
    }

    state.schemaVersion = 2;
    state.updatedAt = nowIso;
    return state;
  }

  function loadCachedAnalytics() {
    if (window.visitorAnalyticsDB && typeof window.visitorAnalyticsDB === 'object') {
      return normalizeAnalyticsState(window.visitorAnalyticsDB);
    }
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      if (raw) return normalizeAnalyticsState(JSON.parse(raw));
    } catch (e) {}
    return getEmptyAnalyticsState(0);
  }

  function saveLocalAnalytics(state) {
    window.visitorAnalyticsDB = state;
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getVisitFlagsForCloudReset(cloudState) {
    const todayKey = getMadrasaDateKey(new Date());
    const cloudResetAt = Number(cloudState && cloudState.resetAt) || 0;
    try {
      const seenReset = Number(localStorage.getItem(RESET_SEEN_KEY) || 0);
      if (cloudResetAt > seenReset) {
        localStorage.setItem(RESET_SEEN_KEY, String(cloudResetAt));
        localStorage.removeItem(VISITOR_SEEN_KEY);
        localStorage.removeItem(VISIT_DAY_KEY);
        sessionStorage.removeItem(VIEW_COUNTED_KEY);
      }
    } catch (e) {}

    let seenLifetime = false;
    let countedToday = false;
    let countedPage = false;
    const pageKey = window.location.pathname + window.location.search;
    try {
      seenLifetime = localStorage.getItem(VISITOR_SEEN_KEY) === '1';
      countedToday = localStorage.getItem(VISIT_DAY_KEY) === todayKey;
      countedPage = sessionStorage.getItem(VIEW_COUNTED_KEY) === pageKey;
    } catch (e) {}

    return { todayKey, pageKey, seenLifetime, countedToday, countedPage };
  }

  function syncSessionUpdate(opts = {}) {
    if (isNonProductionOrBot() || !hasAnalyticsConsent()) return Promise.resolve(null);
    const cloud = window.MIB_SUPABASE;
    if (!cloud || typeof cloud.isInitialized !== 'function' || !cloud.isInitialized()) {
      return Promise.resolve(null);
    }

    syncQueuePromise = syncQueuePromise.then(async () => {
      const sid = getSessionId();
      const visitorUid = getVisitorUid();
      const ctx = detectVisitorContext(opts.lang);

      try {
        let currentCloud = null;
        if (typeof cloud.fetchCollection === 'function') {
          currentCloud = await cloud.fetchCollection(STORAGE_KEY);
        }

        const baseRaw = currentCloud || loadCachedAnalytics();
        const flags = getVisitFlagsForCloudReset(baseRaw);

        const resolvedOpts = {
          lang: ctx.lang,
          countUniquePerson: opts.autoTrack ? !flags.seenLifetime : Boolean(opts.countUniquePerson),
          countDailyVisit: opts.autoTrack ? !flags.countedToday : Boolean(opts.countDailyVisit),
          countPageView: opts.autoTrack ? !flags.countedPage : Boolean(opts.countPageView)
        };

        const updated = mergeSessionTelemetry(baseRaw, ctx, sid, visitorUid, resolvedOpts);
        saveLocalAnalytics(updated);

        if (typeof cloud.saveCollection === 'function') {
          const saved = await cloud.saveCollection(STORAGE_KEY, updated, { allowEmpty: true });
          if (saved) {
            try {
              if (resolvedOpts.countUniquePerson) localStorage.setItem(VISITOR_SEEN_KEY, '1');
              if (resolvedOpts.countDailyVisit) localStorage.setItem(VISIT_DAY_KEY, flags.todayKey);
              if (resolvedOpts.countPageView) sessionStorage.setItem(VIEW_COUNTED_KEY, flags.pageKey);
            } catch (e) {}
          }
        }

        renderVisitorAnalyticsUI(updated);
        return updated;
      } catch (err) {
        console.warn('[VisitorAnalytics] Sync skipped:', err?.message || err);
        return null;
      }
    });

    return syncQueuePromise;
  }

  function formatRelativeTimeUrdu(isoOrMs) {
    const ms = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs || '');
    if (!ms || Number.isNaN(ms)) return vaMsg('justNow');
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 60) return vaMsg('now');
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return vaMsg('minAgo', { n: diffMin });
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return vaMsg('hrAgo', { n: diffHr });
    const lang = getUiLang();
    const locale = lang === 'en' ? 'en-US' : (lang === 'hi' ? 'hi-IN' : (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'ur-IN'));
    try {
      return new Date(ms).toLocaleDateString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return new Date(ms).toLocaleTimeString();
    }
  }

  function getUniqueActiveCount(activeMap) {
    const byPerson = new Set();
    Object.keys(activeMap || {}).forEach((sid) => {
      const s = activeMap[sid];
      byPerson.add((s && s.uid) ? s.uid : sid);
    });
    return byPerson.size;
  }

  function renderVisitorAnalyticsUI(inputState) {
    const state = normalizeAnalyticsState(inputState || loadCachedAnalytics());
    const nowMs = Date.now();
    const activeMap = pruneActiveSessions(state.activeSessions, nowMs);
    const liveCount = getUniqueActiveCount(activeMap);

    const todayKey = getMadrasaDateKey(new Date(nowMs));
    const yesterdayKey = getMadrasaDateKey(new Date(nowMs - 86400000));
    const todayStats = state.daily[todayKey] || { visits: 0, views: 0 };
    const yesterdayStats = state.daily[yesterdayKey] || { visits: 0, views: 0 };

    const navBadge = document.getElementById('adminLiveVisitorsBadge');
    if (navBadge) navBadge.textContent = liveCount;

    const liveEl = document.getElementById('liveVisitorsCount');
    const uniqueEl = document.getElementById('uniqueVisitorsCount');
    const totalEl = document.getElementById('totalVisitsCount');
    const viewsEl = document.getElementById('totalPageViewsCount');
    const todayEl = document.getElementById('todayVisitsCount');
    const todayViewsEl = document.getElementById('todayViewsSubCount');
    const yesterdayEl = document.getElementById('yesterdayVisitsCount');
    const mobileEl = document.getElementById('mobileVisitsCount');
    const desktopEl = document.getElementById('desktopVisitsCount');
    const breakdownEl = document.getElementById('visitorBreakdownSummary');

    if (liveEl) liveEl.textContent = String(liveCount);
    if (uniqueEl) uniqueEl.textContent = String(state.uniqueVisitors);
    if (totalEl) totalEl.textContent = String(state.totalVisits);
    if (viewsEl) viewsEl.textContent = vaMsg('pageOpens', { n: state.totalPageViews });
    if (todayEl) todayEl.textContent = String(Number(todayStats.visits) || 0);
    if (todayViewsEl) todayViewsEl.textContent = vaMsg('pageViews', { n: Number(todayStats.views) || 0 });
    if (yesterdayEl) yesterdayEl.textContent = String(Number(yesterdayStats.visits) || 0);
    if (mobileEl) mobileEl.textContent = String((Number(state.devices.Mobile) || 0) + (Number(state.devices.Tablet) || 0));
    if (desktopEl) desktopEl.textContent = String(Number(state.devices.Desktop) || 0);

    if (breakdownEl) {
      const langNames = { ur: 'اردو', ar: 'العربية', en: 'English', hi: 'हिंदी', ne: 'नेपाली' };
      const topRegions = Object.entries(state.regions || {})
        .filter(([, v]) => Number(v) > 0)
        .sort((a, b) => Number(b[1]) - Number(a[1]))
        .slice(0, 4)
        .map(([k, v]) => `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold">${escapeHtml(k)}: <strong class="font-latin-num">${v}</strong></span>`)
        .join('');
      const langChips = Object.entries(state.languages || {})
        .filter(([, v]) => Number(v) > 0)
        .sort((a, b) => Number(b[1]) - Number(a[1]))
        .map(([k, v]) => `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-950 border border-amber-200 text-xs font-semibold">${escapeHtml(langNames[k] || k)}: <strong class="font-latin-num">${v}</strong></span>`)
        .join('');
      breakdownEl.innerHTML = (topRegions || langChips)
        ? `<div class="flex flex-wrap gap-1.5">${topRegions}${langChips}</div>`
        : '';
    }

    const updatedEl = document.getElementById('visitorsLastUpdatedMeta');
    if (updatedEl) {
      updatedEl.textContent = state.updatedAt
        ? vaMsg('lastUpdated', { t: new Date(state.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) })
        : '';
    }
  }

  async function refreshVisitorAnalytics(silent = false) {
    const cloud = window.MIB_SUPABASE;
    if (cloud && typeof cloud.fetchCollection === 'function') {
      const fresh = await cloud.fetchCollection(STORAGE_KEY);
      if (fresh) {
        const norm = normalizeAnalyticsState(fresh);
        saveLocalAnalytics(norm);
        renderVisitorAnalyticsUI(norm);
        if (!silent && typeof showToast === 'function') {
          showToast('لائیو وزیٹر رپورٹ اپڈیٹ ہو گئی! 📊');
        }
        return norm;
      }
    }
    const local = loadCachedAnalytics();
    renderVisitorAnalyticsUI(local);
    return local;
  }

  async function resetVisitorAnalyticsStats({ skipConfirm = false } = {}) {
    if (!skipConfirm && typeof confirm === 'function') {
      if (!confirm('کیا آپ تمام وزیٹر اعداد و شمار صفر (Reset) کرنا چاہتے ہیں؟')) return false;
    }

    const nowMs = Date.now();
    const clean = getEmptyAnalyticsState(nowMs);
    saveLocalAnalytics(clean);
    try {
      localStorage.setItem(RESET_SEEN_KEY, String(nowMs));
      localStorage.removeItem(VISITOR_SEEN_KEY);
      localStorage.removeItem(VISIT_DAY_KEY);
      sessionStorage.removeItem(VIEW_COUNTED_KEY);
    } catch (e) {}

    const cloud = window.MIB_SUPABASE;
    if (cloud && typeof cloud.saveCollection === 'function') {
      await cloud.saveCollection(STORAGE_KEY, clean, { allowEmpty: true });
    }
    renderVisitorAnalyticsUI(clean);
    return true;
  }

  function startHeartbeatLoop() {
    if (heartbeatTimer || isNonProductionOrBot()) return;
    heartbeatTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        syncSessionUpdate({ autoTrack: false });
      }
    }, HEARTBEAT_MS);
  }

  function bootVisitorAnalytics() {
    if (bootDone) return;
    bootDone = true;

    renderVisitorAnalyticsUI(loadCachedAnalytics());
    if (isNonProductionOrBot()) return;

    window.addEventListener('cookie-consent', function (e) {
      if (e && e.detail && e.detail.analytics && !heartbeatTimer) {
        syncSessionUpdate({ autoTrack: true });
        startHeartbeatLoop();
      }
    });

    if (!hasAnalyticsConsent()) return;

    let attempts = 0;
    const tryInit = () => {
      const cloud = window.MIB_SUPABASE;
      if (cloud && typeof cloud.isInitialized === 'function' && cloud.isInitialized()) {
        syncSessionUpdate({ autoTrack: true });
        startHeartbeatLoop();
        return;
      }
      attempts += 1;
      if (attempts < 12) {
        setTimeout(tryInit, 400);
      }
    };

    tryInit();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootVisitorAnalytics);
  } else {
    bootVisitorAnalytics();
  }

  window.MIB_ANALYTICS = {
    trackVisit: () => syncSessionUpdate({ autoTrack: false, countPageView: true }),
    trackLanguageChange: (lang) => syncSessionUpdate({ autoTrack: false, lang }),
    refresh: refreshVisitorAnalytics,
    reset: resetVisitorAnalyticsStats,
    render: renderVisitorAnalyticsUI,
    getState: loadCachedAnalytics,
    pruneActiveSessions,
    getUniqueActiveCount,
    formatRelativeTimeUrdu
  };
  window.renderVisitorAnalyticsUI = renderVisitorAnalyticsUI;
  window.refreshVisitorAnalytics = refreshVisitorAnalytics;
  window.resetVisitorAnalyticsStats = resetVisitorAnalyticsStats;
})(typeof window !== 'undefined' ? window : globalThis);
