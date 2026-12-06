# MadarisJob.com — Static Portal (handover package)

A self-contained static website (HTML/CSS/JS) for an Islamic jobs portal
(madrasas, mosques, teachers, Imams, Muazzins). Data is stored in Supabase
and mirrored in the browser's localStorage.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Main portal (jobs, teachers, mosques, admin panel, forms) |
| `job-portal.html` | Full job-portal page (same engine, standalone page) |
| `legal.html` | Legal & Policies page (16 policies, English authoritative text) |
| `css/` | Stylesheets |
| `js/` | Supabase sync engine, analytics, helpers |
| `assets/` | Fonts (Jameel Noori Nastaleeq etc.) and images |
| `_headers`, `_redirects` | Hosting headers / redirects (Cloudflare Pages, Netlify, Surge) |
| `robots.txt`, `sitemap.xml` | SEO |
| `supabase/` | SQL to create tables + RLS policies in Supabase |

## Supabase

- Project URL: `https://dwlejyttqghvoqowkxsj.supabase.co`
- Public (publishable) key is configured in:
  - `index.html` and `job-portal.html` (`SUPABASE_URL`, `SUPABASE_KEY`)
  - `js/supabase-sync.js` (`DEFAULT_SUPABASE_CONFIG`)
  - `js/portal-analytics.js`
- Setup:
  1. Run `supabase/supabase_tables.sql` in the Supabase SQL Editor.
  2. Run `supabase/supabase_rls_policies.sql`.
- NEVER put the `sb_secret_...` / service-role key in client code.

## Multilingual system

- Languages: Urdu (`ur`, RTL), Arabic (`ar`, RTL), English (`en`, LTR),
  Hindi (`hi`, LTR, Devanagari font).
- Dictionaries live in `const I18N = { ur, ar, en, hi }` inside both
  `index.html` and `job-portal.html`.
- `t(key)` resolves selected language → English → Urdu → key.
- The selected language is persisted in `localStorage` key `portal_lang`.
- Missing translations are flagged with `data-i18n-missing="true"`.
- Do not translate names, e-mails, phone numbers, URLs or identifiers.
- Legal policy bodies stay in the original English (authoritative) until a
  qualified legal translation is reviewed.

## Data layer

- `dbFetchAll()` merges cloud + local records (local wins per id); a cloud
  read can never delete a locally saved advertisement.
- `recordToDbRow()` maps camelCase app fields to lowercase DB columns
  (e.g. `isMosqueService` → `ismosqueservice`).
- Deleted ids and cloud-confirmed ids are remembered in localStorage so
  deletions stay deleted and never-synced records are pushed up.

## Run locally

```bash
python3 -m http.server 8090
# open http://127.0.0.1:8090/
```

## Deploy

Any static host works (Cloudflare Pages, Netlify, Surge, GitHub Pages).
Example (Surge):

```bash
npx surge . your-domain.surge.sh
```

Current live copy: https://madarisjob.surge.sh

## Known limitations

- Admin password is client-side (`FALLBACK_ADMIN_PASSWORD = 'admin123'`,
  changeable in the admin panel). Static hosting has no server-side auth.
- User-entered job/profile text is stored as written (no automatic
  translation of dynamic content).
- The legal page is a professional starting point, not legal advice;
  have it reviewed by qualified counsel before publication.
