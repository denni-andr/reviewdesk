# ReviewDesk API v0.1 — local learning backend
Separate backend for the React capstone. Node.js 22.13+ (Node 24 recommended), Express 5, Zod 4, PostgreSQL 16, pg, native type stripping. SQL schema and parameterized queries; no ORM yet. This is a starter for auth and project workflows, not a public production deployment.

## Run locally
Prerequisites: Node/npm and Docker Desktop/Engine with Compose. If you already have PostgreSQL, use its connection string instead of Compose. 
```sh
cp .env.example .env
npm ci
docker compose up -d --wait
npm run migrate
npm run seed
npm test
npm run dev
```
Windows PowerShell: use Copy-Item .env.example .env rather than cp if needed. In separate terminal run npm run smoke. The seed is local only: demo@reviewdesk.local / ReviewDeskDemo2026! . Do not use that password for actual accounts. Demo data contains 8 projects. Open http://localhost:4000/health to see whether API can reach database. 
If your frontend port differs, update FRONTEND_ORIGIN. The API listens on localhost only; do not deploy as-is.

## Frontend integration
Base http://localhost:4000/api/v1. Fetch with credentials:'include' to send HttpOnly session cookie. Mutating requests require exact Origin (browser sends it automatically; CLI needs Origin header). CORS permits configured frontend only. For example:
```js
await fetch('http://localhost:4000/api/v1/auth/login', {
 method: 'POST', credentials:'include',
 headers: {'Content-Type':'application/json'},
 body: JSON.stringify({email:'demo@reviewdesk.local',password:'ReviewDeskDemo2026!'})
});
const result=await fetch('http://localhost:4000/api/v1/projects?page=1&pageSize=10',{credentials:'include'});
```
Do not blindly call result.json() on 204. Handle 401, 400 validation, 404, 409, 500. For endpoint shapes see openapi.yaml.
 
## Scope and planned work
Implemented: local signup/login/logout/session; project list with search, status sort and pagination; create/view/modify/archive; dashboard counts. Workspace scoping on authenticated routes. Sessions expire after 7 days, token hash at rest. Current project status editable for teaching; true review-derived status later. 
Not implemented: uploads, reviewer memberships, invitation links, comments, version history, review decisions, activity, live events. They are roadmap milestones. 
Before real deployment: replace demo seeding with fixtures, rate limit auth, asynchronous password hashing, revocation/expiry cleanup, robust logging without credentials, dependency audit, backup/migrations policy, HTTPS and same-site reverse proxy, account verification and recovery, real-pg integration and isolation tests, security review. File storage needs its own threat model. No paid infrastructure assumed.

## Testing
npm test runs native Node unit tests covering password verification and token helpers. npm run smoke requires running seeded API + DB, checks authorization, login, list/search/create/update/archive/logout. It creates and archives one demo record and registers a separate test workspace to verify isolation. Use only in local development.

Verification: dependencies installed; syntax checked; two unit tests passed; integration smoke suite passed through Express/pg using PGlite over a PostgreSQL-compatible socket. Standard PostgreSQL 16 Docker deployment remains to be verified on your machine. 
