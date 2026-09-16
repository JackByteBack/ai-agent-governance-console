import json
import os
from datetime import datetime, timezone

from opensearchpy import OpenSearch, RequestsHttpConnection

try:
    from requests_aws4auth import AWS4Auth
except ImportError:
    AWS4Auth = None

import boto3


class AuditLogger:
    def __init__(self):
        self.endpoint = os.getenv("OPENSEARCH_ENDPOINT", "localhost")
        self.index_name = os.getenv("OPENSEARCH_INDEX", "ai-audit-trail")
        self.client = self._create_client()

    def _create_client(self) -> OpenSearch:
        region = os.getenv("AWS_REGION", "us-east-1")

        if "localhost" in self.endpoint:
            return OpenSearch(
                hosts=[{"host": "localhost", "port": 9200}],
                http_auth=(os.getenv("OPENSEARCH_USER", "admin"), os.getenv("OPENSEARCH_PASSWORD", "")),
                use_ssl=False,
                verify_certs=False,
            )

        if AWS4Auth is None:
            raise ImportError("requests-aws4auth required for AWS OpenSearch")

        session = boto3.Session()
        credentials = session.get_credentials().get_frozen_credentials()
        awsauth = AWS4Auth(
            credentials.access_key,
            credentials.secret_key,
            region,
            "es",
            session_token=credentials.token,
        )

        return OpenSearch(
            hosts=[{"host": self.endpoint.replace("https://", ""), "port": 443}],
            http_auth=awsauth,
            use_ssl=True,
            verify_certs=True,
            connection_class=RequestsHttpConnection,
        )

    def log_decision(
        self,
        agent_id: str,
        action: str,
        resource: str,
        decision: str,
        reason: str,
        request_payload: dict = None,
    ) -> str:
        doc = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "agent_id": agent_id,
            "action": action,
            "resource": resource,
            "decision": decision,
            "reason": reason,
            "request_trace": json.dumps(request_payload or {}),
        }

        try:
            response = self.client.index(index=self.index_name, body=doc)
            doc_id = response.get("_id", "unknown")
            print(f"[Audit] {decision} | {action} on {resource} by {agent_id} (doc: {doc_id})")
            return doc_id
        except Exception as e:
            print(f"[Audit] Failed to log: {e}")
            return ""

    def log_execution(
        self,
        agent_id: str,
        action: str,
        resource: str,
        decision: str,
        result: dict,
    ) -> str:
        doc = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "agent_id": agent_id,
            "action": action,
            "resource": resource,
            "decision": decision,
            "execution_result": result,
            "type": "execution_log",
        }

        try:
            response = self.client.index(index=self.index_name, body=doc)
            return response.get("_id", "")
        except Exception as e:
            print(f"[Audit] Failed to log execution: {e}")
            return ""
