// @vitest-environment jsdom
import { it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import AuditLog from './AuditLog';
afterEach(cleanup);
const logs = Array.from({length: 14}, (_, i) => ({id: `record-${i}`, timestamp: '2026-09-17T10:00:00Z', agent_id: 'demo-agent', action: 'process_refund', resource: `order-${i}`, decision: i % 2 ? 'ALLOW' : 'DENY', reason: 'Demo explanation', summary: 'Demo task', execution_result: null}));
it('paginates and filters records, resets page on search, and expands full details', async () => {
  const user = userEvent.setup();
  render(<AuditLog logs={logs} />);
  expect(screen.queryByText('order-13')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', {name: 'Next page'}));
  expect(screen.getByText('order-13')).toBeInTheDocument();
  await user.type(screen.getByLabelText('Search audit records'), 'order-0');
  expect(screen.getByText('order-0')).toBeInTheDocument();
  expect(screen.queryByText('order-13')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', {name: 'Detail'}));
  expect(screen.getByText('Record record-0')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Decision'), 'ALLOW');
  expect(screen.getByText('No records match this search.')).toBeInTheDocument();
});
