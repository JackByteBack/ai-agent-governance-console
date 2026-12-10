// Live API adapter. The backend is the only source of authorization truth.
const decisions = { ALLOWED: 'ALLOW', ALLOW: 'ALLOW', DENIED: 'DENY', DENY: 'DENY', ERROR: 'ERROR' };

function normalizeEvent(raw, index = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Malformed API event');
  const values = [raw.decision, raw.policy_decision?.decision, raw.status].filter(v => v !== undefined);
  if (!values.length || values.some(v => !Object.hasOwn(decisions, v))) throw new Error('Unrecognized policy decision');
  const normalized = values.map(v => decisions[v]);
  if (new Set(normalized).size !== 1) throw new Error('Contradictory policy decision');
  const decision = normalized[0];
  return {
    id: raw.id || raw._id || `evt-${raw.timestamp || 'unknown'}-${index}`,
    timestamp: raw.timestamp || new Date().toISOString(),
    agent_id: raw.agent_id || raw.principal || 'unknown-agent',
    action: raw.action || 'unknown_action',
    resource: raw.resource || '—',
    decision,
    reason: raw.reason || raw.policy_decision?.reason || raw.agent_reason || 'No explanation returned',
    summary: raw.summary || raw.agent_reason || '',
    execution_result: raw.execution_result ?? (decision === 'ALLOW' ? raw.result ?? null : null),
  };
}

async function parseResponse(response) {
  let body = null;
  try { body = await response.json(); } catch { /* non-JSON body */ }
  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${(body && (body.message || body.error)) || response.statusText}`);
  }
  return body;
}

export function createApiService(baseUrl) {
  const root = String(baseUrl || '').replace(/\/$/, '');
  return {
    isDemo: false,
    async listLogs() {
      const body = await parseResponse(await fetch(`${root}/audit-logs`));
      const items = Array.isArray(body) ? body : body?.items;
      if (!Array.isArray(items)) throw new Error('Unexpected audit-logs response shape (expected {items: [...]})');
      return items.map(normalizeEvent);
    },
    async execute(input) {
      const body = await parseResponse(await fetch(`${root}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }));
      return normalizeEvent(body);
    },
  };
}

export default createApiService;
