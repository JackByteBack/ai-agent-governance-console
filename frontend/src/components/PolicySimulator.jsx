import { useState } from 'react';
export default function PolicySimulator() {
  const [role, setRole] = useState('senior');
  const [amount, setAmount] = useState('100');
  const [result, setResult] = useState(null);
  function evaluate(e) {
    e.preventDefault();
    const valid = amount.trim() !== '' && Number.isFinite(Number(amount)) && Number(amount) >= 0;
    setResult(!valid ? {decision: 'ERROR', reason: 'Enter a non-negative amount.'} : role !== 'senior' ? {decision: 'DENY', reason: 'Only senior agents may issue refunds.'} : Number(amount) > 500 ? {decision: 'DENY', reason: 'The refund exceeds the $500 demo limit.'} : {decision: 'ALLOW', reason: 'Senior role and amount at or below $500.'});
  }
  return <div className="command-layout"><section className="panel policy-rules"><div className="panel-heading"><h2>Refund permission model</h2><span>Illustrative rules</span></div><div className="rule-body"><p className="eyebrow">DEMO POLICY / NOT CEDAR SOURCE</p><h3>Permit a refund only when both conditions hold.</h3><ol className="rule-list"><li><strong>01</strong><div>Principal role<p>Must be a senior agent.</p></div></li><li><strong>02</strong><div>Refund amount<p>Must be between $0 and $500, inclusive.</p></div></li></ol><p>Otherwise, deny by default.</p><p className="muted">This is a UI teaching model, not a Cedar parser. Live policies may differ. No action is executed and no audit record is created.</p></div></section><form className="panel parameters" onSubmit={evaluate}><h2>Try an example</h2><label htmlFor="example-role">Example role</label><select id="example-role" value={role} onChange={e => {setRole(e.target.value); setResult(null);}}><option value="senior">Senior agent</option><option value="junior">Junior agent</option></select><label htmlFor="example-amount">Example amount (USD)</label><input id="example-amount" type="number" step="0.01" min="0" required value={amount} onChange={e => {setAmount(e.target.value); setResult(null);}}/><button className="primary evaluate">Evaluate example</button>{result && <div className="context-note" role="status"><span className={`badge ${result.decision.toLowerCase()}`}>{result.decision}</span><p>{result.reason}</p></div>}</form></div>;
}
