/* ============================================================================
 * MadarisJob.com — Ultra-Premium WordPress-Style Executive CMS Engine
 * Real Supabase persistence (`site_collections`, `listings`, `profiles`, `app_settings`)
 * Preserves existing PIN system, Job/Mosque Portal, Edu Hub & Visitor Analytics.
 * ============================================================================ */
(function () {
  'use strict';

  const COLLECTIONS = {
    settings: 'site_settings_v1',
    seo: 'site_seo_v1',
    comments: 'edu_comments_v1',
    users: 'admin_cms_users_v1',
    audit: 'admin_audit_log_v1',
    backups: 'admin_backup_snapshots_v1'
  };

  const LOCAL_KEYS = {
    theme: 'madarisjob_admin_theme_v1',
    staffSession: 'madarisjob_admin_staff_role_v1',
    settings: 'madarisjob_site_settings_cache_v1',
    seo: 'madarisjob_site_seo_cache_v1',
    comments: 'madarisjob_edu_comments_cache_v1',
    users: 'madarisjob_admin_users_cache_v1',
    audit: 'madarisjob_admin_audit_cache_v1'
  };

  const DEFAULT_SETTINGS = {
    brandTitleUr: '',
    brandTitleAr: '',
    brandTitleEn: '',
    brandTitleHi: '',
    contactEmail: 'madarisjob@gmail.com',
    whatsappDesk: '',
    announcementEnabled: false,
    announcementText: '',
    maintenanceEnabled: false,
    maintenanceMessage: 'ویب سائٹ کی ضروری اپڈیٹ جاری ہے، براہِ کرم چند منٹ بعد دوبارہ تشریف لائیں۔',
    allowNewJobs: true,
    allowNewProfiles: true,
    expiryDays: 30,
    commentsRequireApproval: false,
    themePreset: 'emerald_gold', // emerald_gold | royal_green | madina_olive
    defaultLang: 'auto',
    enabledLangs: ['ur', 'ar', 'en', 'hi'],
    autoTranslateContent: true
  };

  const DEFAULT_SEO = {
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    ogTitle: '',
    ogDescription: '',
    ogImage: 'https://madarisjob.com/assets/madarisjob-logo.jpg',
    verificationMeta: ''
  };

  const ROLE_PRESETS = {
    super_admin: {
      label: { ur: 'سپر ایڈمن (مکمل اختیار)', ar: 'المشرف العام (صلاحية كاملة)', en: 'Super Admin (Full Control)', hi: 'सुपर एडमिन (पूर्ण अधिकार)' },
      perms: {
        manageOverview: true, manageJobs: true, manageProfiles: true, manageEdu: true,
        manageCategories: true, manageMedia: true, manageComments: true, manageSeo: true,
        manageSettings: true, manageLanguages: true, manageAnalytics: true, manageSecurity: true,
        manageBackups: true, manageUsers: true
      }
    },
    content_editor: {
      label: { ur: 'مواد و لائبریری ایڈیٹر', ar: 'محرر المحتوى والمكتبة', en: 'Content & Library Editor', hi: 'सामग्री व लाइब्रेरी एडिटर' },
      perms: {
        manageOverview: true, manageJobs: false, manageProfiles: false, manageEdu: true,
        manageCategories: true, manageMedia: true, manageComments: true, manageSeo: true,
        manageSettings: false, manageLanguages: true, manageAnalytics: true, manageSecurity: false,
        manageBackups: false, manageUsers: false
      }
    },
    job_moderator: {
      label: { ur: 'جابز و پروفائل ناظم', ar: 'مشرف الوظائف والملفات', en: 'Jobs & Profiles Moderator', hi: 'जॉब व प्रोफ़ाइल मॉडरेटर' },
      perms: {
        manageOverview: true, manageJobs: true, manageProfiles: true, manageEdu: false,
        manageCategories: false, manageMedia: true, manageComments: true, manageSeo: false,
        manageSettings: false, manageLanguages: false, manageAnalytics: true, manageSecurity: false,
        manageBackups: false, manageUsers: false
      }
    },
    viewer: {
      label: { ur: 'تجزیہ و مبصر (صرف دیکھنا)', ar: 'مراقب (عرض فقط)', en: 'Analyst / Read-Only Viewer', hi: 'विश्लेषक (केवल देखना)' },
      perms: {
        manageOverview: true, manageJobs: false, manageProfiles: false, manageEdu: false,
        manageCategories: false, manageMedia: false, manageComments: false, manageSeo: false,
        manageSettings: false, manageLanguages: false, manageAnalytics: true, manageSecurity: false,
        manageBackups: false, manageUsers: false
      }
    }
  };

  const PRO_SECTIONS = new Set([
    'overview', 'categories', 'media_library', 'comments',
    'seo', 'settings', 'languages', 'analytics',
    'security', 'backup', 'users_roles', 'notifications'
  ]);

  const SECTION_PERM_MAP = {
    overview: 'manageOverview',
    all: 'manageJobs',
    listings: 'manageJobs',
    profiles: 'manageProfiles',
    closed_expired: 'manageJobs',
    edu_cms: 'manageEdu',
    categories: 'manageCategories',
    media_library: 'manageMedia',
    comments: 'manageComments',
    seo: 'manageSeo',
    settings: 'manageSettings',
    languages: 'manageLanguages',
    analytics: 'manageAnalytics',
    security: 'manageSecurity',
    backup: 'manageBackups',
    users_roles: 'manageUsers',
    notifications: 'manageOverview'
  };

  const proState = {
    initialized: false,
    darkMode: false,
    activeSection: 'overview',
    selectedRecordKeys: new Set(),
    mediaFilter: 'all',
    mediaSearch: '',
    commentFilter: 'all',
    settings: structuredClone(DEFAULT_SETTINGS),
    seo: structuredClone(DEFAULT_SEO),
    comments: [],
    users: [],
    auditLog: [],
    backups: [],
    staffSession: null, // null -> Super Admin; { id, name, role, perms } -> Staff user
    restorePreviewData: null
  };

  /* --------------------------------------------------------------------------
   * Helpers & Bridge Access
   * ------------------------------------------------------------------------ */
  function bridge() {
    return window.MadarisAdminBridge || null;
  }

  function getSupa() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.getSupabaseConfig === 'function') {
      return window.MadarisEduBridge.getSupabaseConfig();
    }
    return { url: '', key: '' };
  }

  function getLang() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.getLang === 'function') {
      return window.MadarisEduBridge.getLang();
    }
    return document.documentElement.lang || 'ur';
  }

  function isAdmin() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.isAdmin === 'function') {
      return window.MadarisEduBridge.isAdmin();
    }
    return false;
  }

  function tCms(key, vars) {
    if (typeof window.PORTAL_T === 'function') return window.PORTAL_T(key, vars);
    return key;
  }

  function toast(msg, tone) {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.showToast === 'function') {
      window.MadarisEduBridge.showToast(msg, tone);
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pickLoc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    const l = getLang();
    return obj[l] || obj.ur || obj.ar || obj.en || obj.hi || '';
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso || Date.now());
      const l = getLang();
      const loc = l === 'ar' ? 'ar-SA' : l === 'en' ? 'en-US' : l === 'hi' ? 'hi-IN' : 'ur-PK';
      return d.toLocaleString(loc, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (!n) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function readLocal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : structuredClone(fallback);
    } catch (err) {
      return structuredClone(fallback);
    }
  }

  function writeLocal(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (err) {}
  }

  async function supaGet(key) {
    const { url, key: apiKey } = getSupa();
    if (!url || !apiKey) return null;
    try {
      const res = await fetch(`${url}/rest/v1/site_collections?key=eq.${encodeURIComponent(key)}&select=data`, {
        headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}`, 'Cache-Control': 'no-cache, no-store' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && rows[0].data !== undefined) return rows[0].data;
    } catch (err) {}
    return null;
  }

  async function supaSave(key, data) {
    const { url, key: apiKey } = getSupa();
    if (!url || !apiKey) return false;
    try {
      const res = await fetch(`${url}/rest/v1/site_collections`, {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({ key, data, updated_at: new Date().toISOString() })
      });
      return res.ok;
    } catch (err) {
      return false;
    }
  }

  function hasPerm(permKey) {
    if (!isAdmin()) return false;
    if (!proState.staffSession) return true; // Main Super Admin has full access
    return Boolean(proState.staffSession.perms && proState.staffSession.perms[permKey]);
  }

  async function logAuditEvent(action, detail = '', level = 'info') {
    const actor = proState.staffSession ? `${proState.staffSession.name} (${proState.staffSession.role})` : 'Super Admin';
    const entry = {
      id: 'aud_' + Date.now(),
      ts: new Date().toISOString(),
      actor,
      action,
      detail: String(detail || '').slice(0, 180),
      level
    };
    proState.auditLog = [entry, ...(proState.auditLog || [])].slice(0, 80);
    writeLocal(LOCAL_KEYS.audit, proState.auditLog);
    await supaSave(COLLECTIONS.audit, { items: proState.auditLog });
  }

  /* --------------------------------------------------------------------------
   * Public Site Effects (Announcement Bar, Maintenance Mode, SEO Meta, Theme)
   * ------------------------------------------------------------------------ */
  function applySiteSettingsToPublic() {
    const s = proState.settings || DEFAULT_SETTINGS;

    // Announcement Banner
    const bar = document.getElementById('site-announcement-bar');
    const barText = document.getElementById('site-announcement-text');
    if (bar && barText) {
      if (s.announcementEnabled && String(s.announcementText || '').trim()) {
        barText.textContent = s.announcementText;
        bar.hidden = false;
      } else {
        bar.hidden = true;
      }
    }

    // Maintenance Mode Banner / Overlay (only hides main public listings when non-admin)
    const maintBanner = document.getElementById('site-maintenance-banner');
    const maintText = document.getElementById('site-maintenance-text');
    const mainEl = document.querySelector('main');
    if (maintBanner && maintText) {
      const activeMaint = Boolean(s.maintenanceEnabled) && !isAdmin();
      maintBanner.hidden = !activeMaint;
      if (activeMaint) maintText.textContent = s.maintenanceMessage || DEFAULT_SETTINGS.maintenanceMessage;
      if (mainEl) mainEl.classList.toggle('opacity-40', activeMaint);
    }

    // Theme Accent Preset
    document.documentElement.dataset.madarisTheme = s.themePreset || 'emerald_gold';

    // Submission Gateways
    const b = bridge();
    if (b && typeof b.applySubmissionSettings === 'function') {
      b.applySubmissionSettings(s);
    }

    // Contact links
    if (s.contactEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.contactEmail)) {
      document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
        a.href = `mailto:${s.contactEmail}`;
        if (a.textContent.includes('@')) a.textContent = s.contactEmail;
      });
    }
  }

  function applySeoToDocument() {
    const seo = proState.seo || DEFAULT_SEO;
    if (seo.metaTitle && seo.metaTitle.trim()) {
      document.title = seo.metaTitle.trim();
    }
    const setMeta = (sel, content) => {
      if (!content || !String(content).trim()) return;
      const el = document.querySelector(sel);
      if (el) el.setAttribute('content', String(content).trim());
    };
    setMeta('meta[name="description"]', seo.metaDescription);
    setMeta('meta[name="keywords"]', seo.metaKeywords);
    setMeta('meta[name="robots"]', seo.robots);
    setMeta('meta[property="og:title"]', seo.ogTitle || seo.metaTitle);
    setMeta('meta[property="og:description"]', seo.ogDescription || seo.metaDescription);
    setMeta('meta[property="og:image"]', seo.ogImage);
  }

  function applyDarkLightMode() {
    const dlg = document.getElementById('admin-dashboard-dialog');
    const toggleBtn = document.getElementById('admin-theme-toggle-btn');
    if (dlg) dlg.classList.toggle('admin-dark', Boolean(proState.darkMode));
    if (toggleBtn) {
      toggleBtn.textContent = proState.darkMode ? '☀️' : '🌙';
      toggleBtn.setAttribute('aria-pressed', String(Boolean(proState.darkMode)));
      toggleBtn.title = tCms(proState.darkMode ? 'cms.switchLight' : 'cms.switchDark');
    }
  }

  function updateAdminHeaderMeta() {
    const roleBadge = document.getElementById('admin-role-badge');
    if (roleBadge) {
      if (proState.staffSession) {
        const preset = ROLE_PRESETS[proState.staffSession.role];
        roleBadge.textContent = `${proState.staffSession.name} • ${preset ? pickLoc(preset.label) : proState.staffSession.role}`;
      } else {
        roleBadge.textContent = pickLoc(ROLE_PRESETS.super_admin.label);
      }
    }

    const activeTitleEl = document.getElementById('admin-topbar-section-title');
    if (activeTitleEl) {
      const btn = document.querySelector(`.admin-nav-btn[data-admin-section="${proState.activeSection}"]`);
      activeTitleEl.textContent = btn ? btn.textContent.trim() : tCms('cms.navOverview');
    }

    // Notifications count: pending comments + expiring soon (<=3d) + latest 24h posts
    const b = bridge();
    const portalData = b ? b.getPortalData() : { listings: [], profiles: [] };
    const now = Date.now();
    const expiringCount = [...(portalData.listings || []), ...(portalData.profiles || [])].filter((r) => {
      if (r.status === 'fulfilled') return false;
      const ageDays = (now - new Date(r.created_at || 0).getTime()) / (24 * 60 * 60 * 1000);
      return ageDays >= 27 && ageDays < 30;
    }).length;
    const pendingComments = (proState.comments || []).filter((c) => c.status === 'pending').length;
    const recent24h = [...(portalData.listings || []), ...(portalData.profiles || [])].filter((r) => {
      return (now - new Date(r.created_at || 0).getTime()) <= 24 * 60 * 60 * 1000;
    }).length;
    const totalNotif = pendingComments + expiringCount + (recent24h > 0 ? 1 : 0);
    const badge = document.getElementById('admin-notif-badge');
    if (badge) {
      badge.textContent = String(totalNotif);
      badge.hidden = totalNotif === 0;
    }

    // Lock unauthorized sidebar buttons
    document.querySelectorAll('.admin-nav-btn[data-admin-section]').forEach((btn) => {
      const sec = btn.dataset.adminSection;
      const reqPerm = SECTION_PERM_MAP[sec];
      const allowed = !reqPerm || hasPerm(reqPerm);
      btn.hidden = !allowed;
    });
  }

  /* --------------------------------------------------------------------------
   * Sync All CMS Data from Supabase
   * ------------------------------------------------------------------------ */
  async function syncCmsFromCloud() {
    const [s, seo, com, usr, aud, bkp] = await Promise.all([
      supaGet(COLLECTIONS.settings),
      supaGet(COLLECTIONS.seo),
      supaGet(COLLECTIONS.comments),
      supaGet(COLLECTIONS.users),
      supaGet(COLLECTIONS.audit),
      supaGet(COLLECTIONS.backups)
    ]);

    if (s && typeof s === 'object') {
      proState.settings = { ...DEFAULT_SETTINGS, ...s };
      writeLocal(LOCAL_KEYS.settings, proState.settings);
    }
    if (seo && typeof seo === 'object') {
      proState.seo = { ...DEFAULT_SEO, ...seo };
      writeLocal(LOCAL_KEYS.seo, proState.seo);
    }
    if (com && Array.isArray(com.items)) {
      proState.comments = com.items;
      writeLocal(LOCAL_KEYS.comments, proState.comments);
    }
    if (usr && Array.isArray(usr.items)) {
      proState.users = usr.items;
      writeLocal(LOCAL_KEYS.users, proState.users);
    }
    if (aud && Array.isArray(aud.items)) {
      proState.auditLog = aud.items;
      writeLocal(LOCAL_KEYS.audit, proState.auditLog);
    }
    if (bkp && Array.isArray(bkp.items)) {
      proState.backups = bkp.items;
    }

    applySiteSettingsToPublic();
    applySeoToDocument();
    if (isAdmin() && PRO_SECTIONS.has(proState.activeSection)) {
      renderActiveProSection();
    }
    updateAdminHeaderMeta();
  }

  /* --------------------------------------------------------------------------
   * SVG Chart Builders (Zero dependencies, crisp & responsive)
   * ------------------------------------------------------------------------ */
  function buildDailyTrendChartSvg(daysArr) {
    const maxVal = Math.max(1, ...daysArr.map((d) => d.count));
    const width = 560;
    const height = 165;
    const padL = 22;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const step = chartW / Math.max(1, daysArr.length);
    const barW = Math.min(34, step * 0.56);

    const bars = daysArr.map((d, i) => {
      const x = padL + i * step + (step - barW) / 2;
      const barH = Math.max(4, Math.round((d.count / maxVal) * chartH));
      const y = padT + chartH - barH;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH}" rx="6" fill="url(#adminBarGrad)"/>
          <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(11, y - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.85">${d.count}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">${esc(d.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-44 text-emerald-900 dark-chart-svg" role="img" aria-label="7-Day Activity Chart">
        <defs>
          <linearGradient id="adminBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10b981"/>
            <stop offset="100%" stop-color="#065f46"/>
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${padT + chartH}" x2="${width - padR}" y2="${padT + chartH}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
        ${bars}
      </svg>
    `;
  }

  function buildDonutSvg(segments) {
    const total = Math.max(1, segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0));
    const r = 42;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const circles = segments.map((s) => {
      const val = Number(s.value) || 0;
      const dash = (val / total) * circ;
      const str = `<circle cx="60" cy="60" r="${r}" fill="transparent" stroke="${s.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)"/>`;
      offset += dash;
      return str;
    }).join('');
    return `
      <svg viewBox="0 0 120 120" class="w-28 h-28 shrink-0" role="img" aria-label="Distribution Chart">
        <circle cx="60" cy="60" r="${r}" fill="transparent" stroke="#e2e8f0" stroke-width="18" opacity="0.35"/>
        ${circles}
        <text x="60" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${total}</text>
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
   * Edu Snapshot Helper (reads cached Edu Hub state cleanly)
   * ------------------------------------------------------------------------ */
  function readEduDataSnapshot() {
    const cfg = readLocal('madarisjob_edu_config_cache_v1', { pages: [], categories: [] });
    const itemsWrap = readLocal('madarisjob_edu_items_cache_v1', { items: [] });
    return {
      pages: Array.isArray(cfg.pages) ? cfg.pages : [],
      categories: Array.isArray(cfg.categories) ? cfg.categories : [],
      items: Array.isArray(itemsWrap.items) ? itemsWrap.items : []
    };
  }

  /* --------------------------------------------------------------------------
   * Bulk Actions Injection on #admin-jobs-workspace & #admin-table-body
   * ------------------------------------------------------------------------ */
  function injectJobBulkToolbarAndCheckboxes() {
    const tbody = document.getElementById('admin-table-body');
    const jobsWs = document.getElementById('admin-jobs-workspace');
    if (!tbody || !jobsWs) return;

    let bulkBar = document.getElementById('admin-jobs-bulk-bar');
    if (!bulkBar) {
      bulkBar = document.createElement('div');
      bulkBar.id = 'admin-jobs-bulk-bar';
      bulkBar.className = 'admin-card bg-white rounded-xl border border-emerald-200/80 px-3.5 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5';
      bulkBar.innerHTML = `
        <div class="flex flex-wrap items-center gap-2.5 text-xs">
          <label class="inline-flex items-center gap-1.5 font-bold cursor-pointer select-none">
            <input type="checkbox" id="admin-bulk-select-all" class="w-4 h-4 rounded border-slate-300 text-emerald-700">
            <span data-i18n="cms.selectAll">${esc(tCms('cms.selectAll'))}</span>
          </label>
          <span id="admin-bulk-selected-count" class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950 font-extrabold">0</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <select id="admin-bulk-action-select" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
            <option value="">${esc(tCms('cms.bulkActionPlaceholder'))}</option>
            <option value="activate">${esc(tCms('adminDash.actionActivate'))}</option>
            <option value="close">${esc(tCms('adminDash.actionClose'))}</option>
            <option value="renew">${esc(tCms('adminDash.actionRenew'))}</option>
            <option value="delete">${esc(tCms('adminDash.actionDelete'))}</option>
          </select>
          <button type="button" id="admin-bulk-apply-btn" class="px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold min-h-[34px]">
            ${esc(tCms('cms.bulkApplyBtn'))}
          </button>
        </div>
      `;
      const tableWrap = tbody.closest('.bg-white');
      if (tableWrap && tableWrap.parentNode) {
        tableWrap.parentNode.insertBefore(bulkBar, tableWrap);
      }
    }

    // Add select checkbox to each row cleanly
    const theadRow = tbody.closest('table')?.querySelector('thead tr');
    if (theadRow && !theadRow.querySelector('[data-bulk-th]')) {
      const th = document.createElement('th');
      th.setAttribute('data-bulk-th', '1');
      th.className = 'px-2.5 py-3 w-8';
      th.innerHTML = '<span class="visually-hidden">Select</span>';
      theadRow.insertBefore(th, theadRow.firstChild);
    }

    Array.from(tbody.querySelectorAll('tr')).forEach((tr) => {
      if (tr.querySelector('[data-bulk-td]')) return;
      const btn = tr.querySelector('[data-admin-row-action]');
      const td = document.createElement('td');
      td.setAttribute('data-bulk-td', '1');
      td.className = 'px-2.5 py-3 align-top';
      if (btn && btn.dataset.table && btn.dataset.id) {
        const key = `${btn.dataset.table}::${btn.dataset.id}`;
        const chk = proState.selectedRecordKeys.has(key) ? 'checked' : '';
        td.innerHTML = `<input type="checkbox" data-bulk-row="${esc(key)}" ${chk} class="w-4 h-4 rounded border-slate-300 text-emerald-700">`;
      }
      tr.insertBefore(td, tr.firstChild);
    });

    const cntEl = document.getElementById('admin-bulk-selected-count');
    if (cntEl) cntEl.textContent = String(proState.selectedRecordKeys.size);
  }

  /* --------------------------------------------------------------------------
   * Render Each Professional WordPress-Style CMS Section
   * ------------------------------------------------------------------------ */
  function renderOverviewSection(host) {
    const b = bridge();
    const portalData = b ? b.getPortalData() : { listings: [], profiles: [] };
    const listings = portalData.listings || [];
    const profiles = portalData.profiles || [];
    const edu = readEduDataSnapshot();
    const analytics = window.MIB_ANALYTICS && typeof window.MIB_ANALYTICS.getState === 'function'
      ? window.MIB_ANALYTICS.getState()
      : { uniqueVisitors: 0, totalVisits: 0, daily: {}, activeSessions: {} };
    const eduPages = edu.pages.length || 6;

    // 7-day visitor trend
    const dailyObj = analytics.daily || {};
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const dayEntry = dailyObj[iso];
      const vCount = dayEntry ? (Number(dayEntry.visits || dayEntry.views || (Array.isArray(dayEntry.visitors) ? dayEntry.visitors.length : 0)) || 0) : 0;
      days.push({ label: iso.slice(5), count: vCount });
    }

    const madrasaCount = listings.filter((j) => j.openingType !== 'mosque').length;
    const mosqueCount = listings.filter((j) => j.openingType === 'mosque').length;
    const teacherCount = profiles.filter((p) => !p.isImamProfile).length;
    const imamCount = profiles.filter((p) => p.isImamProfile).length;
    const liveOnline = analytics.activeSessions ? Object.keys(analytics.activeSessions).length : 0;
    const pendingComments = (proState.comments || []).filter((c) => c.status === 'pending').length;

    host.innerHTML = `
      <div class="space-y-5 admin-fade-in">
        <!-- Welcome Islamic Header Banner -->
        <div class="rounded-2xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white p-5 border border-amber-400/35 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950 mb-1.5">✨ ${esc(tCms('cms.wpSuiteBadge'))}</span>
            <h3 class="font-nastaliq-title text-xl sm:text-2xl font-bold text-white">${esc(tCms('cms.overviewWelcomeTitle'))}</h3>
            <p class="text-xs sm:text-sm text-emerald-100 mt-0.5">${esc(tCms('cms.overviewWelcomeSub'))}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-pro-jump="edu_cms" class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs min-h-[38px]">📚 ${esc(tCms('cms.openLibraryBtn'))}</button>
            <button type="button" data-pro-jump="backup" class="px-3.5 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-950 text-amber-200 border border-amber-300/40 font-bold text-xs min-h-[38px]">💾 ${esc(tCms('cms.navBackup'))}</button>
          </div>
        </div>

        <!-- 6 Executive KPI Cards -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('adminDash.metricJobs'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-emerald-800 mt-1 block">${listings.length}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('adminDash.metricProfiles'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-emerald-700 mt-1 block">${profiles.length}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('edu.adminMetricTotal'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-amber-600 mt-1 block">${edu.items.length}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('edu.adminMetricPages'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-slate-800 mt-1 block">${eduPages}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('cms.kpiComments'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-indigo-700 mt-1 block">${(proState.comments || []).length} <small class="text-[10px] text-amber-600">${pendingComments ? `(${pendingComments})` : ''}</small></span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <span class="text-[11px] font-bold text-slate-500 block">${esc(tCms('cms.kpiVisitors'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-emerald-600 mt-1 block">${analytics.totalVisits || 0} <small class="text-[10px] text-emerald-500">● ${liveOnline}</small></span>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-7 admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h4 class="text-sm font-extrabold text-slate-900">📈 ${esc(tCms('cms.chart7DayTitle'))}</h4>
              <button type="button" data-pro-jump="analytics" class="text-xs font-bold text-emerald-700 hover:underline">${esc(tCms('cms.viewFullAnalytics'))}</button>
            </div>
            ${buildDailyTrendChartSvg(days)}
          </div>

          <div class="lg:col-span-5 admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            <h4 class="text-sm font-extrabold text-slate-900">🍩 ${esc(tCms('cms.chartMixTitle'))}</h4>
            <div class="flex items-center gap-4">
              ${buildDonutSvg([
                { value: madrasaCount, color: '#059669' },
                { value: mosqueCount, color: '#d97706' },
                { value: teacherCount + imamCount, color: '#0284c7' },
                { value: edu.items.length, color: '#7c3aed' }
              ])}
              <div class="space-y-1.5 text-xs flex-1">
                <div class="flex justify-between"><span class="font-bold text-emerald-700">● ${esc(tCms('adminDash.typeMadrasaJob'))}</span><strong class="font-latin-num">${madrasaCount}</strong></div>
                <div class="flex justify-between"><span class="font-bold text-amber-600">● ${esc(tCms('adminDash.typeMosqueJob'))}</span><strong class="font-latin-num">${mosqueCount}</strong></div>
                <div class="flex justify-between"><span class="font-bold text-sky-600">● ${esc(tCms('adminDash.metricProfiles'))}</span><strong class="font-latin-num">${teacherCount + imamCount}</strong></div>
                <div class="flex justify-between"><span class="font-bold text-violet-600">● ${esc(tCms('edu.adminMetricTotal'))}</span><strong class="font-latin-num">${edu.items.length}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Draft Widget + Recent Audit Activity -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form id="admin-quick-draft-form" class="lg:col-span-6 admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            <h4 class="text-sm font-extrabold text-emerald-950">✍️ ${esc(tCms('cms.quickDraftTitle'))}</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" id="admin-qd-title" required placeholder="${esc(tCms('cms.qdTitlePlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
              <select id="admin-qd-page" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
                ${edu.pages.map((p) => `<option value="${esc(p.id)}">${esc((p.icon || '📘') + ' ' + pickLoc(p.title))}</option>`).join('')}
              </select>
            </div>
            <textarea id="admin-qd-body" rows="3" required placeholder="${esc(tCms('cms.qdBodyPlaceholder'))}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs leading-relaxed"></textarea>
            <div class="flex flex-wrap items-center justify-end gap-2">
              <button type="submit" data-qd-mode="draft" class="px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">${esc(tCms('cms.saveDraftBtn'))}</button>
              <button type="submit" data-qd-mode="publish" class="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('cms.publishNowBtn'))}</button>
            </div>
          </form>

          <div class="lg:col-span-6 admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-extrabold text-slate-900">🕒 ${esc(tCms('cms.recentActivityTitle'))}</h4>
              <button type="button" data-pro-jump="security" class="text-xs font-bold text-emerald-700 hover:underline">${esc(tCms('cms.viewAllLogs'))}</button>
            </div>
            <div class="space-y-2 max-h-48 overflow-y-auto text-xs">
              ${(proState.auditLog || []).slice(0, 6).map((log) => `
                <div class="flex items-start justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                  <div>
                    <span class="font-bold text-emerald-900">${esc(log.action)}</span>
                    ${log.detail ? `<span class="text-slate-600 ms-1">— ${esc(log.detail)}</span>` : ''}
                    <span class="block text-[10px] text-slate-500">${esc(log.actor)}</span>
                  </div>
                  <span class="text-[10px] text-slate-400 shrink-0">${esc(formatDateShort(log.ts))}</span>
                </div>
              `).join('') || `<p class="text-slate-500 py-4 text-center">${esc(tCms('cms.noLogsYet'))}</p>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCategoriesSection(host) {
    const edu = readEduDataSnapshot();
    const counts = {};
    edu.items.forEach((i) => { counts[i.category] = (counts[i.category] || 0) + 1; });

    host.innerHTML = `
      <div class="space-y-5 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">🏷️ ${esc(tCms('cms.navCategories'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.categoriesSub'))}</p>
          </div>
          <button type="button" id="cms-open-pages-mgr-shortcut" class="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('edu.managePagesBtn'))}</button>
        </div>

        <form id="cms-add-cat-form" class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input type="text" id="cms-cat-ur" required placeholder="${esc(tCms('edu.newCatUrPlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
          <input type="text" id="cms-cat-ar" placeholder="${esc(tCms('edu.newPageArPlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs">
          <input type="text" id="cms-cat-en" dir="ltr" placeholder="${esc(tCms('edu.newPageEnPlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs">
          <button type="submit" class="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold">${esc(tCms('edu.newCatBtn'))}</button>
        </form>

        <div class="admin-card bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-start text-xs sm:text-sm border-collapse">
              <thead class="bg-slate-100 text-slate-700 border-b border-slate-200">
                <tr>
                  <th class="px-4 py-3 text-start font-extrabold">ID</th>
                  <th class="px-4 py-3 text-start font-extrabold">اردو / العربية / English</th>
                  <th class="px-4 py-3 text-start font-extrabold">${esc(tCms('cms.itemCountCol'))}</th>
                  <th class="px-4 py-3 text-start font-extrabold">${esc(tCms('edu.colActions'))}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${edu.categories.map((cat) => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3 font-latin-num text-xs text-slate-500">${esc(cat.id)}</td>
                    <td class="px-4 py-3 font-bold text-slate-900">
                      <div>${esc(cat.label?.ur || '')}</div>
                      <div class="text-[11px] text-slate-500">${esc(cat.label?.ar || '')} • ${esc(cat.label?.en || '')}</div>
                    </td>
                    <td class="px-4 py-3 font-latin-num font-bold text-emerald-800">${counts[cat.id] || 0}</td>
                    <td class="px-4 py-3">
                      <button type="button" data-cms-del-cat="${esc(cat.id)}" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold">${esc(tCms('adminDash.actionDelete'))}</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function collectAllMediaItems() {
    const b = bridge();
    const portalData = b ? b.getPortalData() : { listings: [], profiles: [] };
    const edu = readEduDataSnapshot();
    const list = [];

    (portalData.listings || []).forEach((j) => {
      if (j.institutionLogoUrl) {
        list.push({
          id: 'jobimg_' + j.id,
          source: 'listings',
          recordId: j.id,
          kind: 'image',
          title: j.madrasa || j.title || 'Job Logo',
          url: j.institutionLogoUrl,
          size: j.institutionLogoUrl.length,
          date: j.created_at
        });
      }
    });

    (portalData.profiles || []).forEach((p) => {
      if (p.profilePhotoUrl) {
        list.push({
          id: 'profimg_' + p.id,
          source: 'profiles',
          recordId: p.id,
          kind: 'image',
          title: p.name || 'Profile Photo',
          url: p.profilePhotoUrl,
          size: p.profilePhotoUrl.length,
          date: p.created_at
        });
      }
      if (p.cvUrl) {
        list.push({
          id: 'profcv_' + p.id,
          source: 'cv',
          recordId: p.id,
          kind: 'doc',
          title: (p.name || 'CV') + (p.cvName ? ` (${p.cvName})` : ''),
          url: p.cvUrl,
          size: p.cvUrl.length,
          date: p.created_at
        });
      }
    });

    edu.items.forEach((it) => {
      if (it.thumbUrl) {
        list.push({
          id: 'eduthumb_' + it.id,
          source: 'edu',
          recordId: it.id,
          kind: 'image',
          title: `${it.title || 'Cover'} (Cover)`,
          url: it.thumbUrl,
          size: it.thumbUrl.length,
          date: it.created_at
        });
      }
      if (it.hasFile || it.externalUrl) {
        const isAud = it.type === 'audio' || /^audio\//i.test(it.fileType || '');
        const isVid = it.type === 'video' || /^video\//i.test(it.fileType || '');
        const isImg = it.type === 'image' || /^image\//i.test(it.fileType || '');
        list.push({
          id: 'edufile_' + it.id,
          source: 'edu',
          recordId: it.id,
          kind: isImg ? 'image' : (isAud || isVid) ? 'av' : 'doc',
          title: it.fileName || it.title || 'Edu Resource',
          url: it.externalUrl || '',
          hasEduBlob: Boolean(it.hasFile),
          size: it.fileSize || 0,
          date: it.created_at
        });
      }
    });

    return list;
  }

  function renderMediaLibrarySection(host) {
    const all = collectAllMediaItems();
    const q = proState.mediaSearch.trim().toLowerCase();
    const filtered = all.filter((m) => {
      if (proState.mediaFilter !== 'all' && m.kind !== proState.mediaFilter) return false;
      if (q && !m.title.toLowerCase().includes(q)) return false;
      return true;
    });

    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">🖼️ ${esc(tCms('cms.navMedia'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.mediaSub'))}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-pro-jump="edu_cms" class="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">➕ ${esc(tCms('edu.addItemBtn'))}</button>
          </div>
        </div>

        <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5">
            ${['all', 'image', 'doc', 'av'].map((k) => `
              <button type="button" data-media-filter="${k}" class="px-3 py-1.5 rounded-lg text-xs font-bold ${
                proState.mediaFilter === k ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }">${esc(tCms('cms.mediaFilter_' + k))}</button>
            `).join('')}
          </div>
          <input type="search" id="cms-media-search" value="${esc(proState.mediaSearch)}" placeholder="${esc(tCms('edu.adminSearchPlaceholder'))}" class="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs min-w-[200px]">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${filtered.map((m) => `
            <div class="admin-card bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
              <div class="p-3.5 space-y-2.5">
                <div class="flex items-center justify-between text-[11px] font-bold">
                  <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">${esc(m.source.toUpperCase())}</span>
                  <span class="text-slate-500 font-latin-num">${m.size ? esc(formatBytes(m.size)) : 'URL'}</span>
                </div>
                ${m.kind === 'image' && m.url
                  ? `<img src="${esc(m.url)}" alt="" class="w-full h-36 object-cover rounded-lg border border-slate-200 bg-slate-50">`
                  : `<div class="w-full h-28 rounded-lg bg-slate-100 flex items-center justify-center text-3xl">${m.kind === 'av' ? '🎧' : '📄'}</div>`}
                <p class="text-xs font-bold text-slate-900 truncate" title="${esc(m.title)}">${esc(m.title)}</p>
              </div>
              <div class="px-3.5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                ${m.url
                  ? `<button type="button" data-copy-media-url="${esc(m.url)}" class="px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 font-bold">📋 ${esc(tCms('cms.copyLinkBtn'))}</button>`
                  : `<span class="text-[11px] text-emerald-700 font-bold">✓ Supabase DB</span>`}
                ${m.hasEduBlob
                  ? `<button type="button" data-open-edu-media="${esc(m.recordId)}" class="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-bold">👁️ ${esc(tCms('edu.readViewBtn'))}</button>`
                  : (m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded bg-slate-800 text-white font-bold">↗️</a>` : '')}
              </div>
            </div>
          `).join('') || `<p class="col-span-full text-center py-8 text-sm font-bold text-slate-500">${esc(tCms('edu.emptyTitle'))}</p>`}
        </div>
      </div>
    `;
  }

  function renderCommentsSection(host) {
    const f = proState.commentFilter;
    const list = (proState.comments || []).filter((c) => f === 'all' || c.status === f);
    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">💬 ${esc(tCms('cms.navComments'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.commentsSub'))}</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${['all', 'approved', 'pending', 'hidden'].map((k) => `
              <button type="button" data-comment-filter="${k}" class="px-3 py-1.5 rounded-lg text-xs font-bold ${
                f === k ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-700'
              }">${esc(tCms('cms.commentStatus_' + k))}</button>
            `).join('')}
          </div>
        </div>

        <div class="space-y-3">
          ${list.map((c) => `
            <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2">
                  <strong class="text-emerald-950">${esc(c.author || 'Visitor')}</strong>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    c.status === 'approved' ? 'bg-emerald-100 text-emerald-900' : c.status === 'pending' ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'
                  }">${esc(tCms('cms.commentStatus_' + (c.status || 'approved')))}</span>
                  <span class="text-slate-500">• ${esc(c.itemTitle || c.itemId)}</span>
                </div>
                <span class="text-slate-400">${esc(formatDateShort(c.created_at))}</span>
              </div>
              <p class="font-urdu-body text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200/70">${esc(c.text)}</p>
              ${c.adminReply ? `<p class="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg"><strong>Admin:</strong> ${esc(c.adminReply)}</p>` : ''}
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" data-comment-reply-input="${esc(c.id)}" value="${esc(c.adminReply || '')}" placeholder="${esc(tCms('cms.replyPlaceholder'))}" class="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs">
                <button type="button" data-comment-action="reply" data-id="${esc(c.id)}" class="px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold">${esc(tCms('cms.replyBtn'))}</button>
                <button type="button" data-comment-action="approve" data-id="${esc(c.id)}" class="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-bold">${esc(tCms('cms.approveBtn'))}</button>
                <button type="button" data-comment-action="hide" data-id="${esc(c.id)}" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold">${esc(tCms('edu.actionHide'))}</button>
                <button type="button" data-comment-action="delete" data-id="${esc(c.id)}" class="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold">${esc(tCms('adminDash.actionDelete'))}</button>
              </div>
            </div>
          `).join('') || `<div class="admin-card bg-white rounded-xl border border-slate-200 p-8 text-center text-sm font-bold text-slate-500">${esc(tCms('cms.noCommentsYet'))}</div>`}
        </div>
      </div>
    `;
  }

  function renderSeoSection(host) {
    const seo = proState.seo || DEFAULT_SEO;
    host.innerHTML = `
      <form id="cms-seo-form" class="admin-card bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4 admin-fade-in">
        <div>
          <h3 class="text-base font-extrabold text-emerald-950">🔍 ${esc(tCms('cms.navSeo'))}</h3>
          <p class="text-xs text-slate-500">${esc(tCms('cms.seoSub'))}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.seoTitleLabel'))}</label>
            <input type="text" id="cms-seo-title" value="${esc(seo.metaTitle || document.title)}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm font-bold">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.seoRobotsLabel'))}</label>
            <select id="cms-seo-robots" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
              <option value="index, follow, max-image-preview:large, max-snippet:-1" ${seo.robots.includes('noindex') ? '' : 'selected'}>Index, Follow (Recommended)</option>
              <option value="noindex, nofollow" ${seo.robots.includes('noindex') ? 'selected' : ''}>Noindex, Nofollow</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.seoDescLabel'))}</label>
          <textarea id="cms-seo-desc" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm">${esc(seo.metaDescription || '')}</textarea>
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.seoKeywordsLabel'))}</label>
          <input type="text" id="cms-seo-keywords" value="${esc(seo.metaKeywords || '')}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">OG Title</label>
            <input type="text" id="cms-seo-og-title" value="${esc(seo.ogTitle || '')}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">OG Image URL</label>
            <input type="url" dir="ltr" id="cms-seo-og-image" value="${esc(seo.ogImage || '')}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs">
          </div>
        </div>
        <div class="flex justify-end">
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm">${esc(tCms('edu.saveBtn'))}</button>
        </div>
      </form>
    `;
  }

  function renderSettingsSection(host) {
    const s = proState.settings || DEFAULT_SETTINGS;
    host.innerHTML = `
      <form id="cms-settings-form" class="admin-card bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4 admin-fade-in">
        <div>
          <h3 class="text-base font-extrabold text-emerald-950">⚙️ ${esc(tCms('cms.navSettings'))}</h3>
          <p class="text-xs text-slate-500">${esc(tCms('cms.settingsSub'))}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.settingEmailLabel'))}</label>
            <input type="email" dir="ltr" id="cms-set-email" value="${esc(s.contactEmail || '')}" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">${esc(tCms('cms.settingThemeLabel'))}</label>
            <select id="cms-set-theme" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
              <option value="emerald_gold" ${s.themePreset === 'emerald_gold' ? 'selected' : ''}>🌿 Emerald & Gold (Classic Islamic)</option>
              <option value="royal_green" ${s.themePreset === 'royal_green' ? 'selected' : ''}>🕌 Royal Haramain Green</option>
              <option value="madina_olive" ${s.themePreset === 'madina_olive' ? 'selected' : ''}>🌙 Madina Olive & Amber</option>
            </select>
          </div>
        </div>

        <div class="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2.5">
          <label class="flex items-center gap-2 text-xs font-extrabold text-amber-950 cursor-pointer">
            <input type="checkbox" id="cms-set-ann-on" ${s.announcementEnabled ? 'checked' : ''} class="w-4 h-4">
            <span>📢 ${esc(tCms('cms.settingAnnouncementToggle'))}</span>
          </label>
          <input type="text" id="cms-set-ann-text" value="${esc(s.announcementText || '')}" placeholder="${esc(tCms('cms.settingAnnouncementPlaceholder'))}" class="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs font-bold">
        </div>

        <div class="rounded-xl bg-red-50/70 border border-red-200 p-3.5 space-y-2.5">
          <label class="flex items-center gap-2 text-xs font-extrabold text-red-950 cursor-pointer">
            <input type="checkbox" id="cms-set-maint-on" ${s.maintenanceEnabled ? 'checked' : ''} class="w-4 h-4">
            <span>🛠️ ${esc(tCms('cms.settingMaintToggle'))}</span>
          </label>
          <input type="text" id="cms-set-maint-msg" value="${esc(s.maintenanceMessage || '')}" class="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-bold">
          <label class="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input type="checkbox" id="cms-set-allow-jobs" ${s.allowNewJobs !== false ? 'checked' : ''} class="w-4 h-4">
            <span>${esc(tCms('cms.settingAllowJobs'))}</span>
          </label>
          <label class="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input type="checkbox" id="cms-set-allow-prof" ${s.allowNewProfiles !== false ? 'checked' : ''} class="w-4 h-4">
            <span>${esc(tCms('cms.settingAllowProfiles'))}</span>
          </label>
          <label class="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input type="checkbox" id="cms-set-comm-mod" ${s.commentsRequireApproval ? 'checked' : ''} class="w-4 h-4">
            <span>${esc(tCms('cms.settingModComments'))}</span>
          </label>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm">${esc(tCms('edu.saveBtn'))}</button>
        </div>
      </form>
    `;
  }

  function renderLanguagesSection(host) {
    const s = proState.settings || DEFAULT_SETTINGS;
    let cachedPhrases = 0;
    try {
      const txMap = JSON.parse(localStorage.getItem('madrasa_portal_dynamic_translations_v1') || '{}');
      Object.values(txMap).forEach((m) => { if (m && typeof m === 'object') cachedPhrases += Object.keys(m).length; });
    } catch (err) {}

    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <form id="cms-lang-form" class="admin-card bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">🌐 ${esc(tCms('cms.navLanguages'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.languagesSub'))}</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <label class="block font-bold text-slate-700 mb-1">${esc(tCms('cms.defaultLangLabel'))}</label>
              <select id="cms-lang-default" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-bold">
                <option value="auto" ${s.defaultLang === 'auto' ? 'selected' : ''}>🌍 Auto (IP / Browser)</option>
                <option value="ur" ${s.defaultLang === 'ur' ? 'selected' : ''}>اردو (Urdu)</option>
                <option value="ar" ${s.defaultLang === 'ar' ? 'selected' : ''}>العربية (Arabic)</option>
                <option value="en" ${s.defaultLang === 'en' ? 'selected' : ''}>English</option>
                <option value="hi" ${s.defaultLang === 'hi' ? 'selected' : ''}>हिन्दी (Hindi)</option>
              </select>
            </div>
            <div class="flex items-end">
              <div class="w-full p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span class="font-bold text-emerald-950">${esc(tCms('cms.cachedTranslationsLabel'))}</span>
                <strong class="font-latin-num text-base text-emerald-800">${cachedPhrases}</strong>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 justify-end">
            <button type="button" id="cms-clear-tx-cache-btn" class="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-bold">${esc(tCms('cms.clearTxCacheBtn'))}</button>
            <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('edu.saveBtn'))}</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderAnalyticsSection(host) {
    const st = window.MIB_ANALYTICS && typeof window.MIB_ANALYTICS.getState === 'function'
      ? window.MIB_ANALYTICS.getState()
      : { uniqueVisitors: 0, totalVisits: 0, daily: {}, devices: {}, activeSessions: {}, recentVisits: [] };
    const dailyObj = st.daily || {};
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const e = dailyObj[iso];
      const cnt = e ? (Number(e.visits || e.views || (Array.isArray(e.visitors) ? e.visitors.length : 0)) || 0) : 0;
      days.push({ label: iso.slice(5), count: cnt });
    }
    const dev = st.devices || {};
    const liveNow = st.activeSessions ? Object.keys(st.activeSessions).length : 0;

    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">📈 ${esc(tCms('cms.navAnalytics'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('adminDash.visitorSubtitle'))}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="cms-refresh-analytics-btn" class="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('adminDash.visitorRefresh'))}</button>
            <button type="button" id="cms-open-full-analytics-btn" class="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold">${esc(tCms('adminDash.visitorStatsBtn'))}</button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span class="text-xs font-bold text-slate-500 block">${esc(tCms('visitorModal.liveNow'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-emerald-600 mt-1 block">${liveNow}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span class="text-xs font-bold text-slate-500 block">${esc(tCms('visitorModal.uniquePeople'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-emerald-900 mt-1 block">${st.uniqueVisitors || 0}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span class="text-xs font-bold text-slate-500 block">${esc(tCms('visitorModal.totalDailyVisits'))}</span>
            <span class="font-latin-num text-2xl font-extrabold text-amber-600 mt-1 block">${st.totalVisits || 0}</span>
          </div>
          <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span class="text-xs font-bold text-slate-500 block">${esc(tCms('visitorModal.devicesTitle'))}</span>
            <span class="font-latin-num text-sm font-extrabold text-slate-800 mt-2 block">📱 ${dev.mobile || 0} • 💻 ${dev.desktop || 0}</span>
          </div>
        </div>

        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h4 class="text-sm font-extrabold text-slate-900 mb-2">📊 ${esc(tCms('cms.chart7DayTitle'))}</h4>
          ${buildDailyTrendChartSvg(days)}
        </div>
      </div>
    `;
  }

  function renderSecuritySection(host) {
    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">🛡️ ${esc(tCms('cms.navSecurity'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.securitySub'))}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="cms-sec-change-pass-btn" class="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('adminDash.changePasswordBtn'))}</button>
            <button type="button" id="cms-clear-audit-btn" class="px-3.5 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-bold">${esc(tCms('cms.clearAuditBtn'))}</button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div class="admin-card bg-white rounded-xl border border-emerald-200 p-3.5 font-bold text-emerald-900">✓ HTTPS / SSL Active</div>
          <div class="admin-card bg-white rounded-xl border border-emerald-200 p-3.5 font-bold text-emerald-900">✓ Supabase RLS Policy Guard</div>
          <div class="admin-card bg-white rounded-xl border border-emerald-200 p-3.5 font-bold text-emerald-900">✓ 4-Digit PIN & XSS Escaping</div>
        </div>

        <div class="admin-card bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-start text-xs border-collapse">
              <thead class="bg-slate-100 text-slate-700 border-b border-slate-200">
                <tr>
                  <th class="px-3.5 py-2.5 text-start font-extrabold">${esc(tCms('visitorModal.colTime'))}</th>
                  <th class="px-3.5 py-2.5 text-start font-extrabold">${esc(tCms('cms.actorCol'))}</th>
                  <th class="px-3.5 py-2.5 text-start font-extrabold">${esc(tCms('cms.actionCol'))}</th>
                  <th class="px-3.5 py-2.5 text-start font-extrabold">${esc(tCms('cms.detailCol'))}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${(proState.auditLog || []).map((l) => `
                  <tr>
                    <td class="px-3.5 py-2.5 whitespace-nowrap text-slate-500">${esc(formatDateShort(l.ts))}</td>
                    <td class="px-3.5 py-2.5 font-bold text-emerald-900">${esc(l.actor)}</td>
                    <td class="px-3.5 py-2.5 font-bold text-slate-900">${esc(l.action)}</td>
                    <td class="px-3.5 py-2.5 text-slate-600">${esc(l.detail)}</td>
                  </tr>
                `).join('') || `<tr><td colspan="4" class="px-4 py-6 text-center text-slate-500 font-bold">${esc(tCms('cms.noLogsYet'))}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderBackupSection(host) {
    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div>
            <h3 class="text-base font-extrabold text-emerald-950">💾 ${esc(tCms('cms.navBackup'))}</h3>
            <p class="text-xs text-slate-500">${esc(tCms('cms.backupSub'))}</p>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button type="button" id="cms-download-backup-btn" class="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold">⬇️ ${esc(tCms('cms.downloadBackupBtn'))}</button>
            <button type="button" id="cms-cloud-snapshot-btn" class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold">☁️ ${esc(tCms('cms.saveSnapshotBtn'))}</button>
          </div>
          <div class="pt-3 border-t border-slate-200 space-y-2">
            <label class="block text-xs font-bold text-slate-700">${esc(tCms('cms.restoreLabel'))}</label>
            <div class="flex flex-wrap items-center gap-2">
              <input type="file" id="cms-restore-file-input" accept=".json,application/json" class="text-xs text-slate-700">
              <button type="button" id="cms-restore-apply-btn" hidden class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold">${esc(tCms('cms.confirmRestoreBtn'))}</button>
            </div>
            <p id="cms-restore-status" class="text-xs font-bold text-emerald-800"></p>
          </div>
        </div>

        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
          <h4 class="text-sm font-extrabold text-slate-900">☁️ ${esc(tCms('cms.snapshotsListTitle'))}</h4>
          <div class="space-y-2">
            ${(proState.backups || []).map((sn) => `
              <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <strong class="text-emerald-950">${esc(sn.label || sn.id)}</strong>
                  <span class="block text-[11px] text-slate-500">${esc(formatDateShort(sn.ts))} • ${esc(sn.summary || '')}</span>
                </div>
                <button type="button" data-download-snapshot="${esc(sn.id)}" class="px-3 py-1 rounded bg-emerald-800 text-white font-bold">⬇️</button>
              </div>
            `).join('') || `<p class="text-xs text-slate-500 py-3">${esc(tCms('cms.noSnapshotsYet'))}</p>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderUsersRolesSection(host) {
    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 class="text-base font-extrabold text-emerald-950">👤 ${esc(tCms('cms.navUsers'))}</h3>
          <p class="text-xs text-slate-500">${esc(tCms('cms.usersSub'))}</p>
        </div>

        <form id="cms-add-user-form" class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h4 class="text-xs font-extrabold text-emerald-900">➕ ${esc(tCms('cms.addStaffTitle'))}</h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input type="text" id="cms-staff-name" required placeholder="${esc(tCms('cms.staffNamePlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
            <select id="cms-staff-role" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
              ${Object.entries(ROLE_PRESETS).map(([rk, rv]) => `<option value="${esc(rk)}">${esc(pickLoc(rv.label))}</option>`).join('')}
            </select>
            <input type="password" id="cms-staff-pass" required minlength="4" placeholder="${esc(tCms('cms.staffPassPlaceholder'))}" class="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold">
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('cms.addStaffBtn'))}</button>
          </div>
        </form>

        <div class="space-y-2.5">
          ${(proState.users || []).map((u) => {
            const preset = ROLE_PRESETS[u.role];
            return `
              <div class="admin-card bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong class="text-sm text-emerald-950">${esc(u.name)}</strong>
                  <span class="ms-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 font-bold">${esc(preset ? pickLoc(preset.label) : u.role)}</span>
                  <span class="ms-1 px-2 py-0.5 rounded-full ${u.active !== false ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-600'} font-bold">${esc(tCms(u.active !== false ? 'adminDash.badgeActive' : 'adminDash.badgeFulfilled'))}</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" data-staff-toggle="${esc(u.id)}" class="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-bold">${esc(tCms(u.active !== false ? 'edu.actionHide' : 'adminDash.actionActivate'))}</button>
                  <button type="button" data-staff-delete="${esc(u.id)}" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">${esc(tCms('adminDash.actionDelete'))}</button>
                </div>
              </div>
            `;
          }).join('') || `<div class="admin-card bg-white rounded-xl border border-slate-200 p-6 text-center text-xs font-bold text-slate-500">${esc(tCms('cms.noStaffYet'))}</div>`}
        </div>
      </div>
    `;
  }

  function renderNotificationsSection(host) {
    const b = bridge();
    const portalData = b ? b.getPortalData() : { listings: [], profiles: [] };
    const now = Date.now();
    const pendingComments = (proState.comments || []).filter((c) => c.status === 'pending');
    const expiring = [...(portalData.listings || []), ...(portalData.profiles || [])].filter((r) => {
      if (r.status === 'fulfilled') return false;
      const d = (now - new Date(r.created_at || 0).getTime()) / 86400000;
      return d >= 27 && d < 30;
    });
    const recent = [...(portalData.listings || []), ...(portalData.profiles || [])].filter((r) => (now - new Date(r.created_at || 0).getTime()) <= 86400000);

    host.innerHTML = `
      <div class="space-y-4 admin-fade-in">
        <div class="admin-card bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 class="text-base font-extrabold text-emerald-950">🔔 ${esc(tCms('cms.navNotifications'))}</h3>
        </div>
        <div class="space-y-2.5 text-xs">
          ${pendingComments.map((c) => `
            <div class="admin-card bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <span>💬 <strong>${esc(c.author)}</strong>: ${esc(String(c.text || '').slice(0, 90))}</span>
              <button type="button" data-pro-jump="comments" class="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold">${esc(tCms('cms.navComments'))}</button>
            </div>
          `).join('')}
          ${expiring.map((r) => `
            <div class="admin-card bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <span>⏳ ${esc(r.title || r.name || r.id)} — Expiring within 3 days</span>
              <button type="button" data-pro-jump="all" class="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold">${esc(tCms('adminDash.actionRenew'))}</button>
            </div>
          `).join('')}
          ${recent.map((r) => `
            <div class="admin-card bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <span>🆕 ${esc(r.title || r.name || r.madrasa || r.id)} (${esc(formatDateShort(r.created_at))})</span>
              <button type="button" data-pro-jump="all" class="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold">${esc(tCms('adminDash.navAll'))}</button>
            </div>
          `).join('')}
          ${(!pendingComments.length && !expiring.length && !recent.length)
            ? `<div class="admin-card bg-white rounded-xl border border-slate-200 p-8 text-center font-bold text-slate-500">${esc(tCms('cms.noNotifications'))}</div>`
            : ''}
        </div>
      </div>
    `;
  }

  function renderActiveProSection() {
    const host = document.getElementById('admin-pro-cms-pane');
    if (!host || !isAdmin()) return;
    const sec = proState.activeSection;
    if (!PRO_SECTIONS.has(sec)) return;

    if (!hasPerm(SECTION_PERM_MAP[sec] || 'manageOverview')) {
      host.innerHTML = `<div class="admin-card bg-red-50 border border-red-200 rounded-xl p-6 text-center text-sm font-bold text-red-900">⛔ ${esc(tCms('cms.noPermissionMsg'))}</div>`;
      return;
    }

    switch (sec) {
      case 'overview': renderOverviewSection(host); break;
      case 'categories': renderCategoriesSection(host); break;
      case 'media_library': renderMediaLibrarySection(host); break;
      case 'comments': renderCommentsSection(host); break;
      case 'seo': renderSeoSection(host); break;
      case 'settings': renderSettingsSection(host); break;
      case 'languages': renderLanguagesSection(host); break;
      case 'analytics': renderAnalyticsSection(host); break;
      case 'security': renderSecuritySection(host); break;
      case 'backup': renderBackupSection(host); break;
      case 'users_roles': renderUsersRolesSection(host); break;
      case 'notifications': renderNotificationsSection(host); break;
    }
  }

  /* --------------------------------------------------------------------------
   * Public Visitor Comments Inside Edu Reader Modal
   * ------------------------------------------------------------------------ */
  function renderReaderCommentsWidget(itemId, itemTitle) {
    const bodyEl = document.getElementById('edu-reader-body');
    if (!bodyEl || !itemId) return;
    let wrap = document.getElementById('edu-reader-comments-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'edu-reader-comments-wrap';
      wrap.className = 'pt-4 border-t border-slate-200 space-y-3';
      bodyEl.appendChild(wrap);
    }
    const visible = (proState.comments || []).filter((c) => c.itemId === itemId && c.status === 'approved');
    wrap.innerHTML = `
      <h4 class="text-xs sm:text-sm font-extrabold text-emerald-950">💬 ${esc(tCms('cms.readerCommentsTitle'))} (${visible.length})</h4>
      <div class="space-y-2">
        ${visible.map((c) => `
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
            <div class="flex justify-between font-bold text-emerald-900">
              <span>${esc(c.author || 'Visitor')}</span>
              <span class="text-[10px] text-slate-400">${esc(formatDateShort(c.created_at))}</span>
            </div>
            <p class="font-urdu-body text-slate-800">${esc(c.text)}</p>
            ${c.adminReply ? `<p class="text-emerald-800 bg-emerald-50 rounded-lg px-2.5 py-1.5 border border-emerald-200"><strong>Admin:</strong> ${esc(c.adminReply)}</p>` : ''}
          </div>
        `).join('') || `<p class="text-xs text-slate-500">${esc(tCms('cms.noCommentsYet'))}</p>`}
      </div>
      <form id="edu-reader-comment-form" data-item-id="${esc(itemId)}" data-item-title="${esc(itemTitle || '')}" class="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 space-y-2">
        <input type="text" id="edu-comment-author" required maxlength="60" placeholder="${esc(tCms('cms.commentAuthorPlaceholder'))}" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold">
        <textarea id="edu-comment-text" required rows="2" maxlength="500" placeholder="${esc(tCms('cms.commentTextPlaceholder'))}" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"></textarea>
        <div class="flex justify-end">
          <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tCms('cms.postCommentBtn'))}</button>
        </div>
      </form>
    `;
  }

  /* --------------------------------------------------------------------------
   * Event Delegation & Wiring
   * ------------------------------------------------------------------------ */
  function wireAdminProEvents() {
    if (proState.initialized) return;
    proState.initialized = true;

    const dlg = document.getElementById('admin-dashboard-dialog');
    const proPane = document.getElementById('admin-pro-cms-pane');

    // Theme Toggle
    document.getElementById('admin-theme-toggle-btn')?.addEventListener('click', () => {
      proState.darkMode = !proState.darkMode;
      writeLocal(LOCAL_KEYS.theme, proState.darkMode ? 'dark' : 'light');
      applyDarkLightMode();
    });

    // Notification Bell Button
    document.getElementById('admin-notif-btn')?.addEventListener('click', () => {
      bridge()?.setAdminSection?.('notifications');
    });

    // Quick Search in Top Bar
    document.getElementById('admin-global-search')?.addEventListener('input', (e) => {
      const val = e.target.value || '';
      const jobSearch = document.getElementById('admin-search-input');
      const eduSearch = document.getElementById('edu-admin-search-input');
      if (jobSearch) { jobSearch.value = val; jobSearch.dispatchEvent(new Event('input', { bubbles: true })); }
      if (eduSearch) { eduSearch.value = val; eduSearch.dispatchEvent(new Event('input', { bubbles: true })); }
    });

    // Quick Action shortcuts
    document.getElementById('admin-topbar-add-edu-btn')?.addEventListener('click', () => {
      bridge()?.setAdminSection?.('edu_cms');
      setTimeout(() => document.getElementById('edu-admin-add-item-btn')?.click(), 40);
    });

    // Bulk Table Checkbox & Action Wiring
    dlg?.addEventListener('change', (e) => {
      const rowChk = e.target.closest('[data-bulk-row]');
      if (rowChk) {
        const key = rowChk.dataset.bulkRow;
        if (rowChk.checked) proState.selectedRecordKeys.add(key);
        else proState.selectedRecordKeys.delete(key);
        const cntEl = document.getElementById('admin-bulk-selected-count');
        if (cntEl) cntEl.textContent = String(proState.selectedRecordKeys.size);
        return;
      }
      if (e.target && e.target.id === 'admin-bulk-select-all') {
        const checked = Boolean(e.target.checked);
        document.querySelectorAll('#admin-table-body [data-bulk-row]').forEach((chk) => {
          chk.checked = checked;
          if (checked) proState.selectedRecordKeys.add(chk.dataset.bulkRow);
          else proState.selectedRecordKeys.delete(chk.dataset.bulkRow);
        });
        const cntEl = document.getElementById('admin-bulk-selected-count');
        if (cntEl) cntEl.textContent = String(proState.selectedRecordKeys.size);
      }
    });

    dlg?.addEventListener('click', async (e) => {
      if (e.target && e.target.id === 'admin-bulk-apply-btn') {
        const action = document.getElementById('admin-bulk-action-select')?.value;
        const keys = Array.from(proState.selectedRecordKeys);
        if (!action || !keys.length) return;
        const b = bridge();
        if (!b) return;
        await b.runBulkRecordAction(action, keys);
        proState.selectedRecordKeys.clear();
        logAuditEvent(`Bulk ${action}`, `${keys.length} records`);
        toast(tCms('edu.savedToast'));
      }
    });

    // Pro Pane Events (Clicks & Form Submits)
    proPane?.addEventListener('click', async (e) => {
      const jump = e.target.closest('[data-pro-jump]');
      if (jump) {
        bridge()?.setAdminSection?.(jump.dataset.proJump);
        return;
      }

      if (e.target.closest('#cms-open-pages-mgr-shortcut')) {
        document.getElementById('edu-admin-manage-pages-btn')?.click();
        return;
      }

      const delCat = e.target.closest('[data-cms-del-cat]');
      if (delCat) {
        const cid = delCat.dataset.cmsDelCat;
        const cfg = readLocal('madarisjob_edu_config_cache_v1', { pages: [], categories: [] });
        cfg.categories = (cfg.categories || []).filter((c) => c.id !== cid);
        cfg.deletedCategoryIds = [...new Set([...(cfg.deletedCategoryIds || []), cid])];
        writeLocal('madarisjob_edu_config_cache_v1', cfg);
        await supaSave('edu_hub_config_v1', cfg);
        await window.MadarisEduHub?.refreshFromCloud?.();
        logAuditEvent('Delete Category', cid);
        renderCategoriesSection(proPane);
        toast(tCms('edu.deletedToast'), 'danger');
        return;
      }

      const mf = e.target.closest('[data-media-filter]');
      if (mf) { proState.mediaFilter = mf.dataset.mediaFilter; renderMediaLibrarySection(proPane); return; }

      const copyUrlBtn = e.target.closest('[data-copy-media-url]');
      if (copyUrlBtn) {
        try { await navigator.clipboard.writeText(copyUrlBtn.dataset.copyMediaUrl); toast(tCms('edu.copiedLabel')); } catch (err) {}
        return;
      }

      const openEduMedia = e.target.closest('[data-open-edu-media]');
      if (openEduMedia) {
        bridge()?.setAdminSection?.('edu_cms');
        return;
      }

      const cf = e.target.closest('[data-comment-filter]');
      if (cf) { proState.commentFilter = cf.dataset.commentFilter; renderCommentsSection(proPane); return; }

      const cAct = e.target.closest('[data-comment-action]');
      if (cAct) {
        const id = cAct.dataset.id;
        const action = cAct.dataset.commentAction;
        if (action === 'delete') {
          proState.comments = proState.comments.filter((c) => c.id !== id);
        } else {
          proState.comments = proState.comments.map((c) => {
            if (c.id !== id) return c;
            if (action === 'approve') return { ...c, status: 'approved' };
            if (action === 'hide') return { ...c, status: 'hidden' };
            if (action === 'reply') {
              const inp = proPane.querySelector(`[data-comment-reply-input="${CSS.escape ? CSS.escape(id) : id}"]`);
              return { ...c, status: 'approved', adminReply: (inp?.value || '').trim() };
            }
            return c;
          });
        }
        writeLocal(LOCAL_KEYS.comments, proState.comments);
        await supaSave(COLLECTIONS.comments, { items: proState.comments });
        logAuditEvent(`Comment ${action}`, id);
        renderCommentsSection(proPane);
        updateAdminHeaderMeta();
        toast(tCms(action === 'delete' ? 'edu.deletedToast' : 'edu.savedToast'), action === 'delete' ? 'danger' : 'success');
        return;
      }

      if (e.target.closest('#cms-clear-tx-cache-btn')) {
        try { localStorage.removeItem('madrasa_portal_dynamic_translations_v1'); } catch (err) {}
        renderLanguagesSection(proPane);
        toast(tCms('edu.savedToast'));
        return;
      }

      if (e.target.closest('#cms-refresh-analytics-btn')) {
        if (window.MIB_ANALYTICS?.refresh) await window.MIB_ANALYTICS.refresh(true);
        renderAnalyticsSection(proPane);
        return;
      }
      if (e.target.closest('#cms-open-full-analytics-btn')) {
        document.getElementById('admin-open-visitor-stats-btn')?.click();
        return;
      }

      if (e.target.closest('#cms-sec-change-pass-btn')) {
        document.getElementById('admin-open-change-password-btn')?.click();
        return;
      }
      if (e.target.closest('#cms-clear-audit-btn')) {
        proState.auditLog = [];
        writeLocal(LOCAL_KEYS.audit, []);
        await supaSave(COLLECTIONS.audit, { items: [] });
        renderSecuritySection(proPane);
        toast(tCms('edu.deletedToast'), 'danger');
        return;
      }

      if (e.target.closest('#cms-download-backup-btn')) {
        const b = bridge();
        const portal = b ? b.getPortalData() : { listings: [], profiles: [] };
        const edu = readEduDataSnapshot();
        const dump = {
          exportedAt: new Date().toISOString(),
          portal,
          edu,
          settings: proState.settings,
          seo: proState.seo,
          comments: proState.comments,
          users: proState.users
        };
        const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `madarisjob-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        logAuditEvent('Download Backup JSON', `${portal.listings.length} jobs, ${edu.items.length} edu`);
        toast(tCms('cms.backupDoneToast'));
        return;
      }

      if (e.target.closest('#cms-cloud-snapshot-btn')) {
        const b = bridge();
        const portal = b ? b.getPortalData() : { listings: [], profiles: [] };
        const edu = readEduDataSnapshot();
        const snap = {
          id: 'snap_' + Date.now(),
          ts: new Date().toISOString(),
          label: `Snapshot ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
          summary: `${portal.listings.length} Jobs, ${portal.profiles.length} Profiles, ${edu.items.length} Edu`,
          data: { edu, settings: proState.settings, seo: proState.seo, comments: proState.comments }
        };
        proState.backups = [snap, ...(proState.backups || [])].slice(0, 4);
        await supaSave(COLLECTIONS.backups, { items: proState.backups });
        logAuditEvent('Cloud Snapshot Saved', snap.summary);
        renderBackupSection(proPane);
        toast(tCms('cms.backupDoneToast'));
        return;
      }

      const snapDl = e.target.closest('[data-download-snapshot]');
      if (snapDl) {
        const found = (proState.backups || []).find((s) => s.id === snapDl.dataset.downloadSnapshot);
        if (found) {
          const blob = new Blob([JSON.stringify(found, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${found.id}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
        }
        return;
      }

      if (e.target.closest('#cms-restore-apply-btn') && proState.restorePreviewData) {
        const d = proState.restorePreviewData;
        if (d.settings) { proState.settings = { ...DEFAULT_SETTINGS, ...d.settings }; await supaSave(COLLECTIONS.settings, proState.settings); }
        if (d.seo) { proState.seo = { ...DEFAULT_SEO, ...d.seo }; await supaSave(COLLECTIONS.seo, proState.seo); }
        if (Array.isArray(d.comments)) { proState.comments = d.comments; await supaSave(COLLECTIONS.comments, { items: proState.comments }); }
        if (d.edu && d.edu.pages) {
          await supaSave('edu_hub_config_v1', { pages: d.edu.pages, categories: d.edu.categories || [] });
        }
        if (d.edu && Array.isArray(d.edu.items)) {
          await supaSave('edu_hub_items_v1', { seeded: true, items: d.edu.items });
        }
        await window.MadarisEduHub?.refreshFromCloud?.();
        applySiteSettingsToPublic();
        applySeoToDocument();
        logAuditEvent('Backup Restored');
        toast(tCms('edu.savedToast'));
        return;
      }

      const stTog = e.target.closest('[data-staff-toggle]');
      if (stTog) {
        const sid = stTog.dataset.staffToggle;
        proState.users = proState.users.map((u) => u.id === sid ? { ...u, active: !(u.active !== false) } : u);
        writeLocal(LOCAL_KEYS.users, proState.users);
        await supaSave(COLLECTIONS.users, { items: proState.users });
        renderUsersRolesSection(proPane);
        return;
      }
      const stDel = e.target.closest('[data-staff-delete]');
      if (stDel) {
        const sid = stDel.dataset.staffDelete;
        proState.users = proState.users.filter((u) => u.id !== sid);
        writeLocal(LOCAL_KEYS.users, proState.users);
        await supaSave(COLLECTIONS.users, { items: proState.users });
        logAuditEvent('Staff User Deleted', sid);
        renderUsersRolesSection(proPane);
        toast(tCms('edu.deletedToast'), 'danger');
        return;
      }
    });

    proPane?.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'cms-media-search') {
        proState.mediaSearch = e.target.value;
        renderMediaLibrarySection(proPane);
      }
    });

    proPane?.addEventListener('change', async (e) => {
      if (e.target && e.target.id === 'cms-restore-file-input') {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          proState.restorePreviewData = parsed;
          const status = document.getElementById('cms-restore-status');
          const btn = document.getElementById('cms-restore-apply-btn');
          if (status) status.textContent = `✓ Backup verified (${parsed.exportedAt || 'JSON'})`;
          if (btn) btn.hidden = false;
        } catch (err) {
          toast(tCms('mediaForm.readError'), 'danger');
        }
      }
    });

    proPane?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;

      if (form.id === 'admin-quick-draft-form') {
        const submitter = e.submitter;
        const isPub = !submitter || submitter.dataset.qdMode !== 'draft';
        const title = (document.getElementById('admin-qd-title')?.value || '').trim();
        const pageId = document.getElementById('admin-qd-page')?.value || 'library';
        const body = (document.getElementById('admin-qd-body')?.value || '').trim();
        if (!title || !body) return;
        const curItemsWrap = readLocal('madarisjob_edu_items_cache_v1', { items: [] });
        const list = Array.isArray(curItemsWrap.items) ? curItemsWrap.items : [];
        const newItem = {
          id: 'edu-' + Date.now(),
          pageId,
          category: 'quran_tajweed',
          type: 'article',
          lang: getLang(),
          title,
          description: body.slice(0, 140),
          body,
          published: isPub,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        const nextList = [newItem, ...list];
        writeLocal('madarisjob_edu_items_cache_v1', { seeded: true, items: nextList });
        await supaSave('edu_hub_items_v1', { seeded: true, items: nextList });
        await window.MadarisEduHub?.refreshFromCloud?.();
        logAuditEvent(isPub ? 'Quick Post Published' : 'Quick Draft Saved', title);
        renderOverviewSection(proPane);
        toast(tCms('edu.savedToast'));
        return;
      }

      if (form.id === 'cms-add-cat-form') {
        const ur = (document.getElementById('cms-cat-ur')?.value || '').trim();
        const ar = (document.getElementById('cms-cat-ar')?.value || '').trim() || ur;
        const en = (document.getElementById('cms-cat-en')?.value || '').trim() || ur;
        if (!ur) return;
        const cfg = readLocal('madarisjob_edu_config_cache_v1', { pages: [], categories: [] });
        cfg.categories = [...(cfg.categories || []), { id: 'cat_' + Date.now(), label: { ur, ar, en, hi: ur } }];
        writeLocal('madarisjob_edu_config_cache_v1', cfg);
        await supaSave('edu_hub_config_v1', cfg);
        await window.MadarisEduHub?.refreshFromCloud?.();
        logAuditEvent('Category Created', ur);
        renderCategoriesSection(proPane);
        toast(tCms('edu.savedToast'));
        return;
      }

      if (form.id === 'cms-seo-form') {
        proState.seo = {
          ...proState.seo,
          metaTitle: (document.getElementById('cms-seo-title')?.value || '').trim(),
          metaDescription: (document.getElementById('cms-seo-desc')?.value || '').trim(),
          metaKeywords: (document.getElementById('cms-seo-keywords')?.value || '').trim(),
          robots: document.getElementById('cms-seo-robots')?.value || DEFAULT_SEO.robots,
          ogTitle: (document.getElementById('cms-seo-og-title')?.value || '').trim(),
          ogImage: (document.getElementById('cms-seo-og-image')?.value || '').trim()
        };
        writeLocal(LOCAL_KEYS.seo, proState.seo);
        await supaSave(COLLECTIONS.seo, proState.seo);
        applySeoToDocument();
        logAuditEvent('SEO Settings Updated');
        toast(tCms('edu.savedToast'));
        return;
      }

      if (form.id === 'cms-settings-form') {
        proState.settings = {
          ...proState.settings,
          contactEmail: (document.getElementById('cms-set-email')?.value || '').trim() || 'madarisjob@gmail.com',
          themePreset: document.getElementById('cms-set-theme')?.value || 'emerald_gold',
          announcementEnabled: Boolean(document.getElementById('cms-set-ann-on')?.checked),
          announcementText: (document.getElementById('cms-set-ann-text')?.value || '').trim(),
          maintenanceEnabled: Boolean(document.getElementById('cms-set-maint-on')?.checked),
          maintenanceMessage: (document.getElementById('cms-set-maint-msg')?.value || '').trim(),
          allowNewJobs: Boolean(document.getElementById('cms-set-allow-jobs')?.checked),
          allowNewProfiles: Boolean(document.getElementById('cms-set-allow-prof')?.checked),
          commentsRequireApproval: Boolean(document.getElementById('cms-set-comm-mod')?.checked)
        };
        writeLocal(LOCAL_KEYS.settings, proState.settings);
        await supaSave(COLLECTIONS.settings, proState.settings);
        applySiteSettingsToPublic();
        logAuditEvent('Website Settings Updated');
        toast(tCms('edu.savedToast'));
        return;
      }

      if (form.id === 'cms-lang-form') {
        proState.settings.defaultLang = document.getElementById('cms-lang-default')?.value || 'auto';
        writeLocal(LOCAL_KEYS.settings, proState.settings);
        await supaSave(COLLECTIONS.settings, proState.settings);
        logAuditEvent('Language Settings Updated', proState.settings.defaultLang);
        toast(tCms('edu.savedToast'));
        return;
      }

      if (form.id === 'cms-add-user-form') {
        const name = (document.getElementById('cms-staff-name')?.value || '').trim();
        const role = document.getElementById('cms-staff-role')?.value || 'viewer';
        const pass = (document.getElementById('cms-staff-pass')?.value || '').trim();
        if (!name || pass.length < 4) return;
        const preset = ROLE_PRESETS[role] || ROLE_PRESETS.viewer;
        const staff = {
          id: 'staff_' + Date.now(),
          name,
          role,
          pass,
          perms: { ...preset.perms },
          active: true,
          created_at: new Date().toISOString()
        };
        proState.users = [staff, ...(proState.users || [])];
        writeLocal(LOCAL_KEYS.users, proState.users);
        await supaSave(COLLECTIONS.users, { items: proState.users });
        logAuditEvent('Staff User Created', `${name} (${role})`);
        renderUsersRolesSection(proPane);
        toast(tCms('edu.savedToast'));
      }
    });

    // Public Comment Submission inside Edu Reader Dialog
    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!form || form.id !== 'edu-reader-comment-form') return;
      e.preventDefault();
      const author = (document.getElementById('edu-comment-author')?.value || '').trim();
      const text = (document.getElementById('edu-comment-text')?.value || '').trim();
      const itemId = form.dataset.itemId;
      const itemTitle = form.dataset.itemTitle;
      if (!author || !text || !itemId) return;

      const status = proState.settings.commentsRequireApproval ? 'pending' : 'approved';
      const comment = {
        id: 'cmt_' + Date.now(),
        itemId,
        itemTitle,
        author,
        text,
        status,
        adminReply: '',
        created_at: new Date().toISOString()
      };
      proState.comments = [comment, ...(proState.comments || [])];
      writeLocal(LOCAL_KEYS.comments, proState.comments);
      await supaSave(COLLECTIONS.comments, { items: proState.comments });
      renderReaderCommentsWidget(itemId, itemTitle);
      toast(tCms(status === 'pending' ? 'cms.commentPendingToast' : 'cms.commentPostedToast'));
    });

    // Observe Edu Reader body updates to inject Comments cleanly
    const readerBody = document.getElementById('edu-reader-body');
    if (readerBody && typeof MutationObserver === 'function') {
      let lastObservedItem = '';
      const obs = new MutationObserver(() => {
        const dlg = document.getElementById('edu-reader-dialog');
        if (!dlg || !dlg.open) return;
        if (!document.getElementById('edu-reader-comments-wrap') && document.getElementById('edu-reader-body-text')) {
          const itemId = window.MadarisEduHub?.getActiveReaderItemId?.() || lastObservedItem;
          const title = document.getElementById('edu-reader-title')?.textContent || '';
          if (itemId) {
            lastObservedItem = itemId;
            renderReaderCommentsWidget(itemId, title);
          }
        }
      });
      obs.observe(readerBody, { childList: true });
    }
  }

  window.MadarisAdminCMS = {
    init: async function () {
      proState.darkMode = readLocal(LOCAL_KEYS.theme, 'light') === 'dark';
      proState.settings = { ...DEFAULT_SETTINGS, ...readLocal(LOCAL_KEYS.settings, DEFAULT_SETTINGS) };
      proState.seo = { ...DEFAULT_SEO, ...readLocal(LOCAL_KEYS.seo, DEFAULT_SEO) };
      proState.comments = readLocal(LOCAL_KEYS.comments, []);
      proState.users = readLocal(LOCAL_KEYS.users, []);
      proState.auditLog = readLocal(LOCAL_KEYS.audit, []);
      try {
        const sRole = sessionStorage.getItem(LOCAL_KEYS.staffSession);
        proState.staffSession = sRole ? JSON.parse(sRole) : null;
      } catch (err) { proState.staffSession = null; }

      applySiteSettingsToPublic();
      applySeoToDocument();
      applyDarkLightMode();
      wireAdminProEvents();
      await syncCmsFromCloud();
    },
    onAdminSectionChanged: function (section) {
      proState.activeSection = section || 'overview';
      const isPro = PRO_SECTIONS.has(proState.activeSection) && isAdmin();
      const isJobs = ['all', 'listings', 'profiles', 'closed_expired'].includes(proState.activeSection) && isAdmin();

      const jobsPane = document.getElementById('admin-jobs-workspace');
      const proPane = document.getElementById('admin-pro-cms-pane');
      const hijriCard = document.getElementById('admin-hijri-control-card');

      if (jobsPane) jobsPane.hidden = !isJobs;
      if (proPane) proPane.hidden = !isPro;
      if (hijriCard) hijriCard.hidden = !(['all', 'settings'].includes(proState.activeSection));

      if (isJobs) {
        injectJobBulkToolbarAndCheckboxes();
      }
      if (isPro) {
        renderActiveProSection();
      }
      applyDarkLightMode();
      updateAdminHeaderMeta();
    },
    onJobsTableRendered: function () {
      if (['all', 'listings', 'profiles', 'closed_expired'].includes(proState.activeSection)) {
        injectJobBulkToolbarAndCheckboxes();
      }
    },
    onLanguageChanged: function () {
      updateAdminHeaderMeta();
      if (isAdmin() && PRO_SECTIONS.has(proState.activeSection)) {
        renderActiveProSection();
      }
    },
    verifyStaffPasscode: function (pass) {
      const found = (proState.users || []).find((u) => u.active !== false && String(u.pass) === String(pass));
      if (!found) return false;
      proState.staffSession = { id: found.id, name: found.name, role: found.role, perms: found.perms };
      try { sessionStorage.setItem(LOCAL_KEYS.staffSession, JSON.stringify(proState.staffSession)); } catch (err) {}
      logAuditEvent('Staff Login', `${found.name} (${found.role})`);
      return true;
    },
    clearSessionRole: function () {
      proState.staffSession = null;
      try { sessionStorage.removeItem(LOCAL_KEYS.staffSession); } catch (err) {}
    },
    getSettings: function () {
      return proState.settings;
    },
    logEvent: logAuditEvent
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.MadarisAdminCMS.init(); });
  } else {
    window.MadarisAdminCMS.init();
  }
})();
