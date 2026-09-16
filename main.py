import json
import os
from dotenv import load_dotenv

load_dotenv()

from policy_engine import CedarPolicyEngine
from auditor import AuditLogger
from executor import ActionExecutor


class AgentPermissionLayer:
    def __init__(self):
        policy_path = os.getenv("CEDAR_POLICY_PATH", "./policies/agent_policy.cedar")
        self.engine = CedarPolicyEngine(policy_path)
        self.auditor = AuditLogger()
        self.executor = ActionExecutor()

    def enforce(self, agent_id: str, action: str, resource: str, params: dict) -> dict:
        decision, reason = self.engine.evaluate(
            principal=agent_id,
            action=action,
            resource=resource,
            context={"request": params},
        )

        self.auditor.log_decision(
            agent_id=agent_id,
            action=action,
            resource=resource,
            decision=decision,
            reason=reason,
            request_payload=params,
        )

        if decision == "DENY":
            return {"status": "BLOCKED", "reason": reason}

        result = self.executor.execute(action, params)

        self.auditor.log_execution(
            agent_id=agent_id,
            action=action,
            resource=resource,
            decision=decision,
            result=result,
        )

        return {"status": "ALLOWED", "result": result}


def lambda_handler(event, context):
    layer = AgentPermissionLayer()

    body = json.loads(event.get("body", "{}"))

    agent_id = body.get("agent_id", "agent-user-123")
    action = body.get("action")
    resource = body.get("resource")

    if not action or not resource:
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Missing 'action' or 'resource' in request body"}),
        }

    result = layer.enforce(agent_id, action, resource, body)

    status_code = 200 if result["status"] == "ALLOWED" else 403
    return {
        "statusCode": status_code,
        "body": json.dumps(result),
    }


if __name__ == "__main__":
    layer = AgentPermissionLayer()

    test_cases = [
        {"agent_id": "agent-user-123", "action": "process_refund", "resource": "order-456", "amount": 100},
        {"agent_id": "agent-user-123", "action": "update_record", "resource": "order-456", "customer_id": "cust_01"},
        {"agent_id": "agent-user-999", "action": "process_refund", "resource": "order-456", "amount": 500},
        {"agent_id": "agent-user-123", "action": "delete_account", "resource": "order-456"},
    ]

    for tc in test_cases:
        print(f"\n--- Testing: {tc['action']} by {tc['agent_id']} on {tc['resource']} ---")
        result = layer.enforce(tc["agent_id"], tc["action"], tc["resource"], tc)
        print(json.dumps(result, indent=2))
