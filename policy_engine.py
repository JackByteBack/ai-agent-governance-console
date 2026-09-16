import json
import os
from typing import Dict, Tuple, Optional

try:
    import cedarpy
    CEDAR_AVAILABLE = True
except ImportError:
    CEDAR_AVAILABLE = False


class CedarPolicyEngine:
    def __init__(self, policy_path: str):
        self.policy_path = policy_path
        self.policies = self._load_policies()

    def _load_policies(self) -> str:
        try:
            with open(self.policy_path, "r") as f:
                return f.read()
        except FileNotFoundError:
            print(f"Warning: Policy file not found at {self.policy_path}. Defaulting to deny-all.")
            return ""

    def evaluate(
        self,
        principal: str,
        action: str,
        resource: str,
        context: Optional[Dict] = None,
    ) -> Tuple[str, str]:
        if CEDAR_AVAILABLE:
            return self._cedar_eval(principal, action, resource, context or {})
        return self._fallback_eval(principal, action, resource, context or {})

    def _cedar_eval(
        self,
        principal: str,
        action: str,
        resource: str,
        context: Dict,
    ) -> Tuple[str, str]:
        principal_str = f'Agent::"{principal}"'
        action_str = f'Action::"{action}"'
        resource_str = f'Order::"{resource}"'

        request = {
            "principal": principal_str,
            "action": action_str,
            "resource": resource_str,
            "context": context,
        }

        try:
            result = cedarpy.Authorize(
                policies=self.policies,
                request=request,
            )
            if result.decision == "ALLOW":
                return "ALLOW", f"Cedar ALLOW: {action} permitted for {principal} on {resource}"
            return "DENY", f"Cedar DENY: {action} not permitted for {principal} on {resource}"
        except Exception as e:
            return "DENY", f"Cedar evaluation error: {str(e)}"

    def _fallback_eval(
        self,
        principal: str,
        action: str,
        resource: str,
        context: Dict,
    ) -> Tuple[str, str]:
        allowed_actions = {
            ("agent-user-123", "process_refund"): ["order-456", "order-999"],
            ("agent-user-123", "update_record"): ["*"],
        }

        key = (principal, action)
        if key in allowed_actions:
            allowed_resources = allowed_actions[key]
            if "*" in allowed_resources or resource in allowed_resources:
                return "ALLOW", f"Fallback ALLOW: {action} permitted for {principal} on {resource}"

        return "DENY", f"Fallback DENY: {action} not permitted for {principal} on {resource}"
