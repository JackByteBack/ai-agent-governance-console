# AI Governance Frontend

React + Vite + Tailwind frontend for inspecting agent proposals, authorization decisions, execution outcomes, and audit records.

## Run

Node 22.12+ (tested on Node 24.15), npm, and Chrome for browser tests.

    npm ci
    npm run dev -- --host 127.0.0.1

Open the URL printed by Vite. Demo mode is the default: four fictional records and in-memory history. Reloading resets it. No LLM, Cedar evaluation, AWS connection, or real refund occurs.

## Views

- Dashboard: metrics computed from loaded records, recent decisions, refresh.
- Command Center: task text plus structured action context; proposal summary, policy decision, and execution result shown separately. Command history survives view changes, not reloads.
- Audit Log: text search, decision filter, ten-record client-side pagination, record details, refresh. This is a read-only view, not tamper-proof storage.
- Policy Simulator: local educational refund rules, senior role and amount <= $500. Does not execute or create records; does not parse Cedar.

Responsive layout, labeled controls, keyboard focus states, reduced-motion support, empty/loading/error states, and explicit demo labeling are included. Light theme only.

## Backend connection

Create `.env.local` containing `VITE_API_BASE_URL=https://your-api.example/prod` and restart Vite. Never place credentials or AWS keys in a VITE_ variable; these are public build-time values.

The adapter is `src/lib/apiService.js`:

- GET `/audit-logs`: JSON `{ "items": [event] }` (a direct array is also accepted).
- POST `/execute`: JSON `{ "prompt": "Refund order", "action": "process_refund", "resource": "order-55", "amount": 100, "role": "senior" }`.
- Flat event fields: `id`, `timestamp` (ISO 8601), `agent_id`, `action`, `resource`, `decision` (`ALLOW`, `DENY`, or `ERROR`), `reason`, `summary`, `execution_result` (object or null).
- The execute adapter also accepts the source brief's `status: ALLOWED/DENY/ERROR`, `agent_reason`, and `policy_decision: {decision, reason}` shape. Missing display metadata uses placeholder defaults; return full event metadata and stable IDs for accurate audit linking.
- Unknown and contradictory decisions reject the response. HTTP/network errors never fall back to demo data. An uncertain request outcome warns the user to check audit history rather than blindly retry.

These endpoints are an integration contract, not verified existing backend endpoints. No authentication integration is included. Before production, connect your identity/session mechanism and enforce authorization in the backend using the authenticated principal, never the client-supplied role. Add request timeout/reconciliation and idempotency before executing real financial operations. Add server-side audit pagination for large datasets; the current UI paginates only loaded records.

The browser should call your authenticated API, not OpenSearch directly. Cedar enforcement, OpenSearch access, tamper resistance, retention, and actual execution belong on the server. OpenSearch alone does not make records immutable.

## Verification

    npm test
    npm run test:browser
    npm run build
    npm audit

Browser tests use installed Google Chrome and start a localhost Vite server if needed. The end-to-end test exercises an allowed demo refund, a denied junior refund, audit filtering/details, simulator denial, updated metrics, and all four views at a 390px mobile width. Screenshots are written to `artifacts/`.

Verified locally: 6 Vitest tests, 1 Playwright end-to-end test, production build, and npm audit with zero reported vulnerabilities. Real backend integration and deployment have not been verified.

## Files

- `src/App.jsx`: navigation, shared records, loading/refresh orchestration.
- `src/components/`: Sidebar, Dashboard, CommandCenter, AuditLog, PolicySimulator.
- `src/lib/demoService.js`: isolated in-memory demo state.
- `src/lib/apiService.js`: live HTTP adapter and decision normalization.
- `src/index.css`: responsive console styles.
- `src/**/*.test.*`: component and adapter checks.
- `e2e/console.spec.js`: real-browser demo journey.

Unrelated existing repository changes were left untouched. No commit or deployment was made.
