# Frontend ↔ Backend Interconnection

How the Zentroverse React frontend connects to the Node.js API — **current wired endpoints** and binding steps.

> Full backend build spec (for ChatGPT ZIP): see **`BACKEND_PROJECT_SPEC.md`**

---

## 1. Connect frontend to backend

```env
# Frontend .env (production)
VITE_API_BASE_URL=https://api.zentroverse.com

# Dev: leave empty → Vite proxies /api → localhost:8787
# Run both: npm run dev:all
```

**API helper:** `src/config/api.ts` → `apiUrl("/api/...")`

---

## 2. Environment variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `VITE_API_BASE_URL` | Frontend | API origin |
| `ADMIN_PANEL_TOKEN` | Backend | Must match `src/lib/admin/auth.ts` → `ADMIN_TOKEN` |
| `MONGODB_URI` | Backend | MongoDB (production) |
| `CLOUDINARY_*` | Backend | Admin media uploads |
| `RAZORPAY_*` | Backend | Payment checkout |
| `VITE_WHATSAPP_NUMBER` | Frontend | Fallback if CMS not loaded |
| `VITE_CONTACT_PHONE` | Frontend | Fallback if CMS not loaded |

---

## 3. API endpoints (must implement on backend)

### Public (no auth)

| Method | Path | Frontend consumer |
|--------|------|-------------------|
| GET | `/health` | Health checks |
| GET | `/api/cms` | `CmsContext`, homepage, footer, gallery |
| POST | `/api/leads` | All contact/audit/calculator forms |
| POST | `/api/razorpay/create-order` | Register checkout |
| POST | `/api/razorpay/verify-payment` | Register checkout |

### Admin (`x-admin-token` header)

| Method | Path | Frontend consumer |
|--------|------|-------------------|
| GET | `/api/leads` | `/admin/leads` (Enquiries) |
| POST | `/api/leads/update` | AdminLeads status/notes |
| POST | `/api/leads/delete` | AdminLeads delete |
| PUT | `/api/cms` | `/admin/content` Save all |
| POST | `/api/media/upload` | AdminContent Cloudinary upload |
| GET | `/api/media/status` | AdminContent upload status |

---

## 4. Admin panel routes

| Admin page | Path | Backend |
|------------|------|---------|
| Dashboard | `/admin` | `GET /api/leads` |
| Enquiries | `/admin/leads` | `GET/POST /api/leads/*` |
| Content CMS | `/admin/content` | `GET/PUT /api/cms`, `POST /api/media/upload` |
| Growth Hub | `/admin/growth-hub` | `GET /api/leads` (filtered) |
| Customers | `/admin/customers` | localStorage (Phase 2) |
| Quotations/Invoices | `/admin/*` | localStorage (Phase 2) |
| Settings | `/admin/settings` | localStorage (Phase 2) |

**Admin auth (demo):** `sessionStorage` login + `x-admin-token: ZV-ADMIN-2026-DEMO`

---

## 5. Forms → POST `/api/leads`

| Form | Component | `form_type` |
|------|-----------|-------------|
| Contact | `ContactLeadCapture` | `contact` |
| Free audit | `FreeAuditSection` | `audit` |
| Calculators | `CalculatorsSection` | `calculator` |
| Solution lead | `SolutionLeadForm` | `solution` |
| Growth Hub | `LeadReportGate` | `growth-hub` |

**Client:** `src/lib/leadsApi.ts` → `submitLead()`

---

## 6. CMS → website rendering

| CMS field | Renders in |
|-----------|------------|
| `hero`, `meta` | HeroBanner, Index SeoHead |
| `company` | Footer, WhatsApp, header contact |
| `caseStudies` | OurWork |
| `testimonials` | ClientSuccessStories |
| `gallery` | Gallery |
| `productDemos` | ProductDemosSection |
| `faqs` | FaqSection |

**Load flow:**
```
App mount → CmsProvider → GET /api/cms → cache localStorage → components use useCms()
Admin save → PUT /api/cms → refresh cache
```

**Types:** `src/lib/cms/types.ts`  
**API client:** `src/lib/cms/cmsApi.ts`

---

## 7. Media upload flow

```
Admin picks file → base64 in browser
  → POST /api/media/upload { file, folder, resourceType }
  → Backend signs Cloudinary upload
  → Returns { url, publicId }
  → Admin saves URL in CMS field
  → PUT /api/cms
  → Website renders image/video from Cloudinary URL
```

---

## 8. Binding checklist

- [ ] Backend running on port 8787 (or deployed URL)
- [ ] MongoDB connected (or file stub for dev)
- [ ] `ADMIN_PANEL_TOKEN` matches frontend
- [ ] `CLOUDINARY_*` set for uploads
- [ ] `VITE_API_BASE_URL` set on frontend build
- [ ] CORS allows frontend domain
- [ ] Test: submit contact form → appears in `/admin/leads`
- [ ] Test: save CMS in admin → homepage updates after refresh
- [ ] Test: upload gallery image → shows on homepage Gallery

---

## 9. Dev commands

```bash
# Frontend repo root
npm run dev:all          # API + Vite together
npm run dev:api          # API only (port 8787)
npm run dev              # Frontend only (port 5173)
```

---

*See `BACKEND_PROJECT_SPEC.md` for complete schemas, Mongoose models, and ChatGPT prompt.*
