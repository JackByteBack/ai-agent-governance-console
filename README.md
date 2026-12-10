# AI Agent Governance Console

A React and Vite frontend for reviewing AI agent proposals, permission decisions, execution outcomes, and audit records.

![AI Governance Dashboard](docs/dashboard-desktop.png)

## Features

- Dashboard metrics and recent decisions
- Command Center for action proposals and policy evaluation
- Audit Log with search, filtering, detail views, and pagination
- Policy Simulator for refund authorization scenarios
- Responsive layouts and keyboard-accessible controls
- Demo mode with in-memory fictional records

## Run locally

Requirements: Node.js 22.12 or newer and npm.

```bash
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open the URL printed by Vite.

## Verification

```bash
cd frontend
npm test
npm run test:browser
npm run build
npm audit
```

See [frontend/README.md](frontend/README.md) for backend integration details and project structure.

## Demo safety

Demo mode does not call an LLM, perform Cedar evaluation, connect to AWS, or execute real refunds. Reloading the page resets in-memory history.
