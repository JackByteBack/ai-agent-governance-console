import { useEffect, useState } from 'react';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import CommandCenter from './components/CommandCenter';
import AuditLog from './components/AuditLog';
import PolicySimulator from './components/PolicySimulator';
const titles = { dashboard: ['Dashboard', 'An accountable view of every agent action.'], command: ['Command Center', 'Propose an action. Inspect the permission check.'], audit: ['Audit Log', 'Search the record behind every decision.'], policy: ['Policy Simulator', 'Explore the boundary between allowed and denied.'] };
export default function App({ service, isDemo = true }) {
  const [tab, setTab] = useState('dashboard');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    service.listLogs().then(data => { if (active) setLogs(data); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [service, revision]);
  function onRecord(record) { setLogs(prev => [record, ...prev.filter(item => item.id !== record.id)]); }
  return <div className="app-shell"><Sidebar activeTab={tab} setActiveTab={setTab} /><div className="main-shell"><header className="topbar"><span>Workspace <span className="muted">/ Governance console</span></span><span className="mode-badge">{isDemo ? 'Demo mode' : 'Live API'}</span></header><main id="main"><div className="page-heading"><div><p className="eyebrow">AGENT OPERATIONS</p><h1>{titles[tab][0]}</h1><p>{titles[tab][1]}</p></div>{tab === 'dashboard' && <button className="secondary" onClick={() => setRevision(n => n + 1)} disabled={loading}>Refresh records</button>}</div>{isDemo && <p className="demo-banner">Demo data · In-memory session · No real actions or Cedar evaluation</p>}
    {tab === 'dashboard' && (loading ? <p role="status" className="empty">Loading audit records…</p> : error ? <p role="alert" className="error-message">{error}</p> : <Dashboard logs={logs} />)}
    {tab === 'audit' && (loading ? <p role="status">Loading audit records…</p> : error ? <div role="alert">{error}<button className="secondary" onClick={() => setRevision(n => n + 1)}>Retry</button></div> : <AuditLog logs={logs} onRefresh={() => setRevision(n => n + 1)} />)}
    {tab === 'policy' && <PolicySimulator />}
    <div hidden={tab !== 'command'}><CommandCenter service={service} isDemo={isDemo} onRecord={onRecord} /></div>
  </main><footer className="footer">Authorization enforced by your backend. This console is an inspection surface, not a security boundary.</footer></div></div>;
}
