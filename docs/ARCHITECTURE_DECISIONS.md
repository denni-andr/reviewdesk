# Architecture decisions

## ADR-001 — Single repository, separate applications
Status: accepted (2026-12-11)
Context: one learner, independently developed frontend and backend, shared product specification.
Decision: one repository with independently runnable `frontend/` and `backend/`, plus shared docs. No workspace orchestration until a need arises.
Consequences: simple coordination and PRs; dependencies and build commands remain app-specific.

## ADR-002 — Frontend learning baseline
Status: accepted (2026-12-11)
Decision: Vite, React and TypeScript; begin with ordinary CSS and semantic HTML. Choose routing, query management and state libraries as relevant requirements arrive.
Consequences: learn platform fundamentals before abstractions; add dependencies intentionally.

## ADR template
- Status / date:
- Context:
- Options considered:
- Decision:
- Consequences and tradeoffs:
- Validation / revisit criteria:
