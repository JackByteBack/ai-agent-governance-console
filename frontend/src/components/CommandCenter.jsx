import { useState } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
export default function CommandCenter({ service, isDemo, onRecord }) {
  const [prompt, setPrompt] = useState('');
  const [action, setAction] = useState('process_refund');
  const [resource, setResource] = useState('order-55');
  const [amount, setAmount] = useState('100');
  const [role, setRole] = useState('senior');
  const [history, setHistory] = useState([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    if (pending || !prompt.trim() || !resource.trim()) return;
    setError(''); setPending(true);
    const task = prompt.trim();
    try {
      const result = await service.execute({ prompt: task, action, resource: resource.trim(), amount: Number(amount), role });
      setHistory(prev => [...prev, { task, result }]); onRecord(result); setPrompt('');
    } catch (e) { setError(`${e.message}. Execution outcome may be unknown; check the audit log before resubmitting.`); }
    finally { setPending(false); }
  }
  return <div className="command-layout"><section className="panel command-stream"><div className="panel-heading"><h2>Action workspace</h2><span>Proposal → decision → result</span></div>
    {!history.length && <div className="empty command-empty"><h3>Give the agent a task.</h3><p>Inspect the proposed action, the permission check, and the outcome in one place.</p><p className="muted">{isDemo ? 'Demo uses structured fields below, not an LLM. No real orders are changed.' : 'Your backend interprets the task and enforces authorization.'}</p></div>}
    <div className="history" aria-live="polite">{history.map(({ task, result }, index) => <article className="action-entry" key={`${result.id}-${index}`}><div className="user-message"><small>YOU</small><p>{task}</p></div><ol className="trace"><li><small>01 / AGENT PROPOSAL</small><h3>{result.action}</h3><p>{result.summary || 'No proposal summary returned.'}</p><code>{result.resource}</code></li><li><small>02 / POLICY DECISION</small><div><span className={`badge ${result.decision.toLowerCase()}`}>{result.decision}</span></div><p>{result.reason}</p></li><li><small>03 / EXECUTION RESULT</small>{result.decision === 'DENY' ? <h3>Not executed</h3> : result.execution_result ? <pre>{JSON.stringify(result.execution_result, null, 2)}</pre> : <h3>Outcome not reported</h3>}</li></ol></article>)}</div>
    {pending && <p role="status" className="pending"><LoaderCircle className="spin" size={18} />Checking task and authorization…</p>}
    {error && <p role="alert" className="error-message">{error}</p>}
    <form onSubmit={submit} className="composer"><label htmlFor="task">Task</label><textarea id="task" placeholder="e.g. Refund $100 for order-55" value={prompt} onChange={e => setPrompt(e.target.value)} required maxLength={4000} /><div className="composer-footer"><small>{isDemo ? 'Simulated execution only' : 'Submitting may perform a real action'}</small><button className="primary" disabled={pending || !prompt.trim() || !resource.trim()}>{pending ? 'Running…' : 'Run task'}<ArrowUpRight size={17} /></button></div></form>
  </section><aside className="panel parameters"><h2>Action context</h2><p className="muted">{isDemo ? 'These fields drive the demo decision.' : 'Requested context; the server must verify identity and permissions.'}</p><label htmlFor="action">Action</label><select id="action" value={action} onChange={e => setAction(e.target.value)}><option value="process_refund">Process refund</option><option value="read_order">Read order</option></select><label htmlFor="resource">Resource</label><input id="resource" value={resource} onChange={e => setResource(e.target.value)} maxLength={200} />{action === 'process_refund' && <><label htmlFor="amount">Amount (USD)</label><input id="amount" type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></>}{isDemo && <><label htmlFor="role">Demo role</label><select id="role" value={role} onChange={e => setRole(e.target.value)}><option value="senior">Senior agent</option><option value="junior">Junior agent</option></select><div className="context-note"><strong>Try a denial</strong><p>Choose Junior agent or a refund above $500. The demo blocks execution and keeps a record.</p></div></>}</aside></div>;
}
