const NOT_PERMITTED = 'No demo rule permits';

function buildDemoService() {
  let counter = 0;
  const records = [];
  const nextId = () => `demo-${String(++counter).padStart(3, '0')}`;

  function evaluate({ action, resource, amount, role }) {
    if (!resource || !String(resource).trim()) {
      return { decision: 'ERROR', reason: 'A resource is required before a decision can be made.' };
    }
    if (action === 'read_order') {
      return { decision: 'ALLOW', reason: 'Read access is permitted for read-only inspection.' };
    }
    if (action === 'process_refund') {
      const value = Number(amount);
      if (!Number.isFinite(value) || value < 0) {
        return { decision: 'ERROR', reason: 'A valid non-negative refund amount is required.' };
      }
      if (role !== 'senior') {
        return { decision: 'DENY', reason: 'Refunds require a senior agent.' };
      }
      if (value > 500) {
        return { decision: 'DENY', reason: 'Refund amount exceeds the $500 demo limit.' };
      }
      return { decision: 'ALLOW', reason: 'Senior refund within the demo policy limit.' };
    }
    return { decision: 'DENY', reason: `${NOT_PERMITTED} "${action}".` };
  }

  function toRecord(input, evaluation, outcome) {
    return {
      id: nextId(),
      timestamp: new Date().toISOString(),
      agent_id: `demo-${input.role || 'unknown'}-agent`,
      action: input.action,
      resource: String(input.resource || '').trim(),
      decision: evaluation.decision,
      reason: evaluation.reason,
      summary: input.prompt ? String(input.prompt).slice(0, 140) : '',
      execution_result: outcome,
    };
  }

  // Seed with clearly-labelled demo history so views aren't empty on first load.
  [
    { action: 'process_refund', resource: 'order-101', amount: 480, role: 'senior', prompt: 'Refund $480 for order-101 (damaged in shipping)' },
    { action: 'process_refund', resource: 'order-102', amount: 1200, role: 'senior', prompt: 'Refund $1,200 for order-102' },
    { action: 'read_order', resource: 'order-103', role: 'junior', prompt: 'Check delivery status of order-103' },
    { action: 'process_refund', resource: 'order-104', amount: 60, role: 'junior', prompt: 'Refund $60 for order-104' },
  ].forEach((input) => {
    const evaluation = evaluate(input);
    records.push(toRecord(input, evaluation, evaluation.decision === 'ALLOW' ? { status: 'SUCCESS', note: 'Demo outcome only — no real action occurred' } : null));
  });

  return {
    isDemo: true,
    listLogs: () => Promise.resolve([...records].reverse()),
    execute: (input) => {
      const evaluation = evaluate(input);
      const outcome = evaluation.decision === 'ALLOW'
        ? { status: 'SUCCESS', note: 'Demo outcome only — no real action occurred', amount: Number(input.amount) || undefined }
        : null;
      const record = toRecord(input, evaluation, outcome);
      records.push(record);
      return Promise.resolve(record);
    },
  };
}

export default buildDemoService;
