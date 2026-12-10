import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';

export default function AuditLog({ logs, onRefresh }) {
  const [query, setQuery] = useState('');
  const [decision, setDecision] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => { setPage(0); setExpanded(null); }, [query, decision, logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesDecision = decision === 'all' || log.decision === decision;
      const matchesQuery = !q
        || [log.action, log.resource, log.reason, log.agent_id, log.summary]
          .some((field) => (field || '').toLowerCase().includes(q));
      return matchesDecision && matchesQuery;
    });
  }, [logs, query, decision]);

  return (
    <section className="panel audit-panel">
      <div className="panel-heading">
        <h2>Audit trail</h2>
        <span>{filtered.length} of {logs.length} records</span>
      </div>
      <div className="audit-controls">
        <label className="search-box" htmlFor="audit-search">
          <Search size={16} />
          <span className="sr-only">Search audit records</span>
          <input
            id="audit-search"
            placeholder="Search action, resource, reason, agent…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={200}
          />
        </label>
        <label htmlFor="decision-filter">Decision
          <select id="decision-filter" value={decision} onChange={(e) => setDecision(e.target.value)}>
            <option value="all">All</option>
            <option value="ALLOW">ALLOW</option>
            <option value="DENY">DENY</option>
            <option value="ERROR">ERROR</option>
          </select>
        </label>
        {onRefresh && <button className="secondary" onClick={onRefresh}>Refresh</button>}
      </div>
      {filtered.length === 0 ? (
        <p className="empty">{logs.length === 0 ? 'No audit records yet. Run a task in the Command Center.' : 'No records match this search.'}</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Action / resource</th>
                <th>Decision</th>
                <th>Policy explanation</th>
                <th>Agent</th>
                <th>Time</th>
                <th><span className="sr-only">Details</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(page * 10, (page + 1) * 10).map((log) => (
                <tr key={log.id} className={expanded === log.id ? 'expanded' : ''}>
                  <td><strong>{log.action}</strong><small>{log.resource}</small></td>
                  <td><span className={`badge ${log.decision.toLowerCase()}`}>{log.decision}</span></td>
                  <td className="reason-cell">{log.reason}</td>
                  <td className="mono">{log.agent_id}</td>
                  <td className="mono">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td>
                    <button className="link" onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                      {expanded === log.id ? 'Hide' : 'Detail'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pagination"><button className="secondary" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous page</button><span>Page {page + 1} of {Math.max(1, Math.ceil(filtered.length / 10))}</span><button className="secondary" disabled={(page + 1) * 10 >= filtered.length} onClick={() => setPage(p => p + 1)}>Next page</button></div>
      {filtered.some((log) => log.id === expanded) && (() => {
        const log = filtered.find((l) => l.id === expanded);
        return (
          <article className="detail-card">
            <h3>Record {log.id}</h3>
            <p><strong>Explanation:</strong> {log.reason}</p>
            <p><strong>Proposal summary:</strong> {log.summary || '—'}</p>
            {log.execution_result
              ? <pre>{JSON.stringify(log.execution_result, null, 2)}</pre>
              : <p><strong>Execution:</strong> not executed or not reported</p>}
            <p className="muted">Read-only view. Retention and tamper resistance must be enforced by your backend, not this interface.</p>
          </article>
        );
      })()}
    </section>
  );
}
