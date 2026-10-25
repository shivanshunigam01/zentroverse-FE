# SEO & paid ads launch checklist — Zentroverse

**Preferred domain:** `https://www.zentroverse.com` (apex `zentroverse.com` → 301 via `vercel.json`).

## Implemented in codebase

| Item | Status |
|------|--------|
| Canonical URL helper (`src/config/site.ts`) | Done |
| www redirect on Vercel | Done (`vercel.json`) |
| Self-referencing canonicals (`SeoHead`) | Done |
| Full sitemap generator (`npm run generate:sitemap`) | Done — runs before Vercel build |
| `robots.txt` + sitemap URL on www | Done |
| Priority page titles / metas / H1s (`src/data/pageSeo.ts`) | Done — home, services hub, digital marketing, WhatsApp AI, landings, Patna |
| Campaign LP `/lp/digital-marketing` | Done |
| UTM capture on session + appended to lead payloads | Done |
| Single lead conversion event (`trackLeadConversion`) | Done — reduces duplicate Meta/Google fires |
| WhatsApp + call click events | Done — header, contact, LP |
| Form thank-you UI | Done — contact, solution, audit forms |
| Leads API → `newbackend.zentroverse.com/api/leads` | Done (verify on production) |

## Manual verification (you / team)

1. **DNS & URLs** — After deploy, open 10–15 URLs from `public/sitemap.xml` on mobile + desktop; confirm no 404/502.
2. **Redirect** — `http://zentroverse.com/` and `https://zentroverse.com/` must 301 to `https://www.zentroverse.com/`.
3. **Search Console** — Add property for www; submit sitemap `https://www.zentroverse.com/sitemap.xml`.
4. **GA4 / GTM** — Tag Assistant: page_view on navigation; one `lead_form_submitted` per form submit.
5. **Meta Pixel** — Events Manager: test `Lead` on form submit (avoid double PageView — GTM + index.html pixel if both active).
6. **Google Ads** — Set `VITE_GOOGLE_ADS_SEND_TO=AW-xxx/label` in Vercel env; verify conversion in Ads test mode.
7. **Forms** — Submit contact, LP, audit; confirm lead in admin `/admin/leads` or API store.
8. **Core Web Vitals** — PageSpeed Insights on `/` and `/lp/digital-marketing`.
9. **Remaining on-page copy** — Extend `pageSeo.ts` for other URLs from the on-page sheet as needed.

## Ad campaign URLs

- Digital marketing LP: `https://www.zentroverse.com/lp/digital-marketing?utm_source=google&utm_medium=cpc&utm_campaign=digital-marketing`

## Env vars (Vercel)

```
GTM (index.html): GTM-K3K5KZCL
GA4 (index.html): G-XZMBXPVG9C
# Optional overrides: VITE_GTM_ID, VITE_GA4_ID
VITE_META_PIXEL_ID=1668103460882753
VITE_GOOGLE_ADS_SEND_TO=AW-.../...
VITE_API_BASE_URL=https://newbackend.zentroverse.com
```
