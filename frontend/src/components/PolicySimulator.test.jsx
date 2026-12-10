// @vitest-environment jsdom
import { it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import PolicySimulator from './PolicySimulator';
afterEach(cleanup);
it('simulates a boundary without executing an action', async () => {
  const user = userEvent.setup();
  render(<PolicySimulator />);
  await user.click(screen.getByRole('button', {name: 'Evaluate example'}));
  expect(screen.getByText('ALLOW')).toBeInTheDocument();
  await user.clear(screen.getByLabelText('Example amount (USD)'));
  await user.type(screen.getByLabelText('Example amount (USD)'), '501');
  await user.click(screen.getByRole('button', {name: 'Evaluate example'}));
  expect(screen.getByText('DENY')).toBeInTheDocument();
  expect(screen.getByText(/No action is executed/)).toBeInTheDocument();
});
