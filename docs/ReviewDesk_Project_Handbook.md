# ReviewDesk — frontend engineering capstone
**Version 1.0 · 11 December 2026 · Dennis Andrew**

## 1. Project charter
ReviewDesk is a web application for small creative teams and clients to share creative deliverables, gather contextual feedback, track revisions and approve work. This is an original product, not a clone. The primary goal is mastering professional React frontend development; a portfolio-ready deployed product is the secondary goal. Monetization is optional, after validation. Budget: free/local-first. Work in one-hour weekday sessions; 70 hours is an initial estimate, not a deadline.

### Target users and problem
A freelancer or small studio currently sends assets through email or messages, receives ambiguous feedback, loses version history and struggles to know which version was approved. A reviewer needs to see the right deliverable, leave precise feedback and approve it without learning a complex tool. Start with image proofs; PDFs, video, AI, integrations and billing are stretch goals.

### MVP journey
1. Studio owner signs up or signs in and sees workspace/project counts.
2. Creates a project (client, name, description), uploads a PNG/JPEG and creates version 1.
3. Shares a time-limited reviewer invitation or grants reviewer access.
4. Reviewer sees a version, zooms, adds a point annotation and replies.
5. Studio owner resolves comment threads, uploads a new immutable version, requests review.
6. Reviewer approves or requests changes for that specific version; activity captures actions.
7. Studio owner filters projects by status and finds prior versions.

### Non-goals
No payment integration, video/audio editing, AI analysis, complex organization hierarchy, public file storage, or mobile native application for the MVP. Avoid building every possible library into the application. Do not store real confidential creative work until authorization, storage security and deployment safeguards are completed.

