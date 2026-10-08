# PeopleFlow API

Express + TypeScript service for PeopleFlow.

Product docs: [setup](../docs/setup.md), [architecture](../docs/architecture.md), [API](../docs/api.md), [deployment](../docs/deployment.md).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Watch mode (`tsx`) |
| `npm run build` | Compile to `dist/` |
| `npm run start` | Run `dist/server.js` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (auth, employees, attendance, leave) |

## Local

```bash
cp .env.example .env
npm install
npm run dev
```

Health: `GET http://localhost:4000/api/v1/health`

Production template: `.env.production.example`.
