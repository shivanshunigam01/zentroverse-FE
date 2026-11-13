# Zentroverse (create-space)

Vite + React app: public site, admin panel, ZentroFlow, Growth Hub, and **PeopleFlow** full HR SaaS at **`/hr/*`**.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Frontend on port 8080 (proxies `/api` and `/api/v1` to backend :8787) |
| `npm run dev:hr-api` | Unified API only (`../backend-aisensy`) |
| `npm run dev:hr` | Frontend + unified API |
| `npm run dev:all` | Frontend + local Razorpay/CMS server + optional API |

## PeopleFlow

- UI: [`src/peopleflow/`](src/peopleflow/) (React Router under `/hr/*`)
- API base: `VITE_HR_API_URL` or default `/api/v1` → [backend-aisensy](../backend-aisensy) on port 8787

See [`.env.example`](.env.example) for environment variables.
# PeopleFlow recruitment operations

Client onboarding details, mandate kit fields, candidate consent evidence, interview feedback deadlines, and operating checklists are documented in [`docs/PEOPLEFLOW_OPERATIONS.md`](docs/PEOPLEFLOW_OPERATIONS.md).

