// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import App from './App';

afterEach(cleanup);
const event = { id: 'demo-1', timestamp: '2026-09-17T10:00:00Z', agent_id: 'demo-agent', action: 'process_refund', resource: 'order-55', decision: 'DENY', reason: 'Limit exceeded', summary: 'Refund requested', execution_result: null };
const service = { listLogs: async () => [event] };

describe('governance console', () => {
  it('shows an explicit error and keeps prior records when the service fails', async () => {
    const user = userEvent.setup();
    render(<App service={{ listLogs: async () => [event], execute: async () => { throw new Error('Gateway timeout'); } }} isDemo />);
    await user.click(screen.getByRole('button', { name: 'Command Center' }));
    await user.type(screen.getByLabelText('Task'), 'Refund this order');
    await user.click(screen.getByRole('button', { name: 'Run task' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Gateway timeout');
    expect(alert).toHaveTextContent('check the audit log');
    expect(screen.queryByText('Demo data · In-memory session · No real actions or Cedar evaluation')).not.toBeNull();
  });
  it('submits the typed task and displays denial separately from execution', async () => {
    let submitted;
    const user = userEvent.setup();
    render(<App service={{ ...service, execute: async input => { submitted = input; return event; } }} isDemo />);
    await user.click(screen.getByRole('button', { name: 'Command Center' }));
    await user.type(screen.getByLabelText('Task'), 'Refund this order');
    await user.click(screen.getByRole('button', { name: 'Run task' }));
    expect(await screen.findByText('Not executed')).toBeInTheDocument();
    expect(submitted.prompt).toBe('Refund this order');
    expect(screen.getByText('Limit exceeded')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dashboard' }));
    await user.click(screen.getByRole('button', { name: 'Command Center' }));
    expect(screen.getByText('Not executed')).toBeInTheDocument();
  });
  it('renders an audit-backed metric and identifies demo mode', async () => {
    render(<App service={service} isDemo />);
    expect(await screen.findByLabelText('Total actions')).toHaveTextContent('1');
    expect(screen.getByText('Demo mode')).toBeInTheDocument();
  });
});
