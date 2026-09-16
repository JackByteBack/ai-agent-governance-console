permit (
  principal in Agent::"agent-user-123",
  action in [Action::"process_refund", Action::"update_record"],
  resource in Order::"order-456"
);