## 2. Editable Figma handoff
[ReviewDesk — Product Design v1](https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx)
- Sign-in desktop: https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx?node-id=2-179
- Projects desktop: https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx?node-id=2-223
- Sign-in mobile: https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx?node-id=2-356
- Project details desktop: https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx?node-id=2-390
- Asset review desktop: https://www.figma.com/design/pNI5cEUo6y7qleQliK8rkx?node-id=3-43
The visual language is intentionally quiet: Inter, near-white backgrounds, deep green, restrained borders, compact operational tables. Original layouts with editable native layers and imported Figma Simple Design System button and input instances. Reference human-created design systems such as Figma Simple Design System, [Untitled UI](https://www.untitledui.com/intro) and [Atlassian Design System](https://atlassian.design/). Do not copy proprietary screens. Design files are living specifications; review responsive and interaction states before implementing each milestone.

### Design tokens (initial)
| Token | Value |
|---|---|
| Text | #202522 |
| Muted | #66706A |
| Border | #DEE3DE |
| Canvas | #F6F8F5 |
| Surface | #FFFFFF |
| Brand | #215A43 |
| Brand tint | #E7F0E9 |
| Warning tint | #F6E8D4 |
| Info tint | #E7EEF5 |
| Typography | Inter, 12/14/16/18/24/30/42px |
| Spacing | 4/8/12/16/20/24/32/36/48/64px |
| Radius | 4/6/8px |

Use semantic HTML, visible focus, keyboard-operable controls and text labels in addition to status colors. Desktop 1440px, tablet 768–1023px, mobile under 768px: adapt layouts (don't simply scale). Dashboard switches from table to cards or horizontal scroll with meaningful headers. Review panel becomes a drawer or stacked region; never hide an essential action.

## 3. Architecture and responsibilities
Frontend (Dennis): React, TypeScript, Vite, React Router, CSS Modules or conventional CSS initially. TanStack Query for server state; React Hook Form + Zod for forms once patterns are understood. Zustand only for shared client-side state that warrants it; avoid duplicating query state. Start with native browser capabilities. Introduce Storybook, Vitest/React Testing Library, MSW, Playwright and GitHub Actions incrementally. Use a Next.js comparison exercise after the SPA is complete, not a rewrite.
Backend (provided separately): Node.js + TypeScript + Express, PostgreSQL, versioned SQL schema, parameterized queries via pg. ORM/TypeORM can be introduced when it adds value; do not combine raw SQL and ORM without reason. Separate local development services, API contract, test data. Server owns authorization and workflow rules. Later add upload storage, invitation-based permissions, version-specific feedback and reliable event delivery. Do not depend on paid services or keys.
 
### Frontend architecture hypothesis
src/app (routing, providers, app shell); src/features/auth, projects, assets, reviews (feature-specific hooks/components/API); src/shared/ui (primitives); src/shared/lib (HTTP client, formatting, validation). Change when actual requirements warrant it. Distinguish transient component state, URL state, server state, and genuinely shared application state. Avoid premature generic abstractions.

### Domain model
Workspace owns Projects, Users/members have memberships; Project owns Assets; Asset owns immutable Versions; Version owns CommentThreads and ReviewDecisions. Comment anchors are normalized coordinates [0,1] relative to the untransformed image, not viewport pixel coordinates. Replies reference threads. Decision records use exact version IDs. ActivityEvent describes changes. Phase 1 is owner-only; review roles/links are later. Authorization must be verified on the server on every request.

## 4. Milestones and learning curriculum
70 hours = 14 weeks at 5 hours/week. If you need more time, extend a milestone rather than copying a finished solution. Each milestone ends in a live demo, tests, notes, and a commit.
| Week | Deliverable | Engineering focus / definition of done |
|---|---|---|
| 1 | Bootstrap, sign-in layout | Vite TS, semantic HTML/CSS, responsive layout, tokens, components/props, controlled inputs, accessible labels; reproduce 2 Figma widths |
| 2 | Form validation + UI primitives | Events, state, derived state, composition, reusable Button/Input, focus/errors, stories and first RTL tests |
| 3 | Live authentication | Fetch, promises, errors, CORS, cookies, session bootstrap, protected routes, redirects, logout; login and refresh session correctly |
| 4 | Dashboard & projects CRUD | Router, query/mutation, loading/error/empty states, cache invalidation, accessible modal, form validation, creation, edit and archive |
| 5 | Search, filter, sort, pagination | URL state, debounce, cancellation, race conditions, TanStack Query keys, stable rows, optimistic update only if justified |
| 6 | Assets & upload | Multipart, progress, abort, retry, preview, object URLs/cleanup, size/type constraints, immutable version history |
| 7 | Review viewer | Browser geometry, refs, effects, Pointer Events, CSS transform, zoom/pan, normalized coordinates, keyboard zoom and annotations |
| 8 | Comment threads | State normalization, compound UI, replies/resolution, keyboard and screen-reader interactions, optimistic mutation rollback |
| 9 | Review decisions + live updates | Role restrictions, version-specific decisions, conflicting updates, server-sent events or polling first, reconnect/backoff, audit history |
| 10 | Advanced React patterns | State ownership, reducer, context boundaries, custom hooks, error boundaries, Suspense/lazy route loading, profiling, appropriate memoization |
| 11 | Quality and accessibility | Vitest, RTL, MSW, Playwright, keyboard testing, accessible status announcements, mobile, contrast, test failure paths |
| 12 | Performance & reliability | DevTools profiler, network waterfall, bundle split, image lazy loading, virtualize only measured large lists, error reporting, security review |
| 13 | Deployment | CI lint/typecheck/tests/build; free-hosting candidate evaluation, HTTPS, config, staging, smoke test, logging; no promise of free production SLA |
| 14 | Polish and portfolio | README diagram, GIF/demo, measured before/after metrics, case study, explain tradeoffs, interview rehearsal, 3 user feedback interviews |

### Professional workflow across every week
Git issues and small branches; acceptance criteria; small PR with screenshots/tests; review changes, merge, note tradeoffs. Track actual metrics, never invent impact. Apply the same pattern for DSA/system design interview slots separately.

## 5. Stories and acceptance criteria

### M1/M2 — UI and auth
- RD-001 Sign-in: semantic form; email/password validation; error associated with corresponding input; disabled submit only while submitting; Enter submits; keyboard and mobile layout; no request until validation passes. Password reveal toggled by accessible button if implemented.
- RD-002 App shell: selected navigation link, responsive sidebar, layout with main landmark, focus order.
- RD-003 Sign in/Register: register name, email, 10+ character password and workspace name; display server field errors; credentials cookie; preserve session on refresh; redirect private route only after session check; logout revokes session. Never put password or session token into local storage.
- RD-004 Projects: list projects and dashboard metrics; handle loading, empty, API errors/retry, page boundaries, status filters; stable query keys; accessible search label. Counts from API, not hardcoded design.
- RD-005 Create/Edit/Archive: validation; create and edit forms; confirm archive, no permanent deletion; invalidate appropriate list/detail/metrics query; handle failed mutation gracefully. Project status is editable as a learning prototype; later derive approval status from actual review workflow.

### M3 — Assets and versions
- RD-006 Upload image: PNG/JPEG max 10 MB; client validation plus server validation; progress/cancel/error; clean up object URLs; successful upload sets asset name and version; metadata fetched from API. Store only demo materials initially.
- RD-007 Version history: chronological versions, visible current version, navigate older versions; annotations remain anchored to exact version; warn if approval is for an older version.

### M4 — Review
- RD-008 Point annotation: zoom and pan without altering normalized anchor (x,y), keyboard fallback comment with no anchor; select synchronizes pin and thread.
- RD-009 Threads: post/reply/resolve; failed post retains input; author/timestamp, clear empty state; prevent duplicate submission; render as text, never unsanitized HTML.
- RD-010 Decisions: reviewer approves or requests changes for version; operation validates permissions and version; repeated requests are idempotent; activity recorded.
- RD-011 Share: expiring/revocable scoped invitation; no guessable URLs; no private files exposed to other workspaces. Reviewer is restricted to assigned project.

### M5/M6 — Quality & launch
- RD-012 Test critical paths: login, create/edit/archive, upload, point comment, resolve, review decision, unauthorized request; use fixture data; include loading, empty, failure and retry. 
- RD-013 Accessibility/performance: keyboard-only pass, responsive widths 390/768/1440, color contrast, no serious automated accessibility violations on key routes; establish baseline using Lighthouse and React Profiler, then measure improvements on same test setup.
- RD-014 Deployment: env separation, migrations, HTTPS, secrets not committed, secure cookie setup, origin checks, authorization, rate limiting, observability, file validation/storage controls, backups and data deletion. Public deployment only when these are verified.

## 6. API contract status
Base http://localhost:4000/api/v1. Current starter: auth, dashboard and projects only. See backend/openapi.yaml and README in separate zip. Future paths below communicate the plan, not implemented endpoints.
| Method | Path | Delivery |
|---|---|---|
| GET | /health (no /api/v1 prefix) | Starter |
| POST | /auth/register, /auth/login, /auth/logout | Starter |
| GET | /auth/session, /dashboard | Starter |
| GET/POST | /projects | Starter |
| GET/PATCH/DELETE | /projects/:id | Starter (DELETE archives) |
| GET/POST | /projects/:id/assets | M3 planned |
| GET/POST | /assets/:id/versions | M3 planned |
| GET | /versions/:id/file | M3 planned, authorized |
| GET/POST | /versions/:id/threads | M4 planned |
| POST | /threads/:id/replies | M4 planned |
| PATCH | /threads/:id | M4 planned |
| POST | /versions/:id/decisions | M4 planned |
| POST/DELETE | /projects/:id/invitations | M4 planned |
| GET | /projects/:id/activity | M4 planned |
| GET | /projects/:id/events | M4 planned, optional SSE |

API errors: {error:{code,message,fields?}}. Project list response data,total,page,pageSize. For frontend use fetch with credentials:'include'; JSON POST/PATCH; 204 responses need no JSON parsing. Server validates all input. Relative timestamps are a frontend display decision.

## 7. Hybrid Codex mentorship protocol
You are the developer; Codex is a mentor, pair programmer and reviewer. At the start of each hour, read one ticket, Figma node and API contract. Explain the architecture before installing tools. Ask you to propose the approach and predict behavior. Prefer a conceptual hint, then a small example unrelated to the production component, then a focused working snippet when blocked or requested. It is allowed to demonstrate actual code and then have you integrate/modify it; no unnecessary withholding. Ask for reasoning: why state belongs here, why the dependency array is correct, why errors and races matter. Do not silently generate entire features unless explicitly requested. Review your changes with concrete feedback and tests. No new packages without explaining the tradeoff. Maintain a session log with completed work, concepts, known gaps and next ticket. If you restart a chat, the document and log should allow you to continue without losing context.

### One-hour session template
- 0–10 min: read spec, explain design, identify concept.
- 10–45 min: implement; use hints/examples when blocked.
- 45–55 min: test and review; test at least one failure path.
- 55–60 min: commit, explain what you learned, update progress.

### Session 1 / RD-001
1. Create a new Git repository for frontend and bootstrap Vite React TypeScript (choose npm or pnpm, use one).
2. Open Figma desktop and mobile sign-in frames. List layout regions and reusable components, note spacing and text.
3. Build only the visual sign-in shell using CSS and semantic form elements. No API or complex library today.
4. Demonstrate 1440px and 390px at minimum. Use labels, keyboard navigation, focus indicator. Show a screenshot and explain the layout.
5. Commit work and note remaining validation/action behavior. Next session adds state/validation and shared UI.

Opening Codex prompt:
"You are my hybrid React mentor for ReviewDesk. Read ReviewDesk_Project_Handbook.md, inspect the Figma sign-in frames, and use RD-001. I will write the frontend; explain concepts and give focused working examples when I am stuck. Start with a design breakdown and ask me to propose the layout. Review my code, tests and accessibility. Do not implement the whole feature unless I ask. End each one-hour session with a checkpoint."

## 8. Portfolio and launch success
A completed capstone is not evidence of real commercial users. Show public demo with fictional data, README, architecture decisions, test examples, performance measurements, screenshots and explain the trickiest bug. If possible invite a few designers to try it. Monetization is optional: only test willingness-to-pay after usable workflows, no paid infrastructure initially. Consider a limited demo with no persistent uploads if free tier constraints make storage unsafe. Do not claim revenue, scale or production security without evidence.

## 9. Progress checklist
- [x] Project choice and constraints confirmed.
- [x] Native Figma initial design frames created.
- [x] Phase 1 API starter authored with security unit tests and smoke test script.
- [ ] Frontend repo created by Dennis.
- [x] Phase 1 starter smoke tested through Express and pg against an embedded PostgreSQL-compatible engine (PGlite socket); registration, login, project CRUD/filter, partial updates, archive, authorization isolation, origin rejection, logout passed.
- [ ] Repeat smoke suite against standard PostgreSQL 16 via Docker on your machine.
- [ ] M3/M4 backend implementation and complete designs.
- [ ] Launch readiness verification and portfolio case study.
