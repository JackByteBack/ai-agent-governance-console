import boto3
import os
from typing import Dict


class ActionExecutor:
    def __init__(self, table_name: str = None):
        self.table_name = table_name or os.getenv("DYNAMODB_TABLE", "SandboxOrders")
        self.dynamodb = boto3.resource("dynamodb", region_name=os.getenv("AWS_REGION", "us-east-1"))
        self.table = self.dynamodb.Table(self.table_name)

    def execute(self, action_name: str, params: Dict) -> Dict:
        if action_name == "process_refund":
            return self._process_refund(params)
        elif action_name == "update_record":
            return self._update_record(params)
        else:
            return {"status": "ERROR", "message": f"Unknown action: {action_name}"}

    def _process_refund(self, params: Dict) -> Dict:
        order_id = params.get("order_id", "unknown")
        amount = params.get("amount", 0)

        self.table.put_item(
            Item={
                "OrderID": order_id,
                "status": "REFUNDED",
                "refund_amount": amount,
            }
        )

        return {
            "status": "SUCCESS",
            "transaction_id": f"txn_{order_id}",
            "amount_refunded": amount,
        }

    def _update_record(self, params: Dict) -> Dict:
        customer_id = params.get("customer_id", "unknown")

        self.table.put_item(
            Item={
                "OrderID": customer_id,
                "status": "UPDATED",
            }
        )

        return {
            "status": "SUCCESS",
            "record_updated": True,
            "customer_id": customer_id,
        }
