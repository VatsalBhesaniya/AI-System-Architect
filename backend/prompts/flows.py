from schemas.domain_model import DomainModelPack
from schemas.services import ServicesPack

def build_flows_prompt(idea: str, domain: DomainModelPack, services: ServicesPack) -> str:
    domain_json = domain.model_dump_json(indent=2)
    services_json = services.model_dump_json(indent=2)

    return f"""
You are a senior software architect.

Based on the product idea, domain model, and services below,
create a few KEY FLOWS that describe how the main use cases work end-to-end.

Each flow should:
- have a name and description
- specify who or what triggers it
- list ordered steps where services perform actions

Return ONLY valid JSON matching this FLOWS_SCHEMA:

FLOWS_SCHEMA
{{
  "flows": [
    {{
      "name": "FlowName",
      "description": "What this flow accomplishes",
      "trigger": "What triggers this flow",
      "steps": [
        {{
          "order": 1,
          "service": "ServiceName",
          "action": "What this service does in this step"
        }}
      ]
    }}
  ]
}}

Rules:
- Focus on 2-3 critical flows (e.g. booking, payment, notification).
- Steps should reference existing services.
- Do NOT include any explanation outside of the JSON.

Product idea:
\"\"\"{idea}\"\"\"

Domain model:
{domain_json}

Services:
{services_json}
"""