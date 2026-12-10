export default function Dashboard({ logs }) {
  const denials = logs.filter(log => log.decision === 'DENY').length;
  const metrics = [['Total actions', logs.length], ['Allowed', logs.filter(log => log.decision === 'ALLOW').length], ['Denial rate', `${logs.length ? Math.round(100 * denials / logs.length) : 0}%`], ['Errors', logs.filter(log => log.decision === 'ERROR').length]];
  return <>
    <div className="metrics">{metrics.map(([label, value]) => <div className="metric" key={label}><span>{label}</span><strong aria-label={label}>{value}</strong></div>)}</div>
    <section className="panel"><div className="panel-heading"><h2>Recent decisions</h2><span>Current session / loaded records</span></div>
      {logs.length === 0 ? <p className="empty">No actions yet. Start in the Command Center.</p> : <div className="table-scroll"><table><thead><tr><th>Action / resource</th><th>Decision</th><th>Policy explanation</th><th>Time</th></tr></thead><tbody>{logs.slice(0, 6).map(log => <tr key={log.id}><td><strong>{log.action}</strong><small>{log.resource}</small></td><td><span className={`badge ${log.decision.toLowerCase()}`}>{log.decision}</span></td><td>{log.reason}</td><td className="mono">{new Date(log.timestamp).toLocaleTimeString()}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="pipeline"><h2>Authorization is not execution</h2><p>Agent proposal → policy decision → action result → audit record</p><p className="muted">An allowed action can still fail. Decisions and execution outcomes are recorded separately.</p></section>
  </>;
}
