# Frontend ↔ Backend Interconnection

How the Zentroverse React frontend (Vite) and admin panel connect to the Node.js API — current implementation and MongoDB target.

---

## Environment Variables

| Variable | Used by | Purpose |
|----------|---------|---------|
| `VITE_API_BASE_URL` | Frontend | API origin. Empty in dev → Vite proxy `/api` → `localhost:8787` |
| `VITE_SUPABASE_URL` | Frontend | Optional Supabase fallback for leads |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Supabase anon key |
| `VITE_GTM_ID`, `VITE_GA4_ID`, etc. | Frontend | Analytics (optional) |
| `VITE_WHATSAPP_NUMBER` | Frontend | WhatsApp button |
| `ADMIN_PANEL_TOKEN` | Server | Admin API auth (`x-admin-token` header) |
| `MONGODB_URI` | Server (target) | MongoDB connection |
| `LEAD_WEBHOOK_URL` | Server | Zapier/webhook on new lead |

**Central API client:** `src/config/api.ts` → `apiUrl()`, `API_ROUTES`  
**Lead submission:** `src/lib/leadsApi.ts` → `submitLead()`  
**Admin leads:** `src/lib/admin/leadsApi.ts`

---

## Frontend Routes

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Index | Homepage |
| `/about` | AboutPage | About Us |
| `/industries` | IndustriesPage | Industries |
| `/resources` | ResourcesPage | Resources hub |
| `/products` | ProductsIndex | Solutions catalog |
| `/products/:slug` | ProductDetail | Product GEO page |
| `/services/:slug` | ServicePage | Service page |
| `/growth-hub` | GrowthHubIndex | Tools & audits |
| `/growth-hub/tools/:toolId` | GrowthHubToolPage | Individual tool |
| `/blogs` | BlogIndex | Blog listing |
| `/blogs/:slug` | BlogPostPage | Blog post |
| `/login`, `/register` | Auth | User auth |
| `/admin/login` | AdminLogin | Admin login |
| `/admin` | AdminDashboard | Admin home |
| `/admin/leads` | AdminLeads | Lead management |
| `/admin/content` | AdminContent | CMS (localStorage) |
| `/admin/settings` | AdminSettings | Company settings |

Homepage sections use hash anchors: `#about`, `#portfolio`, `#calculators`, `#contact`, `#faq`, `#gallery`.

---

## Admin Routes & Backend Endpoints

| Admin module | Frontend path | Backend endpoint | Storage today |
|--------------|---------------|------------------|---------------|
| Dashboard | `/admin` | `GET /api/leads` | API file store |
| Leads | `/admin/leads` | `GET/POST /api/leads/*` | API file store |
| Customers | `/admin/customers` | `GET /api/customers` (planned) | localStorage |
| Quotations | `/admin/quotations` | Planned | localStorage |
| Invoices | `/admin/invoices` | Planned | localStorage |
| Content CMS | `/admin/content` | Planned `PATCH /api/settings` | localStorage |
| Settings | `/admin/settings` | Planned `GET/PATCH /api/settings` | localStorage |

**Admin auth (demo):** `src/lib/admin/auth.ts` — session in `sessionStorage`.  
**Admin API calls:** Header `x-admin-token: ZV-ADMIN-2026-DEMO` (must match server `ADMIN_PANEL_TOKEN`).

---

## Forms → Backend Endpoints

| Form | Component | Endpoint | `form_type` |
|------|-----------|----------|-------------|
| Contact | `ContactLeadCapture` | `POST /api/leads` | `contact` |
| Free audit | `FreeAuditSection` | `POST /api/leads` | `audit` |
| Calculator report | `CalculatorsSection` | `POST /api/leads` | `calculator` |
| Solution / SEO lead | `SolutionLeadForm` | `POST /api/leads` | `solution` |
| Resource download | `ResourcesPage` dialog | `POST /api/leads` | `solution` |
| Growth Hub tool | `LeadReportGate` | `POST /api/leads` | `growth-hub` |
| Enquiry | `EnquiryForm` | `POST /api/leads` | — |

### Lead submission flow

```
User fills form
  → submitLead() in src/lib/leadsApi.ts
  → POST apiUrl("/api/leads") with JSON body
  → server/index.mjs → leadsStore.mjs (file) + notify.mjs (webhook)
  → On failure: Supabase insert (if configured)
  → On total failure: error toast to user
```

### Calculator submission flow

```
User opens calculator → enters inputs → Calculate
  → Client-side validation (no NaN, min/max)
  → Result displayed
  → User submits name/phone/email
  → POST /api/leads { form_type: "calculator", calculator_type, report_summary }
  → trackEvent("Calculator Completed")
```

### Audit request flow

```
User submits Free Audit form
  → POST /api/leads { form_type: "audit", audit_type, company_name, ... }
  → Admin sees lead in /admin/leads with form_type filter
```

---

## Public API Calls

| Action | Method | Path | Auth |
|--------|--------|------|------|
| Submit lead | POST | `/api/leads` | None |
| Health check | GET | `/health` | None |
| Razorpay order | POST | `/api/razorpay/create-order` | None |
| Verify payment | POST | `/api/razorpay/verify-payment` | None |
| List blogs (future) | GET | `/api/blogs` | None |

---

## Protected Admin API Calls

| Action | Method | Path | Header |
|--------|--------|------|--------|
| List leads | GET | `/api/leads` | `x-admin-token` |
| Update lead | POST | `/api/leads/update` | `x-admin-token` |
| Delete lead | POST | `/api/leads/delete` | `x-admin-token` |

Future: `Authorization: Bearer <JWT>` from `POST /api/auth/login`.

---

## Authentication Flow

### Website user (optional)

Register/login via Supabase or Node auth (`/api/auth/register`, `/api/auth/login`) — used for automation pricing, not admin.

### Admin (current demo)

1. Visit `/admin/login`
2. Enter hardcoded credentials (`admin@zentroverse.in` / `Zentro@2026`)
3. `sessionStorage.zv_admin_session = true`
4. Admin pages call API with `x-admin-token`
5. Logout clears session

---

## Blog / Content Loading Flow

**Today:** Static data in `src/data/blogPosts.ts`, `homeContent.ts`, `seoContent.ts`.  
**Admin CMS:** `AdminContent` saves overrides to `localStorage` key `zv_cms_content` (hero, meta, FAQs JSON).

**Target:** Admin saves → `PATCH /api/settings` + CRUD on `/api/blogs`, `/api/faqs`, etc. → Public pages fetch on load or at build time (SSG).

---

## Data Flow Diagram (text)

```
┌─────────────────┐     POST /api/leads      ┌──────────────────┐
│  Website forms  │ ───────────────────────► │  Node API        │
│  Calculators    │                          │  server/index    │
│  Growth Hub     │                          └────────┬─────────┘
└─────────────────┘                                   │
                                                        ▼
                                              ┌──────────────────┐
                                              │ leads.json /     │
                                              │ MongoDB (target) │
                                              └────────┬─────────┘
                                                       │
┌─────────────────┐     GET /api/leads + token        │
│  Admin panel    │ ◄─────────────────────────────────┘
│  /admin/leads   │
└─────────────────┘
```

---

## Running Locally

```bash
# Terminal 1 — API
npm run dev:api

# Terminal 2 — Frontend (proxies /api)
npm run dev
```

Verify admin: login at `/admin/login` → Leads tab should show submissions from contact/calculator forms.

---

## Navigation & Scroll

- `ScrollToTop` component scrolls to top on every `pathname` change.
- Navbar Home always uses `<Link to="/">`.
- About → `/about`, Industries → `/industries`, Resources → `/resources`.
- Hash links (`/#contact`) resolve to in-page anchors on homepage, or `Link to="/#contact"` from other pages.

---

## Calculators Implemented

All 9 calculators in `CalculatorsSection.tsx`:

1. Lead Conversion  
2. Digital Marketing ROI  
3. Sales Funnel Leakage  
4. Network Expansion ROI  
5. WhatsApp Automation Savings  
6. Marketing Budget Planner  
7. CRM ROI  
8. ERP ROI  
9. Dealer Expansion ROI  

Each validates inputs, prevents NaN/division-by-zero, and submits leads via `POST /api/leads`.
